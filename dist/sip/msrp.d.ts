/** A decoded MSRP request (`SEND` or `REPORT`). */
export interface MsrpRequest {
    /** Discriminant. */
    kind: 'request';
    /** The transaction id from the first line. */
    transactionId: string;
    /** The method. */
    method: string;
    /** Header name/value pairs (case preserved as sent). */
    headers: Record<string, string>;
    /** The body octets (empty when none). */
    body: Uint8Array;
    /** The continuation flag: `$` complete, `+` more chunks, `#` aborted. */
    continuation: string;
}
/** A decoded MSRP response (transaction result). */
export interface MsrpResponse {
    /** Discriminant. */
    kind: 'response';
    /** The transaction id echoed from the request. */
    transactionId: string;
    /** The status code (200 = ok). */
    code: number;
    /** The reason phrase. */
    reason: string;
    /** Header name/value pairs. */
    headers: Record<string, string>;
    /** The continuation flag. */
    continuation: string;
}
/** A decoded MSRP frame. */
export type MsrpFrame = MsrpRequest | MsrpResponse;
/**
 * Encodes an MSRP frame (request or response) to bytes.
 *
 * @param frame - The frame to encode.
 * @returns The complete MSRP frame bytes, including the end-line.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { encodeMsrp } from 'edgeport/sip';
 *
 * const bytes = encodeMsrp({
 * 	kind: 'request',
 * 	transactionId: 'abc',
 * 	method: 'SEND',
 * 	headers: { 'To-Path': to, 'From-Path': from, 'Content-Type': 'text/plain' },
 * 	body: new TextEncoder().encode('hi'),
 * 	continuation: '$'
 * });
 * ```
 */
export declare function encodeMsrp(frame: MsrpFrame): Uint8Array;
/**
 * Decodes a complete MSRP frame from a buffer.
 *
 * @param bytes - A buffer holding exactly one MSRP frame (first line through end-line).
 * @returns The decoded request or response.
 * @throws {ProtocolError} If the first line or framing is malformed.
 * @since 1.0.3
 */
export declare function decodeMsrp(bytes: Uint8Array): MsrpFrame;
/** An inbound MSRP message delivered to {@link MsrpSession.messages}. */
export interface MsrpMessage {
    /** The raw body octets. */
    body: Uint8Array;
    /** The `Content-Type` header, if present. */
    contentType?: string;
    /** The `Message-ID`, if present. */
    messageId?: string;
    /** Decodes the body as UTF-8 text. */
    text(): string;
}
/** Options for {@link connectMsrp}. */
export interface MsrpConnectOptions {
    /** The peer/relay MSRP path to dial and send to (the SDP answer's `a=path`). */
    remotePath: string;
    /** Our local MSRP path (the SDP offer's `a=path`). */
    localPath: string;
    /** Max body octets per SEND chunk; defaults to 2048. */
    chunkSize?: number;
    /** Per-response read deadline in milliseconds. */
    timeoutMs?: number;
}
/**
 * A live MSRP session over one active TCP/TLS connection.
 *
 * @since 1.0.3
 */
export interface MsrpSession extends AsyncDisposable {
    /**
     * Sends a message, chunking bodies larger than the configured chunk size, and resolving once
     * every chunk is acknowledged.
     *
     * @param body - The message body (a string is UTF-8 encoded).
     * @param opts - Optional content type and message id.
     * @returns Resolves once all chunks are acknowledged.
     */
    send(body: Uint8Array | string, opts?: {
        contentType?: string;
        messageId?: string;
    }): Promise<void>;
    /** Async iterable of inbound {@link MsrpMessage}s (each auto-acknowledged with 200). */
    messages(): AsyncIterable<MsrpMessage>;
    /** Closes the MSRP connection. */
    close(): Promise<void>;
}
/**
 * Opens an active MSRP session by dialing the peer's MSRP path.
 *
 * The peer path (from the SDP answer's `a=path`) supplies the host/port/TLS to connect to; the
 * session sends `SEND` requests with `To-Path`/`From-Path` set, chunks large bodies, and
 * delivers inbound messages via {@link MsrpSession.messages}.
 *
 * @param opts - The remote/local MSRP paths and options.
 * @returns The live MSRP session.
 * @throws {ConnectionError} If the MSRP connection cannot be opened.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { connectMsrp } from 'edgeport/sip';
 *
 * await using msrp = await connectMsrp({ remotePath: peerPath, localPath: myPath });
 * await msrp.send('hello over MSRP');
 * ```
 */
export declare function connectMsrp(opts: MsrpConnectOptions): Promise<MsrpSession>;
//# sourceMappingURL=msrp.d.ts.map