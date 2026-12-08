import { type JetStreamManager } from './jetstream.js';
export * from './jetstream.js';
export * from './nkey.js';
/**
 * Options for {@link connect}.
 *
 * @since 1.0.0
 */
export interface NatsConnectOptions {
    /** Remote NATS host. */
    hostname: string;
    /** Remote port; defaults to 4222. */
    port?: number;
    /**
     * Transport security:
     * - `'off'`: plaintext.
     * - `'implicit'`: TLS from the first byte.
     * - `'starttls'`: plaintext, upgraded to TLS right after the server `INFO`.
     *
     * Defaults to `'starttls'` when the server advertises `tls_required`, otherwise `'off'`.
     */
    tls?: 'off' | 'implicit' | 'starttls';
    /** Bearer token auth (`auth_token`). */
    token?: string;
    /** Username for user/password auth. */
    username?: string;
    /** Password for user/password auth. */
    password?: string;
    /** Base32 seed string (`S...`) for nkey auth; signs the server nonce. */
    nkeySeed?: string;
    /** Full contents of a NATS `.creds` file (user JWT + nkey seed) for JWT auth. */
    creds?: string;
    /** User JWT for JWT auth (pair with {@link nkeySeed}); ignored if {@link creds} is set. */
    jwt?: string;
    /** Client name advertised in `CONNECT`; defaults to `edgeport`. */
    name?: string;
    /** Read deadline in milliseconds for the connect handshake. */
    timeoutMs?: number;
}
/**
 * A message delivered to a {@link NatsSubscription} or returned by a request.
 *
 * @since 1.0.0
 */
export interface NatsMessage {
    /** The subject the message was published to. */
    subject: string;
    /** The subscription id that received it. */
    sid: string;
    /** The reply subject, when the publisher set one (request-reply). */
    reply?: string;
    /** The raw payload bytes. */
    data: Uint8Array;
    /**
     * Decodes the payload as UTF-8 text.
     *
     * @returns The payload as a string.
     * @since 1.0.2
     */
    text(): string;
    /**
     * Decodes the payload as UTF-8 then parses it as JSON.
     *
     * @typeParam T - The expected shape of the decoded value.
     * @returns The parsed value.
     * @throws {ProtocolError} If the payload is not valid JSON.
     * @since 1.0.2
     */
    json<T = unknown>(): T;
    /**
     * Publishes a JSON reply to this message's {@link NatsMessage.reply} subject.
     *
     * Only present when the message carries a reply subject (a request); calling it otherwise
     * throws. The value is `JSON.stringify`-ed and published as UTF-8.
     *
     * @param value - The value to serialize and publish.
     * @returns Resolves once the reply `PUB` frame is written.
     * @throws {ProtocolError} If the message has no reply subject.
     * @since 1.0.2
     */
    respond?(value: unknown): Promise<void>;
}
/** A message delivered to a {@link subscribeJson} iterator: the subject, optional reply, parsed value. */
export interface NatsJsonMessage<T> {
    /** The subject the message was published to. */
    subject: string;
    /** The reply subject, when the publisher set one (request-reply). */
    reply?: string;
    /** The payload parsed from JSON. */
    value: T;
}
/**
 * An active subscription that yields {@link NatsMessage}s as they arrive.
 *
 * Iterate it with `for await`; the loop ends when {@link unsubscribe} is called or the connection
 * closes. It is an `AsyncDisposable`, so `await using` unsubscribes automatically.
 *
 * @since 1.0.0
 */
export interface NatsSubscription extends AsyncIterable<NatsMessage>, AsyncDisposable {
    /** The subject this subscription matches. */
    readonly subject: string;
    /**
     * Stops the subscription (`UNSUB`) and ends the iterator.
     *
     * @returns Resolves once the `UNSUB` is written.
     */
    unsubscribe(): Promise<void>;
}
/**
 * A live NATS connection over a single socket.
 *
 * Obtain one from {@link connect}. A background pump reads the socket and routes messages, so
 * publishing, subscribing, and requesting can all be in flight at once. It is an
 * `AsyncDisposable`, so `await using` closes it cleanly.
 *
 * @since 1.0.0
 */
export interface NatsConnection extends AsyncDisposable {
    /**
     * Publishes a message to a subject.
     *
     * @param subject - The subject to publish to.
     * @param data - The payload (string is UTF-8 encoded); empty if omitted.
     * @param opts - Optional reply subject for request-reply.
     * @returns Resolves once the `PUB` frame is written.
     * @throws {ConnectionError} If the connection is closed.
     */
    publish(subject: string, data?: Uint8Array | string, opts?: {
        reply?: string;
    }): Promise<void>;
    /**
     * Publishes a value as JSON to a subject.
     *
     * The value is `JSON.stringify`-ed and encoded as UTF-8, then published with {@link publish}.
     *
     * @param subject - The subject to publish to.
     * @param value - The value to serialize and publish.
     * @param opts - Optional reply subject for request-reply.
     * @returns Resolves once the `PUB` frame is written.
     * @throws {ConnectionError} If the connection is closed.
     * @since 1.0.2
     */
    publishJson(subject: string, value: unknown, opts?: {
        reply?: string;
    }): Promise<void>;
    /**
     * Subscribes to a subject, optionally as part of a queue group.
     *
     * @param subject - The subject (may contain `*` / `>` wildcards).
     * @param opts - Optional queue group name for load-balanced delivery.
     * @returns A subscription whose async iterator yields matching messages.
     */
    subscribe(subject: string, opts?: {
        queue?: string;
    }): NatsSubscription;
    /**
     * Subscribes to a subject and yields each message with its payload parsed from JSON.
     *
     * A thin JSON layer over {@link subscribe}: each delivered message's payload is UTF-8 decoded
     * and `JSON.parse`-d. Iterate the result with `for await`. It is an `AsyncDisposable`, so
     * `await using` unsubscribes automatically.
     *
     * @typeParam T - The expected shape of each decoded value.
     * @param subject - The subject (may contain `*` / `>` wildcards).
     * @param opts - Optional queue group name for load-balanced delivery.
     * @returns An async iterable of `{ subject, reply?, value }`, also an `AsyncDisposable`.
     * @since 1.0.2
     */
    subscribeJson<T = unknown>(subject: string, opts?: {
        queue?: string;
    }): AsyncIterable<NatsJsonMessage<T>> & AsyncDisposable;
    /**
     * Sends a request and waits for the first reply on a private inbox.
     *
     * @param subject - The subject to send the request to.
     * @param data - The request payload (string is UTF-8 encoded).
     * @param opts - Optional per-request timeout (defaults to 2000ms).
     * @returns The first reply message.
     * @throws {TimeoutError} If no reply arrives before the deadline.
     * @throws {ConnectionError} If the connection is closed.
     */
    request(subject: string, data?: Uint8Array | string, opts?: {
        timeoutMs?: number;
    }): Promise<NatsMessage>;
    /**
     * Sends a JSON request and parses the reply payload as JSON.
     *
     * Serializes `value` with `JSON.stringify`, sends it via {@link request}, then UTF-8 decodes
     * and `JSON.parse`s the reply.
     *
     * @typeParam T - The expected shape of the decoded reply.
     * @param subject - The subject to send the request to.
     * @param value - The request value to serialize.
     * @param opts - Optional per-request timeout (defaults to 2000ms).
     * @returns The parsed reply value.
     * @throws {TimeoutError} If no reply arrives before the deadline.
     * @throws {ConnectionError} If the connection is closed.
     * @throws {ProtocolError} If the reply payload is not valid JSON.
     * @since 1.0.2
     */
    requestJson<T = unknown>(subject: string, value: unknown, opts?: {
        timeoutMs?: number;
    }): Promise<T>;
    /**
     * Returns a {@link JetStreamManager} bound to this connection for durable streaming.
     *
     * JetStream layers a JSON request-reply protocol over the same socket, so the manager simply
     * reuses this connection's publish/request. The server must have JetStream enabled (`-js`).
     *
     * @returns A JetStream context for ensuring streams, publishing with PubAcks, and durable pulls.
     */
    jetstream(): JetStreamManager;
    /**
     * Closes the connection and ends every subscription.
     *
     * @returns Resolves once the socket is closed.
     */
    close(): Promise<void>;
}
/**
 * Connects to a NATS server, authenticates, and returns a live connection.
 *
 * Dials the core transport (implicit TLS when `tls: 'implicit'`, otherwise plaintext that may be
 * upgraded), reads the server `INFO`, performs a `STARTTLS`-style upgrade when requested or
 * required, sends `CONNECT` + `PING`, and waits for `PONG` so an auth failure surfaces here as
 * {@link AuthError}. A background pump then routes incoming messages to subscriptions.
 *
 * @param opts - Connection and credential options.
 * @returns The live connection.
 * @throws {AuthError} If the server rejects the credentials.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If the server speaks the protocol incorrectly.
 * @throws {TimeoutError} If the handshake exceeds the deadline.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { connect } from 'edgeport/nats';
 *
 * await using nc = await connect({ hostname: 'nats.example.com', token: 'secret' });
 * await using sub = nc.subscribe('updates.>');
 * await nc.publish('updates.temp', '21.5');
 * for await (const msg of sub) {
 * 	console.log(msg.subject, new TextDecoder().decode(msg.data));
 * 	break;
 * }
 * ```
 */
export declare function connect(opts: NatsConnectOptions): Promise<NatsConnection>;
//# sourceMappingURL=index.d.ts.map