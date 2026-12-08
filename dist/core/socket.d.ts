import { type FramedReader, type FramedWriter } from './framing.js';
/** Options for {@link connect}. */
export interface ConnectOptions {
    /** Remote host to dial. */
    hostname: string;
    /** Remote TCP port. */
    port: number;
    /**
     * Transport security mode:
     * - `'off'` (default): plaintext.
     * - `'on'`: TLS from the first byte (implicit TLS, e.g. SMTPS/IMAPS/POP3S).
     * - `'starttls'`: plaintext that can later be upgraded via {@link CoreSocket.startTls}.
     */
    tls?: 'off' | 'on' | 'starttls';
    /** Keep the writable side open after the peer half-closes. */
    allowHalfOpen?: boolean;
    /** Connect deadline in milliseconds (default 15000); rejects with {@link TimeoutError}. */
    connectTimeoutMs?: number;
}
/** Options for {@link CoreSocket.startTls}. */
export interface TlsUpgradeOptions {
    /** Hostname to validate the server certificate against. */
    expectedServerHostname?: string;
}
/**
 * A connected transport with buffered framed I/O.
 *
 * Obtain one from {@link connect}. It is an `AsyncDisposable`, so it can be scoped with
 * `await using`.
 *
 * @since 1.0.0
 */
export interface CoreSocket extends AsyncDisposable {
    /** Buffered reader over the socket's readable side. */
    readonly reader: FramedReader;
    /** Line-capable writer over the socket's writable side. */
    readonly writer: FramedWriter;
    /**
     * Upgrades a `'starttls'` connection to TLS.
     *
     * Returns a brand-new {@link CoreSocket}; the original is dead afterwards and its
     * reader/writer must not be used. Re-acquire them from the returned socket. Only valid
     * when this socket was opened with `tls: 'starttls'`.
     *
     * @param opts - TLS options such as the expected server hostname.
     * @returns The upgraded socket.
     */
    startTls(opts?: TlsUpgradeOptions): CoreSocket;
    /** Resolves when the socket is fully closed. */
    readonly closed: Promise<void>;
    /** Closes the socket. */
    close(): Promise<void>;
}
/**
 * Opens a TCP connection (optionally TLS) and returns a buffered {@link CoreSocket}.
 *
 * Resolves once the underlying socket reports it is open, or rejects with
 * {@link TimeoutError} if the connect deadline elapses and {@link ConnectionError} for any
 * other failure. The `cloudflare:sockets` module loads on the first call, so a runtime
 * without it (node, bun) can import edgeport and rejects here with a {@link ConnectionError}
 * that names the module.
 *
 * @param opts - Connection options.
 * @returns The connected socket.
 * @throws {TimeoutError} If the connect deadline elapses.
 * @throws {ConnectionError} If the connection cannot be established or the runtime has no
 *   `cloudflare:sockets`.
 * @since 1.0.0
 */
export declare function connect(opts: ConnectOptions): Promise<CoreSocket>;
//# sourceMappingURL=socket.d.ts.map