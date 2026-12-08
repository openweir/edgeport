import type { Mail } from './index.js';
/**
 * Builds the raw RFC 5322 message bytes for a {@link Mail}.
 *
 * If `mail.raw` is set it is returned unchanged. Otherwise standard headers are generated
 * and the body is encoded as `text/plain`, `text/html`, or a `multipart/alternative`
 * envelope when both `text` and `html` are present. The returned bytes use CRLF line
 * endings and do NOT include SMTP dot-stuffing or the trailing `CRLF.CRLF` terminator;
 * the protocol layer adds those.
 *
 * @param mail - The message to render.
 * @returns The encoded message ready to feed into SMTP `DATA`.
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { buildMime } from 'edgeport/smtp/mime';
 *
 * const bytes = buildMime({
 * 	from: 'me@example.com',
 * 	to: 'you@example.com',
 * 	subject: 'Hi',
 * 	text: 'Hello there'
 * });
 * // bytes is a CRLF-delimited RFC 5322 message
 * ```
 */
export declare function buildMime(mail: Mail): Uint8Array;
//# sourceMappingURL=mime.d.ts.map