export * from './sms.js';
/**
 * Options for opening an SMTP submission session.
 *
 * @since 1.0.0
 */
export interface SmtpConnectOptions {
    /** Mail server hostname (also used for TLS certificate validation). */
    hostname: string;
    /** TCP port; defaults to 587 for `starttls` and 465 for `implicit`. */
    port?: number;
    /**
     * Transport security:
     * - `'starttls'` (default): connect in plaintext, upgrade via STARTTLS.
     * - `'implicit'`: TLS from the first byte (SMTPS, port 465).
     * - `'off'`: plaintext with no upgrade (for trusted internal relays / dev servers).
     */
    tls?: 'starttls' | 'implicit' | 'off';
    /** Credentials; when omitted, no `AUTH` is attempted. */
    auth?: {
        /** Login user (often the full email address). */
        username: string;
        /** Login password or app token. */
        password: string;
        /** Mechanism to use; defaults to `'PLAIN'`. */
        mechanism?: 'PLAIN' | 'LOGIN';
    };
    /** Per-step read deadline in milliseconds. */
    timeoutMs?: number;
}
/**
 * A message to send.
 *
 * Provide `text`, `html`, both (multipart/alternative), or a fully pre-rendered `raw`
 * payload. Recipient lists from `to`, `cc`, and `bcc` are all added to the SMTP envelope;
 * `bcc` is intentionally never written into the message headers.
 *
 * @since 1.0.0
 */
export interface Mail {
    /** Envelope and header From address. */
    from: string;
    /** Primary recipient(s). */
    to: string | string[];
    /** Carbon-copy recipients (added to headers and envelope). */
    cc?: string[];
    /** Blind carbon-copy recipients (added to envelope only, never to headers). */
    bcc?: string[];
    /** Subject line. */
    subject: string;
    /** Plain-text body. */
    text?: string;
    /** HTML body. */
    html?: string;
    /** Extra headers appended verbatim (keep values ASCII). */
    headers?: Record<string, string>;
    /**
     * File attachments. When present the message is built as `multipart/mixed` with the
     * text/html body as the first part and each file base64-encoded after it.
     */
    attachments?: Array<{
        filename: string;
        content: Uint8Array;
        contentType?: string;
    }>;
    /** A complete, pre-rendered RFC 5322 message; bypasses the MIME builder when set. */
    raw?: Uint8Array;
}
/**
 * The result of a successful {@link SmtpSession.send}.
 *
 * @since 1.0.0
 */
export interface SendResult {
    /** Recipients the server accepted (those that returned 250/251 to `RCPT TO`). */
    accepted: string[];
    /** The final server reply text to the message body (the response to `CRLF.CRLF`). */
    response: string;
}
/**
 * A live, authenticated SMTP session that can send one or more messages.
 *
 * Obtain one with {@link connect}. It is an `AsyncDisposable`, so it can be scoped with
 * `await using` and will `QUIT` on disposal.
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { connect } from 'edgeport/smtp';
 *
 * await using session = await connect({
 * 	hostname: 'smtp.example.com',
 * 	auth: { username: 'me@example.com', password: process.env.SMTP_PASS! }
 * });
 * await session.send({ from: 'me@example.com', to: 'you@example.com', subject: 'Hi', text: 'Yo' });
 * ```
 */
export interface SmtpSession extends AsyncDisposable {
    /**
     * Sends one message over the open session.
     *
     * @param mail - The message to send.
     * @returns The accepted recipients and the server's final reply.
     * @throws {ProtocolError} If the server rejects any envelope or data command.
     */
    send(mail: Mail): Promise<SendResult>;
    /** Sends `QUIT` and closes the underlying socket. */
    close(): Promise<void>;
}
/**
 * Opens an authenticated SMTP submission session.
 *
 * Connects to the server (plaintext + STARTTLS by default, or implicit TLS when
 * `tls: 'implicit'`), negotiates `EHLO`, optionally authenticates, and returns a reusable
 * {@link SmtpSession}. Remember to {@link SmtpSession.close} (or use `await using`) to
 * send `QUIT` and release the socket.
 *
 * @param opts - Connection and auth options.
 * @returns A ready session.
 * @throws {ConnectionError} If the socket cannot be opened.
 * @throws {ProtocolError} If the server speaks SMTP incorrectly.
 * @throws {AuthError} If authentication fails.
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { connect } from 'edgeport/smtp';
 *
 * const session = await connect({
 * 	hostname: 'smtp.example.com',
 * 	port: 587,
 * 	auth: { username: 'me@example.com', password: 'app-password' }
 * });
 * try {
 * 	const { accepted } = await session.send({
 * 		from: 'me@example.com',
 * 		to: ['a@example.com', 'b@example.com'],
 * 		subject: 'Report',
 * 		html: '<p>done</p>'
 * 	});
 * 	console.log('accepted', accepted);
 * } finally {
 * 	await session.close();
 * }
 * ```
 */
export declare function connect(opts: SmtpConnectOptions): Promise<SmtpSession>;
/**
 * Sends a single message in one call: connect, authenticate, send, quit.
 *
 * A convenience wrapper over {@link connect} + {@link SmtpSession.send} for the common
 * fire-once case. The session is always closed, even if sending throws. The shape mirrors
 * nodemailer's `transporter.sendMail` so it drops into existing code with minimal change.
 *
 * @param opts - Connection options merged with the message fields.
 * @returns The accepted recipients and the server's final reply.
 * @throws {ConnectionError} If the socket cannot be opened.
 * @throws {ProtocolError} If the server rejects the envelope or data.
 * @throws {AuthError} If authentication fails.
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { send } from 'edgeport/smtp';
 *
 * await send({
 * 	hostname: 'smtp.example.com',
 * 	auth: { username: 'me@example.com', password: 'app-password' },
 * 	from: 'me@example.com',
 * 	to: 'you@example.com',
 * 	subject: 'Hello',
 * 	text: 'Sent straight from a Worker.'
 * });
 * ```
 */
export declare function send(opts: SmtpConnectOptions & Mail): Promise<SendResult>;
//# sourceMappingURL=index.d.ts.map