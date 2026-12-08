/**
 * @fileoverview A STOMP 1.2 client (connect / send / subscribe) for the Cloudflare Workers runtime.
 *
 * STOMP is a simple text framing over TCP: a command line, LF-terminated `key:value` header lines,
 * a blank line, the body, and a terminating NUL byte. This module runs the `CONNECT` -> `CONNECTED`
 * handshake (optional `login`/`passcode` auth, vhost, heart-beat negotiation), optionally upgrades
 * to TLS, then drives a background read pump that routes `MESSAGE` frames to subscriptions, resolves
 * `RECEIPT` waiters, and turns `ERROR` frames into rejections. It builds on the shared core transport
 * and never touches the runtime socket API directly.
 *
 * @author Gregory Mitchell
 * @since 1.0.0
 */
import { type FramedReader } from '../core/index.js';
/**
 * A single decoded STOMP frame: a command, its headers, and a raw body.
 *
 * The body is left as bytes so binary payloads (including embedded NULs framed by `content-length`)
 * survive intact. Header keys and values are already unescaped from their on-the-wire form.
 *
 * @since 1.0.0
 */
export interface StompFrame {
    /** The frame command (e.g. `'CONNECT'`, `'MESSAGE'`, `'ERROR'`). */
    command: string;
    /** The decoded headers, first occurrence winning per the STOMP repeat-header rule. */
    headers: Record<string, string>;
    /** The raw body bytes (empty when the frame has no body). */
    body: Uint8Array;
}
/**
 * Escapes a STOMP 1.2 header key or value for the wire.
 *
 * Encodes the four reserved characters so a header line stays unambiguous: backslash, carriage
 * return, line feed, and colon. Bodies are never escaped; only header octets pass through here.
 *
 * @param s - The raw header key or value.
 * @returns The escaped string safe to place in a `key:value` line.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { escapeHeader } from 'edgeport/stomp';
 *
 * escapeHeader('a:b\nc'); // 'a\\cb\\nc'
 * ```
 */
export declare function escapeHeader(s: string): string;
/**
 * Unescapes a STOMP 1.2 header key or value read from the wire.
 *
 * Reverses {@link escapeHeader}, turning the four escape sequences back into their literal
 * characters. An unknown escape sequence is malformed and rejected.
 *
 * @param s - The escaped header key or value.
 * @returns The decoded literal string.
 * @throws {ProtocolError} If an unrecognized escape sequence is present.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { unescapeHeader } from 'edgeport/stomp';
 *
 * unescapeHeader('a\\cb\\nc'); // 'a:b\nc'
 * ```
 */
export declare function unescapeHeader(s: string): string;
/**
 * Encodes a STOMP frame into its on-the-wire bytes.
 *
 * Emits the command line, escaped header lines, a blank line, the body, and the terminating NUL.
 * When a body is present and no `content-length` header was supplied, one is added so binary bodies
 * with embedded NULs round-trip; pass an empty body to omit it entirely.
 *
 * @param command - The frame command.
 * @param headers - The (unescaped) headers to send.
 * @param body - The raw body bytes; defaults to empty.
 * @returns The full frame as bytes, ready to write.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { encodeFrame } from 'edgeport/stomp';
 *
 * const bytes = encodeFrame('SEND', { destination: '/queue/a' }, new TextEncoder().encode('hi'));
 * ```
 */
export declare function encodeFrame(command: string, headers: Record<string, string>, body?: Uint8Array): Uint8Array;
/**
 * Reads and decodes one STOMP frame from a framed reader.
 *
 * Reads the command line and headers, then the body: when a `content-length` header is present it
 * reads exactly that many bytes and consumes the trailing NUL, otherwise it reads up to the first
 * NUL. Leading blank lines (heart-beat newlines) before a command are skipped.
 *
 * @param reader - The framed reader to pull from.
 * @param timeoutMs - Optional read deadline applied to each underlying read.
 * @returns The decoded frame.
 * @throws {ProtocolError} If the frame is malformed.
 * @throws {ConnectionError} If the stream ends mid-frame.
 * @throws {TimeoutError} If a read exceeds `timeoutMs`.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { decodeFrame } from 'edgeport/stomp';
 * // const frame = await decodeFrame(socket.reader);
 * ```
 */
export declare function decodeFrame(reader: FramedReader, timeoutMs?: number): Promise<StompFrame>;
/**
 * Options for {@link connect}.
 *
 * @since 1.0.0
 */
export interface StompConnectOptions {
    /** Remote STOMP host (also used for TLS certificate validation). */
    hostname: string;
    /** Remote port; defaults to 61613. */
    port?: number;
    /**
     * Transport security:
     * - `'off'` (default): plaintext.
     * - `'implicit'`: TLS from the first byte.
     * - `'starttls'`: dial plaintext, then upgrade to TLS before the `CONNECT` frame.
     */
    tls?: 'off' | 'implicit' | 'starttls';
    /** Login name sent in the `login` header when provided. */
    login?: string;
    /** Passcode sent in the `passcode` header when provided. */
    passcode?: string;
    /** Virtual host sent in the `host` header; defaults to `hostname`. */
    host?: string;
    /** Heart-beat as `[cx, cy]` milliseconds; defaults to `[0, 0]` (disabled). */
    heartBeat?: [number, number];
    /** Read deadline in milliseconds for the connect handshake. */
    timeoutMs?: number;
}
/**
 * A message delivered to a {@link StompSubscription}.
 *
 * For `client` / `client-individual` ack modes the broker supplies an `ack` header, and this object
 * exposes {@link StompMessage.ack} / {@link StompMessage.nack} to settle it; in `auto` mode those are
 * absent.
 *
 * @since 1.0.0
 */
export interface StompMessage {
    /** The destination the message was published to. */
    destination: string;
    /** The raw message body bytes. */
    body: Uint8Array;
    /** The decoded MESSAGE headers. */
    headers: Record<string, string>;
    /** The broker's `message-id` for this message. */
    messageId: string;
    /** Acknowledges the message (`client` / `client-individual` modes only). */
    ack?(): Promise<void>;
    /** Negatively acknowledges the message (`client` / `client-individual` modes only). */
    nack?(): Promise<void>;
    /**
     * Decodes the body as UTF-8 text.
     *
     * @returns The body as a string.
     * @since 1.0.2
     */
    text(): string;
    /**
     * Decodes the body as UTF-8 then parses it as JSON.
     *
     * @typeParam T - The expected shape of the decoded value.
     * @returns The parsed value.
     * @throws {ProtocolError} If the body is not valid JSON.
     * @since 1.0.2
     */
    json<T = unknown>(): T;
}
/**
 * An active subscription that yields {@link StompMessage}s as they arrive.
 *
 * Iterate it with `for await`; the loop ends when {@link unsubscribe} is called or the connection
 * closes. It is an `AsyncDisposable`, so `await using` unsubscribes automatically.
 *
 * @since 1.0.0
 */
export interface StompSubscription extends AsyncIterable<StompMessage>, AsyncDisposable {
    /** The destination this subscription matches. */
    readonly destination: string;
    /** The broker-facing subscription id. */
    readonly id: string;
    /**
     * Stops the subscription (`UNSUBSCRIBE`) and ends the iterator.
     *
     * @returns Resolves once the `UNSUBSCRIBE` is written.
     */
    unsubscribe(): Promise<void>;
}
/**
 * A STOMP transaction (RFC frames `BEGIN`/`COMMIT`/`ABORT`). Sends made through it are
 * staged by the broker and only delivered to subscribers on {@link StompTransaction.commit};
 * {@link StompTransaction.abort} discards them.
 *
 * @since 1.0.0
 */
export interface StompTransaction {
    /** The transaction id carried in the `transaction` header. */
    readonly id: string;
    /** Sends a message within the transaction (delivered only after `commit`). */
    send(destination: string, body: Uint8Array | string, opts?: {
        headers?: Record<string, string>;
        contentType?: string;
    }): Promise<void>;
    /** Commits the transaction, releasing all staged sends. */
    commit(): Promise<void>;
    /** Aborts the transaction, discarding all staged sends. */
    abort(): Promise<void>;
}
/**
 * A live STOMP session over a single socket.
 *
 * Obtain one from {@link connect}. A background pump reads the socket and routes frames, so sending,
 * subscribing, and receiving can all be in flight at once. It is an `AsyncDisposable`, so
 * `await using` closes it cleanly (sending `DISCONNECT` with a receipt first).
 *
 * @since 1.0.0
 */
export interface StompSession extends AsyncDisposable {
    /**
     * Sends a message to a destination.
     *
     * @param destination - The destination to send to (e.g. `/queue/a`).
     * @param body - The payload; strings are UTF-8 encoded.
     * @param opts - Optional extra headers and a `content-type`.
     * @returns Resolves once the `SEND` frame is written.
     * @throws {ConnectionError} If the session is closed.
     */
    send(destination: string, body: Uint8Array | string, opts?: {
        headers?: Record<string, string>;
        contentType?: string;
    }): Promise<void>;
    /**
     * Sends a value as a JSON message to a destination.
     *
     * Serializes `value` with `JSON.stringify`, sends it via {@link send} with a
     * `content-type: application/json` header (overriding any `contentType` in `opts`).
     *
     * @param destination - The destination to send to (e.g. `/queue/a`).
     * @param value - The value to serialize and send.
     * @param opts - Optional extra headers (a `contentType` here is ignored in favour of JSON).
     * @returns Resolves once the `SEND` frame is written.
     * @throws {ConnectionError} If the session is closed.
     * @since 1.0.2
     */
    sendJson(destination: string, value: unknown, opts?: {
        headers?: Record<string, string>;
    }): Promise<void>;
    /**
     * Subscribes to a destination.
     *
     * @param destination - The destination to subscribe to.
     * @param opts - Optional ack mode (defaults to `'auto'`) and extra headers.
     * @returns A subscription whose async iterator yields matching messages.
     * @throws {ConnectionError} If the session is closed.
     */
    subscribe(destination: string, opts?: {
        ack?: 'auto' | 'client' | 'client-individual';
        headers?: Record<string, string>;
    }): StompSubscription;
    /**
     * Unsubscribes by subscription id.
     *
     * @param id - The subscription id to cancel.
     * @returns Resolves once the `UNSUBSCRIBE` is written.
     */
    unsubscribe(id: string): Promise<void>;
    /**
     * Begins a transaction. Sends made through the returned {@link StompTransaction} are staged
     * by the broker until `commit()`; `abort()` discards them.
     *
     * @returns The open transaction.
     * @throws {ConnectionError} If the session is closed.
     */
    begin(): Promise<StompTransaction>;
    /**
     * Sends `DISCONNECT` with a receipt, waits for it, and closes the socket.
     *
     * @returns Resolves once the socket is closed.
     */
    close(): Promise<void>;
}
/**
 * Connects to a STOMP broker, performs the handshake, and returns a live session.
 *
 * Dials the core transport (implicit TLS when `tls: 'implicit'`, otherwise plaintext optionally
 * upgraded via `starttls`), sends `CONNECT` with `accept-version`, `host`, `heart-beat`, and any
 * `login`/`passcode`, and waits for `CONNECTED`. An `ERROR` frame during connect surfaces as
 * {@link AuthError} when it looks auth-related, otherwise {@link ProtocolError}. A background pump
 * then routes messages and receipts.
 *
 * @param opts - Connection and credential options.
 * @returns The live session.
 * @throws {AuthError} If the broker rejects the credentials.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If the broker speaks the protocol incorrectly.
 * @throws {TimeoutError} If the handshake exceeds the deadline.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { connect } from 'edgeport/stomp';
 *
 * await using stomp = await connect({
 * 	hostname: 'broker.example.com',
 * 	login: 'user',
 * 	passcode: 'secret'
 * });
 * await stomp.send('/queue/jobs', 'hello');
 * await using sub = stomp.subscribe('/queue/jobs');
 * for await (const msg of sub) {
 * 	console.log(new TextDecoder().decode(msg.body));
 * 	break;
 * }
 * ```
 */
export declare function connect(opts: StompConnectOptions): Promise<StompSession>;
//# sourceMappingURL=index.d.ts.map