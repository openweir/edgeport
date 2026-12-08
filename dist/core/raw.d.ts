/**
 * A byte stream with partial reads, half-close and an exposed writer.
 *
 * Obtain one from {@link connectRaw} or {@link fromStreams}. It is an `AsyncDisposable`, so it
 * can be scoped with `await using`. Reads and writes carry bytes only: a partial read can end
 * in the middle of a UTF-8 sequence, so there is no text accessor. Decode with a streaming
 * `TextDecoder` if you need text.
 *
 * @since 1.1.0
 * @example
 * ```typescript
 * import { connectRaw } from 'edgeport/core';
 *
 * await using sock = await connectRaw({ hostname: 'mail.example.org', port: 587 });
 * const greeting = await sock.readSome(512, 5000);
 * await sock.write('QUIT\r\n');
 * await sock.closeWrite();
 * ```
 */
export interface RawSocket extends AsyncDisposable {
    /**
     * Reads the next available bytes, at most `max` of them.
     *
     * A chunk larger than `max` is split and the rest is served by the next call, so no bytes
     * are lost. The returned array is never reused. After the peer's clean end every call
     * resolves `null`.
     *
     * Only one call may wait at a time: a call made while another has not settled rejects with
     * a plain `Error`. After a {@link TimeoutError} the call has settled, and the in-flight
     * read is kept, so bytes that arrive late reach the next call.
     *
     * @param max - Largest byte count to return; an integer of at least 1.
     * @param timeoutMs - Optional deadline.
     * @returns 1 to `max` bytes, or `null` at the peer's clean end of stream.
     * @throws {RangeError} If `max` is below 1 or not an integer.
     * @throws {TimeoutError} If `timeoutMs` elapses first.
     * @throws {ConnectionError} If the stream errored, which is how a peer's reset arrives;
     *   `cause` holds the stream's error. Bytes read before the error are still returned first.
     */
    readSome(max: number, timeoutMs?: number): Promise<Uint8Array | null>;
    /**
     * Writes bytes, waiting for the writer's `ready` first.
     *
     * @param chunk - Bytes to send; a string is encoded as UTF-8.
     * @throws {ConnectionError} If the writable errored or is closed.
     */
    write(chunk: Uint8Array | string): Promise<void>;
    /**
     * The writer over the socket's writable side, for `desiredSize` and `ready`.
     *
     * Backpressure shows here: `desiredSize` reaches 0 when the peer stops reading, and `ready`
     * stays pending until it resumes. Writing through it directly is allowed. Closing or
     * releasing it is `closeWrite`'s job. The read side has no equivalent: inflow is controlled
     * by not calling `readSome`.
     */
    readonly writer: WritableStreamDefaultWriter<Uint8Array>;
    /**
     * Closes the writable side only. The peer sees its end of stream, and reads here continue
     * until the peer ends too. Safe to call more than once.
     *
     * @throws {ConnectionError} If the writable had already errored.
     */
    closeWrite(): Promise<void>;
    /**
     * Tears down both directions at once and drops queued bytes. What reaches the peer (an end
     * or a TCP reset) is the runtime's choice, not a promise of this call.
     *
     * @param reason - Passed to the writable's abort and the readable's cancel.
     */
    abort(reason?: unknown): Promise<void>;
    /** Closes the write side, cancels the read side and closes the underlying socket. */
    close(): Promise<void>;
    /** Resolves once the socket is fully closed. Never rejects. */
    readonly closed: Promise<void>;
}
/** Teardown hooks for {@link fromStreams}, for runtimes whose socket owns its own close. */
export interface FromStreamsOptions {
    /** Resolves when the underlying socket is closed; defaults to both streams closing. */
    closed?: Promise<unknown>;
    /**
     * Closes the underlying socket; called once by `close` or `abort` after the streams. Without
     * it, `close` waits for the writable to finish closing, and some runtimes (node's
     * `Duplex.toWeb`) settle that only once the peer has ended too.
     */
    close?: () => Promise<unknown> | unknown;
}
/**
 * Wraps any pair of web streams as a {@link RawSocket}.
 *
 * Locks both streams. Use it to run the same code over a node or bun socket (`Duplex.toWeb`),
 * an in-memory pipe in a test, or a runtime socket that {@link connectRaw} does not cover.
 *
 * @param readable - The byte stream to read from.
 * @param writable - The byte stream to write to.
 * @param opts - Teardown hooks for a runtime whose socket owns its own close.
 * @returns The raw socket.
 * @since 1.1.0
 * @example
 * ```typescript
 * import { fromStreams } from 'edgeport/core';
 * import net from 'node:net';
 * import { Duplex } from 'node:stream';
 *
 * const tcp = net.connect({ host: '127.0.0.1', port: 7000, allowHalfOpen: true });
 * const { readable, writable } = Duplex.toWeb(tcp);
 * const closed = new Promise((resolve) => tcp.once('close', resolve));
 * await using sock = fromStreams(readable, writable, { closed, close: () => tcp.destroy() });
 * const hello = await sock.readSome(64);
 * ```
 */
export declare function fromStreams(readable: ReadableStream<Uint8Array>, writable: WritableStream<Uint8Array>, opts?: FromStreamsOptions): RawSocket;
/** Options for {@link connectRaw}. */
export interface ConnectRawOptions {
    /** Remote host to dial. */
    hostname: string;
    /** Remote TCP port. */
    port: number;
    /** `'off'` (default) is plaintext; `'on'` is TLS from the first byte. */
    tls?: 'off' | 'on';
    /** Connect deadline in milliseconds (default 15000); rejects with {@link TimeoutError}. */
    connectTimeoutMs?: number;
}
/**
 * Opens a TCP connection and returns a {@link RawSocket}.
 *
 * The socket opens with `allowHalfOpen: true`, so `closeWrite` ends your side and the peer's
 * remaining bytes still arrive. It takes the same connect deadline and error mapping as
 * {@link connect}, and there is no `'starttls'` mode.
 *
 * @param opts - Connection options.
 * @returns The connected raw socket.
 * @throws {TimeoutError} If the connect deadline elapses.
 * @throws {ConnectionError} If the connection cannot be established or the runtime has no
 *   `cloudflare:sockets`; use {@link fromStreams} there.
 * @since 1.1.0
 * @example
 * ```typescript
 * import { connectRaw } from 'edgeport/core';
 *
 * await using sock = await connectRaw({ hostname: 'cache.example.org', port: 6379 });
 * await sock.write('PING\r\n');
 * await sock.closeWrite();
 * for (let bytes = await sock.readSome(4096); bytes; bytes = await sock.readSome(4096)) {
 *   console.log(bytes.length);
 * }
 * ```
 */
export declare function connectRaw(opts: ConnectRawOptions): Promise<RawSocket>;
//# sourceMappingURL=raw.d.ts.map