import { type SipResponse } from './message.js';
import { type MsrpSession } from './msrp.js';
export * from './digest.js';
export * from './message.js';
export * from './msrp.js';
export * from './sdp.js';
export { readMessage, writeMessage, writePing, writePong } from './transport.js';
/**
 * A scheduler for the registration-refresh + keep-alive timers, matching the global timer API.
 *
 * Injected through the internal entry point so tests can drive timers with a fake clock.
 *
 * @since 1.0.3
 */
export interface SipScheduler {
    /** Schedules `fn` after `ms`; returns a handle for {@link clear}. */
    set(fn: () => void, ms: number): unknown;
    /** Cancels a timer created by {@link set}. */
    clear(handle: unknown): void;
}
/**
 * Options for {@link connect}.
 *
 * @since 1.0.3
 */
export interface SipConnectOptions {
    /** SIP server / registrar host to dial (also the TLS certificate identity). */
    hostname: string;
    /** TCP port; defaults to 5060 (plaintext) or 5061 (`tls: 'implicit'`). */
    port?: number;
    /** Transport security: `'off'` (default) plaintext, or `'implicit'` TLS (SIPS). */
    tls?: 'off' | 'implicit';
    /** The SIP domain / realm host; defaults to `hostname`. Used to build the AOR. */
    domain?: string;
    /** The account user part (the AOR user, e.g. `alice` in `sip:alice@domain`). */
    username: string;
    /** The account password (omit for a server that does not challenge). */
    password?: string;
    /** Auth username, if different from {@link username}. */
    authUsername?: string;
    /** Optional display name for the From header. */
    displayName?: string;
    /** Default registration expiry in seconds; defaults to 3600. */
    expiresSeconds?: number;
    /** Per-request read deadline in milliseconds. */
    timeoutMs?: number;
    /** RFC 5626 instance id (a URN); generated when omitted. */
    instanceId?: string;
    /** Timer override for refresh/keep-alive (mainly for testing). */
    scheduler?: SipScheduler;
}
/** An inbound pager-mode message delivered to {@link SipSession.messages}. */
export interface SipInboundMessage {
    /** The From header value. */
    from: string;
    /** The To header value. */
    to: string;
    /** The `Content-Type`, if present. */
    contentType?: string;
    /** The raw body octets. */
    body: Uint8Array;
    /** Decodes the body as UTF-8 text. */
    text(): string;
}
/** The result of an {@link SipSession.options} capability probe. */
export interface OptionsResult {
    /** The final status code. */
    status: number;
    /** Methods from the `Allow` header. */
    allow: string[];
    /** Media/content types from the `Accept` header. */
    accept: string[];
}
/** A presence notification delivered to a {@link PresenceSubscription}. */
export interface PresenceNotification {
    /** The `Subscription-State` header (e.g. `active;expires=3600`, `terminated`). */
    state: string;
    /** The raw notification body (typically `application/pidf+xml`). */
    body: Uint8Array;
    /** Decodes the body as UTF-8 text (the PIDF XML). */
    text(): string;
}
/** A live presence subscription yielding {@link PresenceNotification}s. */
export interface PresenceSubscription extends AsyncIterable<PresenceNotification>, AsyncDisposable {
    /** Ends the subscription (SUBSCRIBE with Expires: 0). */
    unsubscribe(): Promise<void>;
}
/** An established session-mode MSRP chat set up by {@link SipSession.invite}. */
export interface SipChat extends AsyncDisposable {
    /** The underlying MSRP session for send/receive. */
    readonly msrp: MsrpSession;
    /** Sends a text (or byte) message over MSRP. */
    send(body: Uint8Array | string, opts?: {
        contentType?: string;
    }): Promise<void>;
    /** Async iterable of inbound MSRP messages. */
    messages(): AsyncIterable<import('./msrp.js').MsrpMessage>;
    /** Ends the call (BYE) and closes the MSRP session. */
    bye(): Promise<void>;
}
/**
 * A live SIP user agent bound to one TCP/TLS connection.
 *
 * Obtain one from {@link connect}. A background pump reads messages, matches responses to
 * requests, routes inbound requests, and answers keep-alive pings. It is an `AsyncDisposable`.
 *
 * @since 1.0.3
 */
export interface SipSession extends AsyncDisposable {
    /** Our address-of-record, `sip:username@domain`. */
    readonly localUri: string;
    /**
     * Registers the AOR with RFC 5626 outbound so inbound requests arrive on this connection,
     * authenticating if challenged, and keeps it refreshed until {@link unregister} / {@link close}.
     *
     * @param opts - Optional expiry override.
     * @returns Resolves once the registrar returns 200.
     * @throws {AuthError} If the credentials are rejected.
     * @throws {ProtocolError} On a non-2xx registration failure.
     */
    register(opts?: {
        expiresSeconds?: number;
    }): Promise<void>;
    /**
     * Removes the registration (REGISTER with Expires: 0).
     *
     * @returns Resolves once the registrar acknowledges.
     */
    unregister(): Promise<void>;
    /**
     * Sends a pager-mode `MESSAGE` (RFC 3428) to a target AOR.
     *
     * @param to - The recipient (`sip:bob@domain` or a bare `bob`).
     * @param body - The message text.
     * @param opts - Optional content type (default `text/plain`) and extra headers.
     * @returns The final response (200/202 on success).
     * @throws {AuthError} If the credentials are rejected.
     * @throws {ProtocolError} On a non-2xx result.
     */
    message(to: string, body: string, opts?: {
        contentType?: string;
        headers?: Record<string, string>;
    }): Promise<SipResponse>;
    /**
     * Probes a target's capabilities with `OPTIONS`.
     *
     * @param target - The target URI, or the server itself when omitted.
     * @returns The status and advertised `Allow`/`Accept` sets.
     */
    options(target?: string): Promise<OptionsResult>;
    /**
     * Subscribes to a target's presence (`SUBSCRIBE` + `NOTIFY`, PIDF).
     *
     * @param target - The presentity URI.
     * @param opts - Optional expiry.
     * @returns A subscription whose iterator yields notifications.
     */
    subscribePresence(target: string, opts?: {
        expiresSeconds?: number;
    }): Promise<PresenceSubscription>;
    /**
     * Places an `INVITE` offering an MSRP message session, and on answer opens the MSRP chat.
     *
     * @param target - The callee URI.
     * @returns The established chat.
     * @throws {ProtocolError} If the callee declines or offers no MSRP answer.
     */
    invite(target: string): Promise<SipChat>;
    /** Async iterable of inbound pager-mode {@link SipInboundMessage}s (each auto-answered 200). */
    messages(): AsyncIterable<SipInboundMessage>;
    /** Unregisters (best-effort) and closes the connection. */
    close(): Promise<void>;
}
/**
 * Connects to a SIP server over TCP/TLS and returns a session (not yet registered).
 *
 * Call {@link SipSession.register} to register (and receive inbound requests), or just
 * {@link SipSession.message} / {@link SipSession.options} for a stateless request. Use
 * `await using` (or {@link SipSession.close}) to release the connection.
 *
 * @param opts - Connection and identity options.
 * @returns The live session.
 * @throws {ConnectionError} If the connection cannot be established.
 * @since 1.0.3
 *
 * @example
 * ```typescript
 * import { connect } from 'edgeport/sip';
 *
 * await using ua = await connect({
 * 	hostname: 'sip.example.com',
 * 	username: 'alice',
 * 	password: env.SIP_PW
 * });
 * await ua.register();
 * await ua.message('bob', 'hello over SIP');
 * for await (const m of ua.messages()) console.log(m.from, m.text());
 * ```
 */
export declare function connect(opts: SipConnectOptions): Promise<SipSession>;
/**
 * Sends a single pager-mode `MESSAGE` in one call: connect, (auth on challenge), send, close.
 *
 * This needs no registration - the server challenges the MESSAGE, the client authenticates, and
 * the proxy routes it - so it fits a normal request-scoped Worker.
 *
 * @param opts - Connection/identity options plus the recipient and text.
 * @returns The final response.
 * @throws {AuthError} If the credentials are rejected.
 * @throws {ProtocolError} On a non-2xx result.
 * @since 1.0.3
 *
 * @example
 * ```typescript
 * import { sendMessage } from 'edgeport/sip';
 *
 * await sendMessage({
 * 	hostname: 'sip.example.com',
 * 	username: 'alice',
 * 	password: env.SIP_PW,
 * 	to: 'bob',
 * 	text: 'one-shot SIP message from the edge'
 * });
 * ```
 */
export declare function sendMessage(opts: SipConnectOptions & {
    to: string;
    text: string;
    contentType?: string;
}): Promise<SipResponse>;
//# sourceMappingURL=index.d.ts.map