import { type DecodedPacket } from './packet.js';
export * from './packet.js';
/**
 * A scheduler for the keep-alive timer, matching the shape of the global timer functions.
 *
 * Injected through the internal entry point so a unit test can drive the keep-alive interval with
 * a fake clock and assert a PINGREQ on the wire without waiting real time. Defaults to
 * `globalThis.setInterval` / `clearInterval`.
 *
 * @since 1.0.0
 */
export interface MqttScheduler {
    /** Schedules `fn` to run every `ms` milliseconds; returns a handle for {@link clear}. */
    set(fn: () => void, ms: number): unknown;
    /** Cancels a timer created by {@link set}. */
    clear(handle: unknown): void;
}
/**
 * A transport-agnostic packet pipe used by the MQTT session.
 *
 * Both the TCP ({@link CoreSocket}) and WebSocket transports implement this so the session encodes
 * and decodes the same control packets over either. `readPacket` resolves the next complete packet
 * or `null` at end of stream; `writePacket` sends one already-encoded packet.
 *
 * @since 1.0.0
 */
export interface MqttTransport {
    /** Reads the next complete control packet, or `null` once the peer closes. */
    readPacket(): Promise<DecodedPacket | null>;
    /** Sends one encoded control packet. */
    writePacket(bytes: Uint8Array): Promise<void>;
    /** Closes the underlying transport. */
    close(): Promise<void>;
}
/**
 * Options for {@link connect}.
 *
 * @since 1.0.0
 */
export interface MqttConnectOptions {
    /** Remote broker host (ignored when `transport: 'ws'`; use {@link connectWebSocket}). */
    hostname: string;
    /** Remote port; defaults to 1883. */
    port?: number;
    /**
     * Transport security:
     * - `'off'`: plaintext TCP.
     * - `'implicit'`: TLS from the first byte (typically port 8883).
     * - `'starttls'`: plaintext, upgraded to TLS before CONNECT.
     *
     * Defaults to `'off'`.
     */
    tls?: 'off' | 'implicit' | 'starttls';
    /** Client identifier; a random one is generated when omitted. */
    clientId?: string;
    /** Username for credential auth. */
    username?: string;
    /** Password for credential auth. */
    password?: string;
    /** Keep-alive interval in seconds (default 60); 0 disables keep-alive PINGREQs. */
    keepAliveSeconds?: number;
    /** Read deadline in milliseconds for the connect handshake. */
    timeoutMs?: number;
    /** Whether the broker should start a clean session (default true). */
    cleanSession?: boolean;
    /**
     * Last Will and Testament: the broker publishes this if the client drops without a clean
     * DISCONNECT (e.g. `close({ graceful: false })`), enabling offline detection.
     */
    will?: {
        topic: string;
        payload: string | Uint8Array;
        qos?: 0 | 1 | 2;
        retain?: boolean;
    };
    /** Transport to use; `'tcp'` (default) or `'ws'` for MQTT-over-WebSocket. */
    transport?: 'tcp' | 'ws';
    /** WebSocket URL, required when `transport: 'ws'`. */
    url?: string;
    /** Optional timer override for the keep-alive loop (mainly for testing). */
    scheduler?: MqttScheduler;
}
/**
 * A delivered application message, yielded by a {@link MqttSubscription}.
 *
 * @since 1.0.0
 */
export interface MqttMessage {
    /** The topic the message was published to. */
    topic: string;
    /** The raw payload bytes. */
    payload: Uint8Array;
    /** The QoS the message was delivered at. */
    qos: 0 | 1 | 2;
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
}
/** A message delivered to a {@link MqttSession.subscribeJson} iterator: the topic and parsed value. */
export interface MqttJsonMessage<T> {
    /** The topic the message was published to. */
    topic: string;
    /** The payload parsed from JSON. */
    value: T;
}
/**
 * An active subscription that yields {@link MqttMessage}s as they arrive.
 *
 * Iterate it with `for await`; the loop ends when {@link unsubscribe} is called or the session
 * closes. It is an `AsyncDisposable`, so `await using` unsubscribes automatically.
 *
 * @since 1.0.0
 */
export interface MqttSubscription extends AsyncIterable<MqttMessage>, AsyncDisposable {
    /** The topic filter this subscription matches. */
    readonly topicFilter: string;
    /**
     * Stops the subscription (UNSUBSCRIBE) and ends the iterator.
     *
     * @returns Resolves once the UNSUBACK is received.
     */
    unsubscribe(): Promise<void>;
}
/**
 * A live MQTT session over a single transport.
 *
 * Obtain one from {@link connect} or {@link connectWebSocket}. A background pump reads packets and
 * routes them, so publishing, subscribing, and the QoS acknowledgement handshakes can all be in
 * flight at once. It is an `AsyncDisposable`, so `await using` closes it cleanly.
 *
 * @since 1.0.0
 */
export interface MqttSession extends AsyncDisposable {
    /**
     * Publishes a message to a topic.
     *
     * For QoS 0 this resolves once the PUBLISH is written. For QoS 1 it resolves on the PUBACK,
     * and for QoS 2 on the PUBCOMP, so the returned promise tracks broker confirmation.
     *
     * @param topic - The topic to publish to.
     * @param payload - The message body (a string is UTF-8 encoded).
     * @param opts - Optional QoS (default 0) and retain flag.
     * @returns Resolves once the publish is confirmed at the requested QoS.
     * @throws {ConnectionError} If the session is closed.
     */
    publish(topic: string, payload: Uint8Array | string, opts?: {
        qos?: 0 | 1 | 2;
        retain?: boolean;
    }): Promise<void>;
    /**
     * Publishes a value as JSON to a topic.
     *
     * The value is `JSON.stringify`-ed and encoded as UTF-8, then published with {@link publish}.
     * The returned promise tracks broker confirmation at the requested QoS, exactly like
     * {@link publish}.
     *
     * @param topic - The topic to publish to.
     * @param value - The value to serialize and publish.
     * @param opts - Optional QoS (default 0) and retain flag.
     * @returns Resolves once the publish is confirmed at the requested QoS.
     * @throws {ConnectionError} If the session is closed.
     * @since 1.0.2
     */
    publishJson(topic: string, value: unknown, opts?: {
        qos?: 0 | 1 | 2;
        retain?: boolean;
    }): Promise<void>;
    /**
     * Subscribes to a topic filter.
     *
     * Sends a SUBSCRIBE and returns a subscription whose async iterator yields matching messages.
     * The SUBACK is awaited lazily; the first iteration (or {@link MqttSubscription.unsubscribe})
     * observes any broker rejection.
     *
     * @param topicFilter - The topic filter (may contain `+` / `#` wildcards).
     * @param opts - Optional maximum QoS to request (default 0).
     * @returns A subscription async iterable.
     */
    subscribe(topicFilter: string, opts?: {
        qos?: 0 | 1 | 2;
    }): MqttSubscription;
    /**
     * Subscribes to a topic filter and yields each message with its payload parsed from JSON.
     *
     * A thin JSON layer over {@link subscribe}: each delivered message's payload is UTF-8 decoded
     * and `JSON.parse`-d. Iterate the result with `for await`. It is an `AsyncDisposable`, so
     * `await using` unsubscribes automatically.
     *
     * @typeParam T - The expected shape of each decoded value.
     * @param filter - The topic filter (may contain `+` / `#` wildcards).
     * @param opts - Optional maximum QoS to request (default 0).
     * @returns An async iterable of `{ topic, value }`, also an `AsyncDisposable`.
     * @since 1.0.2
     */
    subscribeJson<T = unknown>(filter: string, opts?: {
        qos?: 0 | 1 | 2;
    }): AsyncIterable<MqttJsonMessage<T>> & AsyncDisposable;
    /**
     * Unsubscribes from a topic filter and ends its subscription.
     *
     * @param topicFilter - The filter previously passed to {@link subscribe}.
     * @returns Resolves once the UNSUBACK is received.
     */
    unsubscribe(topicFilter: string): Promise<void>;
    /**
     * Closes the connection. By default sends a clean DISCONNECT; pass `{ graceful: false }`
     * to drop the socket without one, which makes the broker publish the Last Will (used to
     * simulate an unexpected device disconnect).
     *
     * @param opts - `graceful` (default true): whether to send DISCONNECT first.
     * @returns Resolves once the transport is closed.
     */
    close(opts?: {
        graceful?: boolean;
    }): Promise<void>;
}
/**
 * Connects to an MQTT broker over TCP, performs the handshake, and returns a live session.
 *
 * Dials the core transport (implicit TLS when `tls: 'implicit'`, a STARTTLS-style upgrade when
 * `tls: 'starttls'`, otherwise plaintext), sends CONNECT, and waits for CONNACK so an auth failure
 * surfaces here. When `transport: 'ws'` is set, this delegates to {@link connectWebSocket} using
 * `opts.url`. A background pump then routes inbound messages to subscriptions.
 *
 * @param opts - Connection and credential options.
 * @returns The live session.
 * @throws {AuthError} If the broker rejects the credentials.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If the broker speaks the protocol incorrectly.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { connect } from 'edgeport/mqtt';
 *
 * await using mqtt = await connect({ hostname: 'broker.example.com', username: 'u', password: 'p' });
 * await using sub = mqtt.subscribe('sensors/+/temp', { qos: 1 });
 * await mqtt.publish('sensors/1/temp', '21.5', { qos: 1 });
 * for await (const msg of sub) {
 * 	console.log(msg.topic, new TextDecoder().decode(msg.payload));
 * 	break;
 * }
 * ```
 */
export declare function connect(opts: MqttConnectOptions): Promise<MqttSession>;
/**
 * Connects to an MQTT broker over WebSocket (subprotocol `mqtt`) and returns a live session.
 *
 * Opens the WebSocket with the `mqtt` subprotocol, wraps it in a binary-frame packet transport,
 * and runs the same CONNECT/CONNACK handshake and read pump as the TCP path. The WS carries the
 * identical MQTT control packets as binary frames. Use this for brokers fronted by a WebSocket
 * listener, or set `transport: 'ws'` with a `url` on {@link connect}.
 *
 * @param url - The `ws://` or `wss://` broker endpoint.
 * @param opts - Connection and credential options (the `hostname` field is unused here).
 * @returns The live session.
 * @throws {AuthError} If the broker rejects the credentials.
 * @throws {ConnectionError} If the WebSocket upgrade fails.
 * @throws {ProtocolError} If the broker speaks the protocol incorrectly.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { connectWebSocket } from 'edgeport/mqtt';
 *
 * await using mqtt = await connectWebSocket('wss://broker.example.com/mqtt', { hostname: 'broker' });
 * await mqtt.publish('a/b', 'hello');
 * ```
 */
export declare function connectWebSocket(url: string, opts?: Omit<MqttConnectOptions, 'hostname' | 'transport' | 'url'>): Promise<MqttSession>;
//# sourceMappingURL=index.d.ts.map