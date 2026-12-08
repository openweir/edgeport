import { type IrcMessage, type IrcPrefix } from './message.js';
export * from './message.js';
/**
 * SASL credentials for the IRCv3 CAP + SASL exchange.
 *
 * @since 1.0.4
 */
export interface IrcSasl {
    /** The account (authcid) to authenticate as. */
    user: string;
    /** The account password. */
    password: string;
    /** The SASL mechanism; only `'PLAIN'` is implemented (the default). */
    mechanism?: 'PLAIN';
}
/**
 * Options for {@link connect}.
 *
 * @since 1.0.4
 */
export interface IrcConnectOptions {
    /** IRC server host to dial (also the TLS certificate identity). */
    hostname: string;
    /** TCP port; defaults to 6667 (plaintext) or 6697 (`tls: 'implicit'`). */
    port?: number;
    /** Transport security: `'off'` (default) plaintext, or `'implicit'` TLS (IRCS). */
    tls?: 'off' | 'implicit';
    /** The nickname to register. */
    nick: string;
    /** The `USER` ident; defaults to {@link nick}. */
    username?: string;
    /** The `USER` realname (gecos); defaults to {@link nick}. */
    realname?: string;
    /** Server password sent via `PASS` before registration, when provided. */
    password?: string;
    /** SASL credentials; triggers the IRCv3 CAP + SASL exchange before registration. */
    sasl?: IrcSasl;
    /** Extra IRCv3 capabilities to request (only those the server offers are `CAP REQ`-ed). */
    caps?: string[];
    /** Per-read deadline in milliseconds for the registration handshake. */
    timeoutMs?: number;
    /** Automatically rejoin a channel when the server `KICK`s us from it. */
    autoRejoin?: boolean;
}
/**
 * A message delivered to {@link IrcSession.messages}: a `PRIVMSG` or `NOTICE`.
 *
 * @since 1.0.4
 */
export interface IrcChatMessage {
    /** The sender's nick (or the raw prefix when it is a servername). */
    from: string;
    /** The message target: a channel name or (for a direct message) our own nick. */
    target: string;
    /** The message text (the CTCP delimiters are stripped when {@link ctcp} is set). */
    text: string;
    /** Whether this was a `PRIVMSG` or a `NOTICE`. */
    type: 'privmsg' | 'notice';
    /** Whether {@link target} is a channel (vs a direct message to us). */
    isChannel: boolean;
    /** IRCv3 message tags (e.g. `time` from server-time); empty when none were sent. */
    tags: Record<string, string>;
    /** The parsed CTCP command/args when the body was CTCP-wrapped (e.g. an `ACTION`). */
    ctcp?: {
        command: string;
        args: string;
    };
    /** The underlying parsed message element, for access to the raw prefix/params. */
    element?: IrcMessage;
}
/**
 * An event delivered to {@link IrcSession.events}: anything not routed to
 * {@link IrcSession.messages} (JOIN/PART/QUIT/NICK/KICK/MODE/TOPIC and every numeric reply).
 *
 * @since 1.0.4
 */
export interface IrcEvent {
    /** The command or numeric (uppercased for verbs). */
    command: string;
    /** The parsed source prefix, when the line carried one. */
    prefix?: IrcPrefix;
    /** The positional parameters. */
    params: string[];
    /** IRCv3 message tags; empty when none were sent. */
    tags: Record<string, string>;
    /** The verbatim line as received (without the CRLF). */
    raw: string;
}
/**
 * The structured result of a {@link IrcSession.whois}.
 *
 * @since 1.0.4
 */
export interface IrcWhois {
    /** The queried nick. */
    nick: string;
    /** The ident/user part (RPL_WHOISUSER). */
    user?: string;
    /** The host (RPL_WHOISUSER). */
    host?: string;
    /** The realname / gecos (RPL_WHOISUSER). */
    realname?: string;
    /** The server the user is on (RPL_WHOISSERVER). */
    server?: string;
    /** The server's descriptive info line (RPL_WHOISSERVER). */
    serverInfo?: string;
    /** The channels the user is on, with membership prefixes stripped (RPL_WHOISCHANNELS). */
    channels?: string[];
    /** Seconds the user has been idle (RPL_WHOISIDLE). */
    idleSeconds?: number;
    /** The account the user is logged in as (RPL_WHOISACCOUNT), when identified. */
    account?: string;
    /** Whether the user is a server operator (RPL_WHOISOPERATOR present). */
    operator?: boolean;
}
/**
 * A live IRC session bound to one TCP/TLS connection.
 *
 * Obtain one from {@link connect}. A background pump reads the socket, answers `PING`s, and
 * routes messages/events, so sending and receiving can be in flight at once. It is an
 * `AsyncDisposable`, so `await using` closes it cleanly (sending `QUIT` first).
 *
 * @since 1.0.4
 */
export interface IrcSession extends AsyncDisposable {
    /** Our current nickname (updated when a `NICK` change we make is echoed back). */
    readonly nick: string;
    /**
     * Joins a channel.
     *
     * @param channel - The channel name (e.g. `#ops`).
     * @param key - The channel key/password, when it is `+k` protected.
     * @returns Resolves once the `JOIN` is written.
     */
    join(channel: string, key?: string): Promise<void>;
    /**
     * Leaves a channel.
     *
     * @param channel - The channel name.
     * @param reason - An optional part message.
     * @returns Resolves once the `PART` is written.
     */
    part(channel: string, reason?: string): Promise<void>;
    /**
     * Sends a `PRIVMSG`, splitting on newlines and chunking overly long lines.
     *
     * @param target - A channel or nick.
     * @param text - The message text (may contain `\n`/`\r\n`; each line is sent separately).
     * @returns Resolves once every line is written.
     */
    say(target: string, text: string): Promise<void>;
    /**
     * Sends a `NOTICE`, splitting on newlines and chunking overly long lines.
     *
     * @param target - A channel or nick.
     * @param text - The notice text.
     * @returns Resolves once every line is written.
     */
    notice(target: string, text: string): Promise<void>;
    /**
     * Sends a CTCP `ACTION` (the `/me` command) to a target.
     *
     * @param target - A channel or nick.
     * @param text - The action text (rendered as `* nick text`).
     * @returns Resolves once the message is written.
     */
    action(target: string, text: string): Promise<void>;
    /**
     * Returns an async iterable of inbound chat messages (`PRIVMSG`/`NOTICE`), with CTCP parsed.
     *
     * Each call returns an independent iterator that receives every message from the moment it is
     * created; `break`ing out of the `for await` releases it. The loop ends when the connection
     * closes.
     *
     * @returns An async iterable of {@link IrcChatMessage}.
     */
    messages(): AsyncIterable<IrcChatMessage>;
    /**
     * Returns an async iterable of every non-chat event (JOIN/PART/QUIT/NICK/KICK/MODE/TOPIC and
     * numerics). Like {@link messages}, each call is an independent broadcast consumer.
     *
     * @returns An async iterable of {@link IrcEvent}.
     */
    events(): AsyncIterable<IrcEvent>;
    /**
     * Lists the members of a channel (aggregating `RPL_NAMREPLY` until `RPL_ENDOFNAMES`).
     *
     * @param channel - The channel to query.
     * @returns The member nicks, with membership prefixes (`@`, `+`, ...) stripped.
     * @throws {TimeoutError} If the server does not answer within the session timeout.
     */
    names(channel: string): Promise<string[]>;
    /**
     * Gets or sets a channel topic.
     *
     * With `text`, sets the topic and resolves once the `TOPIC` is written. Without `text`,
     * queries the topic and resolves to it (empty string when unset).
     *
     * @param channel - The channel.
     * @param text - The new topic to set, or omit to query.
     * @returns The current topic when querying; nothing when setting.
     * @throws {TimeoutError} If a query is not answered within the session timeout.
     */
    topic(channel: string, text?: string): Promise<string | void>;
    /**
     * Changes our nickname, resolving once the server echoes the `NICK` back.
     *
     * (The current nick is exposed as the read-only {@link IrcSession.nick} property; this is the
     * mutator, named separately since a property and a method cannot share one name.)
     *
     * @param newNick - The new nickname.
     * @returns Resolves once the change is confirmed.
     * @throws {AuthError} If the nick is in use or otherwise rejected.
     * @throws {TimeoutError} If the change is not confirmed within the session timeout.
     */
    changeNick(newNick: string): Promise<void>;
    /**
     * Queries WHOIS for a target and returns the aggregated result.
     *
     * @param target - The nick to query.
     * @returns The structured WHOIS info (fields present depend on what the server returns).
     * @throws {TimeoutError} If WHOIS is not answered within the session timeout.
     */
    whois(target: string): Promise<IrcWhois>;
    /**
     * Sends a structured command, applying the trailing-parameter rule to the last argument.
     *
     * @param command - The command (e.g. `MODE`).
     * @param params - The parameters.
     * @returns Resolves once the line is written.
     */
    send(command: string, ...params: string[]): Promise<void>;
    /**
     * Sends a raw pre-formatted line (no CRLF; it is appended). The escape hatch for commands the
     * typed API does not cover.
     *
     * @param line - The line to send verbatim.
     * @returns Resolves once the line is written.
     */
    sendRaw(line: string): Promise<void>;
    /**
     * Sends `QUIT` and closes the connection.
     *
     * @param reason - An optional quit message.
     * @returns Resolves once the socket is closed.
     */
    close(reason?: string): Promise<void>;
}
/**
 * Connects to an IRC server, registers, and returns a live session.
 *
 * Dials the core transport (implicit TLS when `tls: 'implicit'`, otherwise plaintext), sends
 * `PASS` if given, runs the IRCv3 CAP + SASL exchange when `sasl` is set, then registers with
 * `NICK` + `USER` and waits for `001` (`RPL_WELCOME`). A `433` (nick in use) or other fatal
 * registration numeric rejects with {@link AuthError}. A background pump then answers `PING`s
 * and routes messages/events.
 *
 * @param opts - Connection, identity, and auth options.
 * @returns The live session.
 * @throws {AuthError} If credentials are rejected or the nick is unavailable.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If the server speaks the protocol incorrectly.
 * @throws {TimeoutError} If the handshake exceeds the deadline.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { connect } from 'edgeport/irc';
 *
 * await using irc = await connect({ hostname: 'irc.example.com', nick: 'edgebot' });
 * await irc.join('#edgeport');
 * await irc.say('#edgeport', 'hello from the edge');
 * for await (const m of irc.messages()) {
 * 	if (m.isChannel) console.log(`<${m.from}> ${m.text}`);
 * 	break;
 * }
 * ```
 */
export declare function connect(opts: IrcConnectOptions): Promise<IrcSession>;
//# sourceMappingURL=index.d.ts.map