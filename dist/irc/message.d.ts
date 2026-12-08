/**
 * @fileoverview IRC message model, line codec, and numeric-reply constants (RFC 1459 / 2812
 * plus the IRCv3 message-tags extension).
 *
 * An IRC message is a single CRLF-terminated line of the shape
 * `[@tags] [:prefix] COMMAND [params...] [:trailing]`. This module is pure (no I/O): it turns a
 * line into an {@link IrcMessage} and back, handling IRCv3 tag value escaping, prefix parsing
 * into `{ nick, user, host }`, and the trailing-parameter rule. It also carries the CTCP
 * helper ({@link parseCtcp}), a channel-name test ({@link isChannelName}), and the numeric
 * reply/error constants the session layer keys on. Framing (reading exactly one line off a
 * socket) is the shared core reader's job; this module only parses a complete line string.
 *
 * @author Gregory Mitchell
 * @since 1.0.4
 */
/**
 * A parsed message prefix (`:nick!user@host` or `:servername`).
 *
 * `raw` is always the verbatim prefix; `nick`/`user`/`host` are filled in when the prefix
 * parses as a `nick!user@host` form (a bare servername leaves them undefined).
 *
 * @since 1.0.4
 */
export interface IrcPrefix {
    /** The nickname, when the prefix is a user prefix (not a bare servername). */
    nick?: string;
    /** The user/ident part (between `!` and `@`), when present. */
    user?: string;
    /** The hostname (after `@`), when present. */
    host?: string;
    /** The verbatim prefix as it appeared on the wire, without the leading `:`. */
    raw: string;
}
/**
 * A parsed IRC message.
 *
 * @since 1.0.4
 */
export interface IrcMessage {
    /** IRCv3 message tags (unescaped); absent when the line carried no `@tags`. */
    tags?: Record<string, string>;
    /** The parsed source prefix; absent when the line carried no `:prefix`. */
    prefix?: IrcPrefix;
    /** The command, uppercased for alphabetic verbs (a numeric stays its 3-digit string). */
    command: string;
    /** The positional parameters, the last of which may be a space-bearing trailing param. */
    params: string[];
}
/** `001` - the welcome reply that marks a completed registration. */
export declare const RPL_WELCOME = "001";
/** `002` - "your host is" reply. */
export declare const RPL_YOURHOST = "002";
/** `003` - server creation date reply. */
export declare const RPL_CREATED = "003";
/** `004` - server info (name, version, modes) reply. */
export declare const RPL_MYINFO = "004";
/** `005` - `ISUPPORT` feature advertisement. */
export declare const RPL_ISUPPORT = "005";
/** `221` - user mode string reply. */
export declare const RPL_UMODEIS = "221";
/** `301` - the target is away (carries the away message). */
export declare const RPL_AWAY = "301";
/** `311` - WHOIS user (nick, user, host, realname). */
export declare const RPL_WHOISUSER = "311";
/** `312` - WHOIS server. */
export declare const RPL_WHOISSERVER = "312";
/** `313` - WHOIS operator line. */
export declare const RPL_WHOISOPERATOR = "313";
/** `317` - WHOIS idle time. */
export declare const RPL_WHOISIDLE = "317";
/** `318` - end of WHOIS. */
export declare const RPL_ENDOFWHOIS = "318";
/** `319` - WHOIS channel list. */
export declare const RPL_WHOISCHANNELS = "319";
/** `330` - WHOIS "is logged in as" (account name). */
export declare const RPL_WHOISACCOUNT = "330";
/** `321` - LIST start. */
export declare const RPL_LISTSTART = "321";
/** `322` - a LIST entry. */
export declare const RPL_LIST = "322";
/** `323` - end of LIST. */
export declare const RPL_LISTEND = "323";
/** `324` - channel mode string reply. */
export declare const RPL_CHANNELMODEIS = "324";
/** `331` - the channel has no topic set. */
export declare const RPL_NOTOPIC = "331";
/** `332` - the channel topic. */
export declare const RPL_TOPIC = "332";
/** `333` - who set the topic and when. */
export declare const RPL_TOPICWHOTIME = "333";
/** `353` - a NAMES reply line (space-separated members, possibly prefixed). */
export declare const RPL_NAMREPLY = "353";
/** `366` - end of NAMES. */
export declare const RPL_ENDOFNAMES = "366";
/** `372` - a line of the MOTD. */
export declare const RPL_MOTD = "372";
/** `375` - start of the MOTD. */
export declare const RPL_MOTDSTART = "375";
/** `376` - end of the MOTD. */
export declare const RPL_ENDOFMOTD = "376";
/** `401` - no such nick/channel. */
export declare const ERR_NOSUCHNICK = "401";
/** `403` - no such channel. */
export declare const ERR_NOSUCHCHANNEL = "403";
/** `421` - unknown command. */
export declare const ERR_UNKNOWNCOMMAND = "421";
/** `431` - no nickname given. */
export declare const ERR_NONICKNAMEGIVEN = "431";
/** `432` - erroneous nickname (bad characters). */
export declare const ERR_ERRONEUSNICKNAME = "432";
/** `433` - the requested nickname is already in use. */
export declare const ERR_NICKNAMEINUSE = "433";
/** `436` - nickname collision. */
export declare const ERR_NICKCOLLISION = "436";
/** `451` - you have not registered. */
export declare const ERR_NOTREGISTERED = "451";
/** `461` - not enough parameters. */
export declare const ERR_NEEDMOREPARAMS = "461";
/** `464` - password incorrect. */
export declare const ERR_PASSWDMISMATCH = "464";
/** `465` - you are banned from this server. */
export declare const ERR_YOUREBANNEDCREEP = "465";
/** `471` - the channel is full (`+l`). */
export declare const ERR_CHANNELISFULL = "471";
/** `473` - the channel is invite-only (`+i`). */
export declare const ERR_INVITEONLYCHAN = "473";
/** `474` - you are banned from the channel (`+b`). */
export declare const ERR_BANNEDFROMCHAN = "474";
/** `475` - bad channel key (`+k`). */
export declare const ERR_BADCHANNELKEY = "475";
/** `900` - SASL: you are now logged in. */
export declare const RPL_LOGGEDIN = "900";
/** `901` - SASL: you are now logged out. */
export declare const RPL_LOGGEDOUT = "901";
/** `902` - SASL: account is locked. */
export declare const ERR_NICKLOCKED = "902";
/** `903` - SASL authentication succeeded. */
export declare const RPL_SASLSUCCESS = "903";
/** `904` - SASL authentication failed. */
export declare const ERR_SASLFAIL = "904";
/** `905` - SASL message too long. */
export declare const ERR_SASLTOOLONG = "905";
/** `906` - SASL aborted. */
export declare const ERR_SASLABORTED = "906";
/** `907` - SASL: already authenticated. */
export declare const ERR_SASLALREADY = "907";
/**
 * The numeric reply/error constants collected into one object for iteration or lookup.
 *
 * Each named export above is also a member here (e.g. `NUMERICS.RPL_WELCOME === '001'`).
 *
 * @since 1.0.4
 */
export declare const NUMERICS: {
    readonly RPL_WELCOME: "001";
    readonly RPL_YOURHOST: "002";
    readonly RPL_CREATED: "003";
    readonly RPL_MYINFO: "004";
    readonly RPL_ISUPPORT: "005";
    readonly RPL_UMODEIS: "221";
    readonly RPL_AWAY: "301";
    readonly RPL_WHOISUSER: "311";
    readonly RPL_WHOISSERVER: "312";
    readonly RPL_WHOISOPERATOR: "313";
    readonly RPL_WHOISIDLE: "317";
    readonly RPL_ENDOFWHOIS: "318";
    readonly RPL_WHOISCHANNELS: "319";
    readonly RPL_WHOISACCOUNT: "330";
    readonly RPL_LISTSTART: "321";
    readonly RPL_LIST: "322";
    readonly RPL_LISTEND: "323";
    readonly RPL_CHANNELMODEIS: "324";
    readonly RPL_NOTOPIC: "331";
    readonly RPL_TOPIC: "332";
    readonly RPL_TOPICWHOTIME: "333";
    readonly RPL_NAMREPLY: "353";
    readonly RPL_ENDOFNAMES: "366";
    readonly RPL_MOTD: "372";
    readonly RPL_MOTDSTART: "375";
    readonly RPL_ENDOFMOTD: "376";
    readonly ERR_NOSUCHNICK: "401";
    readonly ERR_NOSUCHCHANNEL: "403";
    readonly ERR_UNKNOWNCOMMAND: "421";
    readonly ERR_NONICKNAMEGIVEN: "431";
    readonly ERR_ERRONEUSNICKNAME: "432";
    readonly ERR_NICKNAMEINUSE: "433";
    readonly ERR_NICKCOLLISION: "436";
    readonly ERR_NOTREGISTERED: "451";
    readonly ERR_NEEDMOREPARAMS: "461";
    readonly ERR_PASSWDMISMATCH: "464";
    readonly ERR_YOUREBANNEDCREEP: "465";
    readonly ERR_CHANNELISFULL: "471";
    readonly ERR_INVITEONLYCHAN: "473";
    readonly ERR_BANNEDFROMCHAN: "474";
    readonly ERR_BADCHANNELKEY: "475";
    readonly RPL_LOGGEDIN: "900";
    readonly RPL_LOGGEDOUT: "901";
    readonly ERR_NICKLOCKED: "902";
    readonly RPL_SASLSUCCESS: "903";
    readonly ERR_SASLFAIL: "904";
    readonly ERR_SASLTOOLONG: "905";
    readonly ERR_SASLABORTED: "906";
    readonly ERR_SASLALREADY: "907";
};
/** The RFC 2811 channel-type prefixes (`#` regular, `&` local, `+` no-modes, `!` safe). */
export declare const CHANNEL_PREFIXES = "#&+!";
/**
 * Escapes a tag value for the wire per the IRCv3 message-tags spec.
 *
 * Encodes the five reserved octets so a value stays unambiguous inside the semicolon-separated
 * tag list: `;` becomes `\:`, space becomes `\s`, backslash becomes `\\`, CR becomes `\r`, and
 * LF becomes `\n`.
 *
 * @param value - The raw tag value.
 * @returns The escaped value safe to place after `key=`.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { escapeTagValue } from 'edgeport/irc';
 *
 * escapeTagValue('a;b c'); // 'a\\:b\\s c' -> on the wire: a\:b\s
 * ```
 */
export declare function escapeTagValue(value: string): string;
/**
 * Unescapes a tag value read from the wire per the IRCv3 message-tags spec.
 *
 * Reverses {@link escapeTagValue}: `\:` -> `;`, `\s` -> space, `\\` -> `\`, `\r` -> CR,
 * `\n` -> LF. An unrecognized escape drops the backslash and keeps the following character; a
 * trailing lone backslash is dropped.
 *
 * @param value - The escaped tag value.
 * @returns The decoded literal value.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { unescapeTagValue } from 'edgeport/irc';
 *
 * unescapeTagValue('a\\:b\\sc'); // 'a;b c'
 * ```
 */
export declare function unescapeTagValue(value: string): string;
/**
 * Parses one IRC line into an {@link IrcMessage}.
 *
 * Handles a leading `@tags` block (semicolon-separated, IRCv3-unescaped), a leading `:prefix`,
 * the command (alphabetic verbs are uppercased; a 3-digit numeric is kept verbatim), the
 * space-separated middle params, and the final `:trailing` param (which keeps its spaces). The
 * line must not include the terminating CRLF (the framed reader strips it).
 *
 * @param line - A single IRC line without its CRLF terminator.
 * @returns The parsed message.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { parseMessage } from 'edgeport/irc';
 *
 * const msg = parseMessage('@time=2024-01-01T00:00:00.000Z :nick!u@h PRIVMSG #chan :hello world');
 * msg.command;       // 'PRIVMSG'
 * msg.params;        // ['#chan', 'hello world']
 * msg.prefix?.nick;  // 'nick'
 * msg.tags?.time;    // '2024-01-01T00:00:00.000Z'
 * ```
 */
export declare function parseMessage(line: string): IrcMessage;
/**
 * Formats an {@link IrcMessage} (or a message-shaped object) into a single line, without the
 * trailing CRLF (the writer appends it).
 *
 * The last parameter is automatically prefixed with `:` when it contains a space, is empty, or
 * itself starts with `:` - the cases where it must be sent as a trailing parameter. `tags` and
 * `prefix` are emitted when present (a `prefix` may be a raw string or an {@link IrcPrefix}).
 *
 * @param msg - The command, params, and optional tags/prefix to serialize.
 * @returns The formatted line (no CRLF).
 * @since 1.0.4
 * @example
 * ```typescript
 * import { formatMessage } from 'edgeport/irc';
 *
 * formatMessage({ command: 'PRIVMSG', params: ['#chan', 'hello world'] });
 * // 'PRIVMSG #chan :hello world'
 * formatMessage({ command: 'JOIN', params: ['#chan'] }); // 'JOIN #chan'
 * ```
 */
export declare function formatMessage(msg: {
    command: string;
    params?: string[];
    tags?: Record<string, string>;
    prefix?: IrcPrefix | string;
}): string;
/**
 * Tests whether a target name is a channel (starts with one of {@link CHANNEL_PREFIXES}).
 *
 * @param target - A PRIVMSG/NOTICE target (channel or nick).
 * @returns True when `target` names a channel rather than a user.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { isChannelName } from 'edgeport/irc';
 *
 * isChannelName('#ops'); // true
 * isChannelName('alice'); // false
 * ```
 */
export declare function isChannelName(target: string): boolean;
/**
 * Extracts a CTCP command and its arguments from a message body.
 *
 * CTCP wraps the payload in `\x01` delimiters, e.g. an action is `\x01ACTION waves\x01`. Returns
 * the uppercased command and the remaining argument string, or `undefined` when the text is not
 * CTCP-wrapped.
 *
 * @param text - The PRIVMSG/NOTICE body.
 * @returns `{ command, args }` for a CTCP payload, else `undefined`.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { parseCtcp } from 'edgeport/irc';
 *
 * parseCtcp('\x01ACTION waves\x01'); // { command: 'ACTION', args: 'waves' }
 * parseCtcp('just text'); // undefined
 * ```
 */
export declare function parseCtcp(text: string): {
    command: string;
    args: string;
} | undefined;
//# sourceMappingURL=message.d.ts.map