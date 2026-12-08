/** Options for {@link connect} and {@link retrieveAll}. */
export interface Pop3ConnectOptions {
    /** Remote POP3 host. */
    hostname: string;
    /** Remote port; defaults to 995 (implicit TLS). */
    port?: number;
    /**
     * Transport security:
     * - `'implicit'` (default): TLS from the first byte (POP3S, port 995).
     * - `'starttls'`: plaintext, upgraded with the `STLS` command (port 110).
     * - `'off'`: plaintext with no upgrade (trusted internal / dev servers).
     */
    tls?: 'implicit' | 'starttls' | 'off';
    /** Login credentials sent via the `USER`/`PASS` commands. */
    auth: {
        username: string;
        password: string;
    };
    /** Per-operation read deadline in milliseconds. */
    timeoutMs?: number;
}
/**
 * An authenticated POP3 session over a single connection.
 *
 * Obtain one from {@link connect}. It is an `AsyncDisposable`, so it can be scoped with
 * `await using` to guarantee a clean `QUIT` and socket close. Methods issue one command at a
 * time and must not be called concurrently on the same session.
 *
 * @since 1.0.0
 */
export interface Pop3Session extends AsyncDisposable {
    /**
     * Reports the message count and total mailbox size via `STAT`.
     *
     * @returns The number of messages and their combined octet size.
     * @throws {ProtocolError} If the server rejects the command.
     */
    stat(): Promise<{
        count: number;
        size: number;
    }>;
    /**
     * Lists each message's id and size via the multiline `LIST`.
     *
     * @returns One entry per message.
     * @throws {ProtocolError} If the server rejects the command.
     */
    list(): Promise<{
        id: number;
        size: number;
    }[]>;
    /**
     * Retrieves a message's raw bytes via `RETR`, undoing dot-stuffing.
     *
     * @param id - The message number to retrieve.
     * @returns The raw RFC 822 message bytes.
     * @throws {ProtocolError} If the server rejects the command.
     */
    retrieve(id: number): Promise<Uint8Array>;
    /**
     * Retrieves a message and returns it as UTF-8 text, so callers do not build a `TextDecoder`.
     * Equivalent to decoding {@link retrieve} but without materializing the intermediate bytes.
     *
     * @param id - The message number to retrieve.
     * @returns The message as text.
     * @throws {ProtocolError} If the server rejects the command.
     * @since 1.0.4
     */
    retrieveText(id: number): Promise<string>;
    /**
     * Marks a message for deletion via `DELE` (applied on `QUIT`).
     *
     * @param id - The message number to delete.
     * @throws {ProtocolError} If the server rejects the command.
     */
    delete(id: number): Promise<void>;
    /**
     * Sends `QUIT` and closes the connection.
     *
     * @returns Resolves once the socket is closed.
     */
    close(): Promise<void>;
}
/**
 * Connects to a POP3 server and authenticates, returning a ready session.
 *
 * Opens the transport (implicit TLS or STLS), runs `USER`/`PASS`, and hands back a
 * {@link Pop3Session}. A rejected `PASS` surfaces as {@link AuthError}; any other command-level
 * failure surfaces as {@link ProtocolError}.
 *
 * @param opts - Connection and credential options.
 * @returns The authenticated session.
 * @throws {AuthError} If the server rejects the credentials.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If the server speaks the protocol incorrectly.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { connect } from 'edgeport/pop3';
 *
 * await using session = await connect({
 * 	hostname: 'pop.example.com',
 * 	auth: { username: 'me', password: 'secret' }
 * });
 * const { count } = await session.stat();
 * if (count > 0) {
 * 	const first = await session.retrieve(1);
 * }
 * ```
 */
export declare function connect(opts: Pop3ConnectOptions): Promise<Pop3Session>;
/**
 * Connects, retrieves every message in the mailbox, then quits.
 *
 * A one-shot convenience over {@link connect}: it reads the `STAT` count, retrieves each
 * message in order, and closes the connection before returning. Messages are left on the
 * server (no `DELE`).
 *
 * @param opts - Connection and credential options.
 * @returns The raw bytes of every message, in mailbox order.
 * @throws {AuthError} If the server rejects the credentials.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If the server speaks the protocol incorrectly.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { retrieveAll } from 'edgeport/pop3';
 *
 * const messages = await retrieveAll({
 * 	hostname: 'pop.example.com',
 * 	auth: { username: 'me', password: 'secret' }
 * });
 * ```
 */
export declare function retrieveAll(opts: Pop3ConnectOptions): Promise<Uint8Array[]>;
//# sourceMappingURL=index.d.ts.map