import type { NatsConnection } from './index.js';
/**
 * Basic information about a JetStream stream, as returned by {@link JetStreamManager.ensureStream}.
 *
 * @since 1.0.0
 */
export interface StreamInfo {
    /** The stream name. */
    name: string;
    /** The subjects the stream binds (captures published messages). */
    subjects: string[];
    /** The number of messages currently stored, when the server reports it. */
    messages?: number;
}
/**
 * The acknowledgement a JetStream publish receives once the message is stored.
 *
 * @since 1.0.0
 */
export interface PubAck {
    /** The stream that stored the message. */
    stream: string;
    /** The stream sequence the message was assigned (strictly increasing per stream). */
    seq: number;
    /** Whether the server flagged this as a duplicate (message-dedup window hit). */
    duplicate?: boolean;
}
/**
 * Options for {@link JetStreamManager.ensureStream}.
 *
 * @since 1.0.0
 */
export interface EnsureStreamOptions {
    /** The subjects the stream should capture. */
    subjects: string[];
    /**
     * Backing storage: `'memory'` (default here, fast + ephemeral) or `'file'` (persistent).
     * Memory storage suits tests and transient pipelines; file storage survives a server restart.
     */
    storage?: 'memory' | 'file';
}
/**
 * Options for {@link JetStreamManager.publish}.
 *
 * @since 1.0.0
 */
export interface JsPublishOptions {
    /** How long to wait for the `PubAck` before throwing {@link TimeoutError}; defaults to 5000ms. */
    timeoutMs?: number;
    /**
     * A dedup id (`Nats-Msg-Id`); a repeat within the stream's dedup window is acked as a
     * `duplicate` and stored only once. Requires the server to accept headers.
     */
    msgId?: string;
}
/**
 * Options for {@link JetStreamManager.pullSubscribe}.
 *
 * @since 1.0.0
 */
export interface PullSubscribeOptions {
    /**
     * How redelivery is decided. `'explicit'` (the only no-loss/no-dup choice, and the default)
     * requires each message to be acked; un-acked messages are redelivered after `ackWaitMs`.
     */
    ackPolicy?: 'explicit';
    /**
     * How long the server waits for an ack before a delivered-but-un-acked message becomes
     * redeliverable, in milliseconds; defaults to 30000ms. Lower it to resume faster after a drop.
     */
    ackWaitMs?: number;
    /** Where a brand-new consumer starts: `'all'` (default), `'new'`, or `'last'`. */
    deliverPolicy?: 'all' | 'new' | 'last';
}
/**
 * A single message pulled from a durable consumer.
 *
 * Call {@link ack} once the message is fully processed; until then it stays un-acked and the
 * server will redeliver it after the consumer's ack-wait. That is the no-loss guarantee: a crash
 * before {@link ack} means the message comes back; a successful {@link ack} means it never does.
 *
 * @since 1.0.0
 */
export interface JsMessage {
    /** The original subject the message was published to. */
    subject: string;
    /** The raw payload bytes. */
    data: Uint8Array;
    /** The reply subject the ack is published to (the JetStream ack inbox). */
    readonly replyTo: string;
    /**
     * Acknowledges the message, removing it from redelivery. Uses a confirmed (double) ack:
     * it awaits the server's acknowledgement so the ack is durable before it resolves - safe to
     * reconnect or close immediately after.
     *
     * @returns Resolves once the server has confirmed the ack.
     * @throws {TimeoutError} If the server does not confirm the ack in time.
     */
    ack(): Promise<void>;
}
/**
 * Options for {@link PullConsumer.fetch}.
 *
 * @since 1.0.0
 */
export interface FetchOptions {
    /**
     * How long the server holds the pull request open waiting for messages, in milliseconds;
     * defaults to 1000ms. The fetch returns early once `batch` messages arrive.
     */
    expiresMs?: number;
}
/**
 * A bound durable pull consumer; call {@link fetch} to pull batches of messages.
 *
 * Re-binding the same `(stream, durable)` from a fresh connection resumes the same server-side
 * cursor, so only un-acked messages are redelivered (see {@link JsMessage}).
 *
 * @since 1.0.0
 */
export interface PullConsumer {
    /** The stream this consumer reads from. */
    readonly stream: string;
    /** The durable name that identifies this consumer across connections. */
    readonly durable: string;
    /**
     * Pulls up to `batch` messages, returning as soon as any arrive or the server expiry elapses.
     *
     * @param batch - The maximum number of messages to pull.
     * @param opts - Optional server-side expiry for the pull.
     * @returns The messages pulled (empty if none were available before expiry); each must be
     *   {@link JsMessage.ack}'d to prevent redelivery.
     * @throws {ConnectionError} If the connection is closed.
     */
    fetch(batch: number, opts?: FetchOptions): Promise<JsMessage[]>;
}
/**
 * A JetStream context bound to one {@link NatsConnection}.
 *
 * Obtain it from {@link jetstream}. It exposes the minimal surface needed for durable, no-loss /
 * no-dup pipelines: ensure a stream, publish with a `PubAck`, and bind a durable pull consumer.
 *
 * @since 1.0.0
 */
export interface JetStreamManager {
    /**
     * Creates a stream if it does not exist, or treats an existing same-named stream as success.
     *
     * Idempotent: a "stream name already in use" error is swallowed and the existing stream's info
     * is fetched and returned instead.
     *
     * @param name - The stream name (no `.`, `*`, `>`, or whitespace).
     * @param opts - The subjects to bind and optional storage backend.
     * @returns Basic info about the (now-existing) stream.
     * @throws {ProtocolError} If the server rejects the create for any reason other than
     *   already-exists.
     * @throws {TimeoutError} If the API request times out.
     */
    ensureStream(name: string, opts: EnsureStreamOptions): Promise<StreamInfo>;
    /**
     * Publishes a message to a stream-bound subject and waits for the `PubAck`.
     *
     * @param subject - A subject captured by some stream.
     * @param data - The payload (string is UTF-8 encoded).
     * @param opts - Optional ack timeout and dedup id.
     * @returns The `PubAck` with the stream name and assigned sequence.
     * @throws {ProtocolError} If JetStream returns an error (e.g. no stream binds the subject).
     * @throws {TimeoutError} If no `PubAck` arrives before the deadline.
     */
    publish(subject: string, data?: Uint8Array | string, opts?: JsPublishOptions): Promise<PubAck>;
    /**
     * Creates or binds a durable pull consumer with an explicit ack policy.
     *
     * Idempotent on the durable name: re-binding an existing durable returns a consumer over the
     * same server-side cursor (the basis of the reconnect / no-loss-no-dup behaviour).
     *
     * @param stream - The stream to consume from.
     * @param durable - The durable name (stable across connections; no `.`, `*`, `>`, whitespace).
     * @param opts - Optional ack policy, ack-wait, and deliver policy.
     * @returns A {@link PullConsumer} bound to `(stream, durable)`.
     * @throws {ProtocolError} If the server rejects the create for any reason other than
     *   already-exists.
     * @throws {TimeoutError} If the API request times out.
     */
    pullSubscribe(stream: string, durable: string, opts?: PullSubscribeOptions): Promise<PullConsumer>;
}
/**
 * Creates a JetStream context bound to a NATS connection.
 *
 * JetStream must be enabled on the server (the `-js` flag). The returned manager builds entirely on
 * the connection's request/publish, so it shares the same socket and lifetime; closing the
 * connection invalidates the manager.
 *
 * @param nc - A live NATS connection.
 * @returns A {@link JetStreamManager} for ensuring streams, publishing, and durable pulls.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { connect } from 'edgeport/nats';
 * import { jetstream } from 'edgeport/nats';
 *
 * await using nc = await connect({ hostname: 'nats.example.com', username: 'u', password: 'p' });
 * const js = jetstream(nc);
 *
 * await js.ensureStream('ORDERS', { subjects: ['orders.>'] });
 * const ack = await js.publish('orders.new', JSON.stringify({ id: 42 }));
 * console.log(ack.stream, ack.seq); // 'ORDERS' 1
 *
 * const consumer = await js.pullSubscribe('ORDERS', 'worker', { ackWaitMs: 5000 });
 * const msgs = await consumer.fetch(10, { expiresMs: 2000 });
 * for (const m of msgs) {
 * 	console.log(m.subject, new TextDecoder().decode(m.data));
 * 	await m.ack(); // un-acked messages are redelivered to any re-bind of 'worker'
 * }
 * ```
 */
export declare function jetstream(nc: NatsConnection): JetStreamManager;
//# sourceMappingURL=jetstream.d.ts.map