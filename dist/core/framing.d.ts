/**
 * Reads exact byte counts and delimited frames from a byte stream, hiding TCP chunking.
 *
 * Reads are buffered: a single underlying chunk may satisfy several `readN` calls, and a
 * single `readN` may consume several chunks. Only one underlying read is ever in flight,
 * so a `readN` that rejects with {@link TimeoutError} leaves any late-arriving bytes in
 * the buffer for the next call rather than dropping them.
 *
 * @since 1.0.0
 */
export interface FramedReader {
    /**
     * Reads and consumes exactly `n` bytes.
     *
     * @param n - Number of bytes to read.
     * @param timeoutMs - Optional deadline; rejects with {@link TimeoutError} if exceeded.
     * @returns The `n` bytes read.
     * @throws {ConnectionError} If the stream ends before `n` bytes are available.
     * @throws {TimeoutError} If `timeoutMs` elapses first.
     */
    readN(n: number, timeoutMs?: number): Promise<Uint8Array>;
    /**
     * Reads and consumes bytes up to and including the first occurrence of `delim`.
     *
     * @param delim - The delimiter to scan for.
     * @param max - Optional cap on bytes scanned before failing (guards against a peer
     *   that never sends the delimiter).
     * @param timeoutMs - Optional deadline.
     * @returns Everything up to and including `delim`.
     * @throws {ConnectionError} If the stream ends first, or `max` is exceeded.
     * @throws {TimeoutError} If `timeoutMs` elapses first.
     */
    readUntil(delim: Uint8Array, max?: number, timeoutMs?: number): Promise<Uint8Array>;
    /**
     * Reads one line terminated by LF, returning it decoded as UTF-8 with the trailing
     * CRLF or LF stripped. Suitable for the text line protocols (SMTP, IMAP, POP3).
     *
     * @param timeoutMs - Optional deadline.
     * @returns The line without its terminator.
     */
    readLine(timeoutMs?: number): Promise<string>;
    /**
     * Returns the next `n` bytes without consuming them.
     *
     * @param n - Number of bytes to inspect.
     * @param timeoutMs - Optional deadline.
     * @returns A copy of the next `n` bytes.
     */
    peek(n: number, timeoutMs?: number): Promise<Uint8Array>;
    /** Releases the underlying reader and cancels the stream. */
    cancel(): Promise<void>;
}
/** Line-oriented writer over a byte {@link WritableStream}. */
export interface FramedWriter {
    /** Writes a chunk of bytes. */
    write(chunk: Uint8Array): Promise<void>;
    /** Writes `s` as UTF-8 followed by CRLF. */
    writeLine(s: string): Promise<void>;
    /** Closes the writable side. */
    close(): Promise<void>;
}
/** {@link FramedReader} backed by a {@link ReadableStream} of bytes. */
export declare class StreamFramedReader implements FramedReader {
    #private;
    constructor(stream: ReadableStream<Uint8Array>);
    readN(n: number, timeoutMs?: number): Promise<Uint8Array>;
    readUntil(delim: Uint8Array, max?: number, timeoutMs?: number): Promise<Uint8Array>;
    readLine(timeoutMs?: number): Promise<string>;
    peek(n: number, timeoutMs?: number): Promise<Uint8Array>;
    cancel(): Promise<void>;
    /**
     * Releases the underlying stream lock without cancelling the stream.
     *
     * Used when a `starttls` upgrade swaps the socket: the old reader must relinquish its lock so
     * the new socket's streams can be locked, without cancelling the (discarded) old stream.
     */
    release(): void;
}
/** {@link FramedWriter} backed by a {@link WritableStream} of bytes. */
export declare class StreamFramedWriter implements FramedWriter {
    #private;
    constructor(stream: WritableStream<Uint8Array>);
    write(chunk: Uint8Array): Promise<void>;
    writeLine(s: string): Promise<void>;
    close(): Promise<void>;
    /**
     * Releases the underlying stream lock without closing the stream.
     *
     * Used when a `starttls` upgrade swaps the socket: the old writer must relinquish its lock so
     * the new socket's streams can be locked, without closing the (discarded) old stream.
     */
    release(): void;
}
//# sourceMappingURL=framing.d.ts.map