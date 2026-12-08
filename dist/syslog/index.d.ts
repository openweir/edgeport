/**
 * RFC 5424 severity levels, lowest number is most severe.
 *
 * The numeric value is half of the PRI calculation: `PRI = facility * 8 + severity`. Pass
 * a member of this enum, its number, or its lowercase name to any logging call.
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { Severity } from 'edgeport/syslog';
 *
 * console.log(Severity.error); // 3
 * ```
 */
export declare enum Severity {
    emerg = 0,
    alert = 1,
    crit = 2,
    error = 3,
    warning = 4,
    notice = 5,
    info = 6,
    debug = 7
}
/**
 * RFC 5424 facility codes.
 *
 * The numeric value is multiplied by 8 in the PRI calculation. Pass a member of this enum,
 * its number, or its lowercase name to any logging call.
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { Facility } from 'edgeport/syslog';
 *
 * console.log(Facility.local0); // 16
 * ```
 */
export declare enum Facility {
    kern = 0,
    user = 1,
    mail = 2,
    daemon = 3,
    auth = 4,
    syslog = 5,
    lpr = 6,
    news = 7,
    uucp = 8,
    cron = 9,
    authpriv = 10,
    ftp = 11,
    ntp = 12,
    audit = 13,
    alert = 14,
    clock = 15,
    local0 = 16,
    local1 = 17,
    local2 = 18,
    local3 = 19,
    local4 = 20,
    local5 = 21,
    local6 = 22,
    local7 = 23
}
/** A severity given as the enum, its numeric value, or its lowercase name. */
export type SeverityInput = Severity | number | keyof typeof Severity;
/** A facility given as the enum, its numeric value, or its lowercase name. */
export type FacilityInput = Facility | number | keyof typeof Facility;
/**
 * One RFC 5424 structured-data element: an SD-ID plus its parameters.
 *
 * Renders as `[SD-ID NAME="VALUE" ...]`. Param values are escaped per RFC 5424 (the
 * characters `"`, `\`, and `]` are backslash-escaped). The SD-ID and param names are
 * written verbatim, so keep them to the RFC's restricted character set.
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * const sd = { id: 'exampleSDID@32473', params: { iut: '3', eventID: '1011' } };
 * ```
 */
export interface StructuredDataElement {
    /** The SD-ID, e.g. `'exampleSDID@32473'`. */
    id: string;
    /** Parameter name/value pairs; values are escaped on render. */
    params: Record<string, string>;
}
/** Framing mode for the wire, per RFC 6587. */
export type Framing = 'octet-counting' | 'lf';
/**
 * Options for opening a syslog session.
 *
 * Per-message defaults set here (`appName`, `hostnameField`, `procId`) are applied to every
 * {@link SyslogSession.log} that does not override them.
 *
 * @since 1.0.0
 */
export interface SyslogConnectOptions {
    /** Collector hostname (also used for TLS certificate validation). */
    hostname: string;
    /** TCP port; defaults to 514. */
    port?: number;
    /**
     * Transport security:
     * - `'off'` (default): plaintext TCP.
     * - `'implicit'`: TLS from the first byte (RFC 5425).
     * - `'starttls'`: connect in plaintext, then upgrade immediately.
     */
    tls?: 'off' | 'implicit' | 'starttls';
    /** Wire framing; defaults to `'octet-counting'`. */
    framing?: Framing;
    /** Default APP-NAME field for every message. */
    appName?: string;
    /** Default HOSTNAME field for every message. */
    hostnameField?: string;
    /** Default PROCID field for every message. */
    procId?: string;
    /** Connect deadline in milliseconds. */
    timeoutMs?: number;
}
/**
 * A single log record to format and send.
 *
 * Only `severity` and `message` are required. Absent fields render as the NIL value `-`,
 * except `facility` (defaults to `user`), `timestamp` (defaults to now), and the
 * `appName`/`hostname`/`procId` session defaults.
 *
 * @since 1.0.0
 */
export interface LogOptions {
    /** Severity as the enum, number, or lowercase name. */
    severity: SeverityInput;
    /** Facility as the enum, number, or lowercase name; defaults to `user`. */
    facility?: FacilityInput;
    /** The free-form message text (a leading BOM + UTF-8 is preserved as given). */
    message: string;
    /** Structured-data elements, or omit for the NIL value. */
    structuredData?: StructuredDataElement[];
    /** APP-NAME override for this message. */
    appName?: string;
    /** MSGID override for this message. */
    msgId?: string;
    /** PROCID override for this message. */
    procId?: string;
    /** TIMESTAMP as a `Date` or pre-formatted string; defaults to now. */
    timestamp?: Date | string;
    /** HOSTNAME override for this message. */
    hostname?: string;
}
/**
 * A live syslog session that can send one or more records.
 *
 * Obtain one with {@link connect}. It is an `AsyncDisposable`, so it can be scoped with
 * `await using` and closes the socket on disposal. Because syslog over TCP is one-way, no
 * method ever reads a reply.
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { connect } from 'edgeport/syslog';
 *
 * await using session = await connect({ hostname: 'logs.example.com', appName: 'api' });
 * await session.log({ severity: 'info', message: 'service started' });
 * ```
 */
export interface SyslogSession extends AsyncDisposable {
    /**
     * Formats a record as an RFC 5424 line, frames it, and writes it.
     *
     * @param opts - The record to send.
     * @returns Resolves once the bytes are written to the transport.
     * @throws {ProtocolError} If the message cannot be formatted.
     * @throws {ConnectionError} If the write fails.
     */
    log(opts: LogOptions): Promise<void>;
    /**
     * Logs a message at {@link Severity.info}.
     *
     * A shortcut for {@link log} with `severity: 'info'`. Any other field (facility, structured
     * data, overrides) can be passed in `opts`.
     *
     * @param message - The free-form message text.
     * @param opts - Optional other fields, identical to {@link LogOptions} minus `severity` and `message`.
     * @returns Resolves once the bytes are written.
     * @throws {ProtocolError} If the message cannot be formatted.
     * @throws {ConnectionError} If the write fails.
     * @since 1.0.2
     */
    info(message: string, opts?: Omit<LogOptions, 'severity' | 'message'>): Promise<void>;
    /**
     * Logs a message at {@link Severity.notice}.
     *
     * A shortcut for {@link log} with `severity: 'notice'`.
     *
     * @param message - The free-form message text.
     * @param opts - Optional other fields, identical to {@link LogOptions} minus `severity` and `message`.
     * @returns Resolves once the bytes are written.
     * @throws {ProtocolError} If the message cannot be formatted.
     * @throws {ConnectionError} If the write fails.
     * @since 1.0.2
     */
    notice(message: string, opts?: Omit<LogOptions, 'severity' | 'message'>): Promise<void>;
    /**
     * Logs a message at {@link Severity.warning}.
     *
     * A shortcut for {@link log} with `severity: 'warning'`.
     *
     * @param message - The free-form message text.
     * @param opts - Optional other fields, identical to {@link LogOptions} minus `severity` and `message`.
     * @returns Resolves once the bytes are written.
     * @throws {ProtocolError} If the message cannot be formatted.
     * @throws {ConnectionError} If the write fails.
     * @since 1.0.2
     */
    warn(message: string, opts?: Omit<LogOptions, 'severity' | 'message'>): Promise<void>;
    /**
     * Logs a message at {@link Severity.error}.
     *
     * A shortcut for {@link log} with `severity: 'error'`.
     *
     * @param message - The free-form message text.
     * @param opts - Optional other fields, identical to {@link LogOptions} minus `severity` and `message`.
     * @returns Resolves once the bytes are written.
     * @throws {ProtocolError} If the message cannot be formatted.
     * @throws {ConnectionError} If the write fails.
     * @since 1.0.2
     */
    error(message: string, opts?: Omit<LogOptions, 'severity' | 'message'>): Promise<void>;
    /**
     * Logs a message at {@link Severity.debug}.
     *
     * A shortcut for {@link log} with `severity: 'debug'`.
     *
     * @param message - The free-form message text.
     * @param opts - Optional other fields, identical to {@link LogOptions} minus `severity` and `message`.
     * @returns Resolves once the bytes are written.
     * @throws {ProtocolError} If the message cannot be formatted.
     * @throws {ConnectionError} If the write fails.
     * @since 1.0.2
     */
    debug(message: string, opts?: Omit<LogOptions, 'severity' | 'message'>): Promise<void>;
    /**
     * Frames and sends an already-formatted line verbatim.
     *
     * @param rawLine - A complete syslog message; it is framed but not otherwise altered.
     * @returns Resolves once the bytes are written.
     */
    emit(rawLine: string): Promise<void>;
    /** Closes the underlying socket. */
    close(): Promise<void>;
}
/**
 * Resolves a {@link SeverityInput} to its numeric value.
 *
 * Accepts the enum, a raw number, or a lowercase name such as `'info'`. The range is
 * checked so an out-of-range number or unknown name fails fast.
 *
 * @param input - The severity to resolve.
 * @returns The numeric severity, 0 through 7.
 * @throws {ProtocolError} If the value is not a valid severity.
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { resolveSeverity } from 'edgeport/syslog';
 *
 * resolveSeverity('info'); // 6
 * resolveSeverity(3); // 3
 * ```
 */
export declare function resolveSeverity(input: SeverityInput): number;
/**
 * Resolves a {@link FacilityInput} to its numeric value.
 *
 * Accepts the enum, a raw number, or a lowercase name such as `'local0'`. The range is
 * checked so an out-of-range number or unknown name fails fast.
 *
 * @param input - The facility to resolve.
 * @returns The numeric facility, 0 through 23.
 * @throws {ProtocolError} If the value is not a valid facility.
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { resolveFacility } from 'edgeport/syslog';
 *
 * resolveFacility('local0'); // 16
 * resolveFacility(1); // 1
 * ```
 */
export declare function resolveFacility(input: FacilityInput): number;
/**
 * Computes the RFC 5424 PRI value from a facility and severity.
 *
 * `PRI = facility * 8 + severity`. Both inputs are resolved first, so names and numbers
 * give the same result.
 *
 * @param facility - The facility input.
 * @param severity - The severity input.
 * @returns The integer priority value.
 * @throws {ProtocolError} If either input is invalid.
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { computePri } from 'edgeport/syslog';
 *
 * computePri('local0', 'info'); // 16 * 8 + 6 = 134
 * ```
 */
export declare function computePri(facility: FacilityInput, severity: SeverityInput): number;
/**
 * Opens a syslog session over TCP.
 *
 * Connects to the collector (plaintext by default, implicit TLS, or a STARTTLS upgrade),
 * applies the framing and per-message defaults, and returns a reusable
 * {@link SyslogSession}. Remember to {@link SyslogSession.close} (or use `await using`) to
 * release the socket.
 *
 * @param opts - Connection and default-field options.
 * @returns A ready session.
 * @throws {ConnectionError} If the socket cannot be opened.
 * @throws {ProtocolError} If a default facility or severity is later found invalid.
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { connect, Severity } from 'edgeport/syslog';
 *
 * const session = await connect({ hostname: 'logs.example.com', appName: 'api' });
 * try {
 * 	await session.log({
 * 		severity: Severity.warning,
 * 		message: 'disk almost full',
 * 		structuredData: [{ id: 'meta@1', params: { pct: '92' } }]
 * 	});
 * } finally {
 * 	await session.close();
 * }
 * ```
 */
export declare function connect(opts: SyslogConnectOptions): Promise<SyslogSession>;
/**
 * Sends a single log record in one call: connect, log once, close.
 *
 * A convenience wrapper over {@link connect} + {@link SyslogSession.log} for the fire-once
 * case. The session is always closed, even if logging throws.
 *
 * @param opts - Connection options merged with the record fields.
 * @returns Resolves once the message is written and the socket is closed.
 * @throws {ConnectionError} If the socket cannot be opened.
 * @throws {ProtocolError} If the record cannot be formatted.
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { send } from 'edgeport/syslog';
 *
 * await send({
 * 	hostname: 'logs.example.com',
 * 	appName: 'cron',
 * 	severity: 'notice',
 * 	message: 'nightly job complete'
 * });
 * ```
 */
export declare function send(opts: SyslogConnectOptions & LogOptions): Promise<void>;
//# sourceMappingURL=index.d.ts.map