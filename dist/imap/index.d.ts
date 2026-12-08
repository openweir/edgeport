/** Options for {@link connect} and {@link fetchRecent}. */
export interface ImapConnectOptions {
    /** Remote IMAP host. */
    hostname: string;
    /** Remote port; defaults to 993 (implicit TLS). */
    port?: number;
    /**
     * Transport security:
     * - `'implicit'` (default): TLS from the first byte (IMAPS, port 993).
     * - `'starttls'`: plaintext, upgraded with the `STARTTLS` command (port 143).
     */
    tls?: 'implicit' | 'starttls' | 'off';
    /** Login credentials sent via the `LOGIN` command. */
    auth: {
        username: string;
        password: string;
    };
    /** Per-operation read deadline in milliseconds. */
    timeoutMs?: number;
}
/** A single message returned by {@link ImapSession.fetch}. */
export interface ImapMessage {
    /** Unique identifier within the selected mailbox. */
    uid: number;
    /** IMAP flags set on the message (e.g. `\Seen`, `\Flagged`). */
    flags: string[];
    /** Parsed RFC 822 headers, lowercased keys, when the body was fetched. */
    headers?: Record<string, string>;
    /** Server-side internal date string, when present. */
    internalDate?: string;
    /** Octet size reported by `RFC822.SIZE`, when requested. */
    size?: number;
    /** Raw message bytes, when the body was fetched. */
    body?: Uint8Array;
    /**
     * Decodes the raw {@link body} as UTF-8 text, or returns `''` when no body was fetched, so
     * callers do not build a `TextDecoder`. The raw bytes remain on {@link body}.
     *
     * @returns The decoded message body.
     * @since 1.0.4
     */
    text(): string;
}
/** A search query, translated to IMAP `SEARCH` criteria. */
export interface ImapSearch {
    /** Match every message (the `ALL` key). */
    all?: boolean;
    /** Match unseen messages only. */
    unseen?: boolean;
    /** Match messages whose internal date is on or after this date. */
    since?: Date;
    /** Match messages whose `From` header contains this substring. */
    from?: string;
    /** Match messages whose `Subject` header contains this substring. */
    subject?: string;
}
/** Selects which parts of each message {@link ImapSession.fetch} requests. */
export interface ImapFetchFields {
    /** Request `ENVELOPE` (parsed here into headers from the fetched body). */
    envelope?: boolean;
    /** Request `FLAGS`. */
    flags?: boolean;
    /** Request the full body via `BODY.PEEK[]`. */
    body?: boolean;
    /** Request `RFC822.SIZE`. */
    size?: boolean;
}
/**
 * An authenticated IMAP session over a single connection.
 *
 * Obtain one from {@link connect}. It is an `AsyncDisposable`, so it can be scoped with
 * `await using` to guarantee the connection is logged out and closed. Methods issue one
 * tagged command at a time and must not be called concurrently on the same session.
 *
 * @since 1.0.0
 */
export interface ImapSession extends AsyncDisposable {
    /**
     * Lists the available mailbox names via the `LIST` command.
     *
     * @returns The mailbox names the server reports.
     * @throws {ProtocolError} If the server rejects the command.
     */
    listMailboxes(): Promise<string[]>;
    /**
     * Selects a mailbox for subsequent searches and fetches via `SELECT`.
     *
     * @param mailbox - The mailbox name (e.g. `INBOX`).
     * @returns The message count and UID validity reported by the server.
     * @throws {ProtocolError} If the mailbox cannot be selected.
     */
    select(mailbox: string): Promise<{
        exists: number;
        uidValidity: number;
    }>;
    /**
     * Searches the selected mailbox via `UID SEARCH`.
     *
     * @param query - The criteria to match.
     * @returns The matching message UIDs.
     * @throws {ProtocolError} If the server rejects the search.
     */
    search(query: ImapSearch): Promise<number[]>;
    /**
     * Fetches the requested fields for a set of UIDs via `UID FETCH`.
     *
     * @param uids - The message UIDs to fetch.
     * @param fields - Which parts of each message to request.
     * @returns One {@link ImapMessage} per UID the server returns.
     * @throws {ProtocolError} If the server rejects the fetch.
     */
    fetch(uids: number[], fields: ImapFetchFields): Promise<ImapMessage[]>;
    /**
     * Logs out and closes the connection.
     *
     * @returns Resolves once the socket is closed.
     */
    close(): Promise<void>;
}
/**
 * Connects to an IMAP server and logs in, returning a ready session.
 *
 * Opens the transport (implicit TLS or STARTTLS), runs `LOGIN`, and hands back an
 * {@link ImapSession}. A failed login surfaces as {@link AuthError}; any other protocol-level
 * rejection surfaces as {@link ProtocolError}.
 *
 * @param opts - Connection and credential options.
 * @returns The authenticated session.
 * @throws {AuthError} If the server rejects the credentials.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If the server speaks the protocol incorrectly.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { connect } from 'edgeport/imap';
 *
 * await using session = await connect({
 * 	hostname: 'imap.example.com',
 * 	auth: { username: 'me', password: 'secret' }
 * });
 * await session.select('INBOX');
 * const uids = await session.search({ unseen: true });
 * const messages = await session.fetch(uids, { flags: true, body: true });
 * ```
 */
export declare function connect(opts: ImapConnectOptions): Promise<ImapSession>;
/**
 * Connects, selects a mailbox, and fetches the most recent messages, then logs out.
 *
 * A one-shot convenience over {@link connect}: it selects the mailbox (defaulting to
 * `INBOX`), takes the highest-numbered `count` messages, fetches their flags and bodies, and
 * closes the connection before returning.
 *
 * @param opts - Connection options plus the mailbox and message count.
 * @returns Up to `count` recent messages, oldest first.
 * @throws {AuthError} If the server rejects the credentials.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If the server speaks the protocol incorrectly.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { fetchRecent } from 'edgeport/imap';
 *
 * const recent = await fetchRecent({
 * 	hostname: 'imap.example.com',
 * 	auth: { username: 'me', password: 'secret' },
 * 	count: 10
 * });
 * ```
 */
export declare function fetchRecent(opts: ImapConnectOptions & {
    mailbox?: string;
    count: number;
}): Promise<ImapMessage[]>;
//# sourceMappingURL=index.d.ts.map