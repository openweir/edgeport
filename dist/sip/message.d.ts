/** The RFC 3261 branch parameter magic cookie; every compliant branch starts with it. */
export declare const BRANCH_MAGIC = "z9hG4bK";
/**
 * An ordered, case-insensitive multimap of SIP headers.
 *
 * Names are canonicalized (compact forms expanded, known headers title-cased) so lookups are
 * name-insensitive while serialization stays tidy. A header may repeat (Via, Route, ...), so
 * {@link getAll} returns every value in insertion order and {@link get} returns the first.
 *
 * @since 1.0.3
 */
export declare class SipHeaders {
    #private;
    /**
     * Appends a header (does not replace an existing one of the same name).
     *
     * @param name - Header name (compact forms accepted).
     * @param value - Header value.
     * @returns This instance, for chaining.
     */
    add(name: string, value: string): this;
    /**
     * Sets a header, removing any existing values of the same name first.
     *
     * @param name - Header name (compact forms accepted).
     * @param value - Header value.
     * @returns This instance, for chaining.
     */
    set(name: string, value: string): this;
    /**
     * Returns the first value of a header, or `undefined`.
     *
     * @param name - Header name (case-insensitive, compact accepted).
     * @returns The first value, or `undefined` if absent.
     */
    get(name: string): string | undefined;
    /**
     * Returns every value of a header in order.
     *
     * @param name - Header name (case-insensitive, compact accepted).
     * @returns All values (empty array if absent).
     */
    getAll(name: string): string[];
    /**
     * Whether a header is present.
     *
     * @param name - Header name.
     * @returns True if at least one value exists.
     */
    has(name: string): boolean;
    /**
     * Removes all values of a header.
     *
     * @param name - Header name.
     * @returns This instance, for chaining.
     */
    delete(name: string): this;
    /** Returns the ordered `[name, value]` entries (canonical names). */
    entries(): Array<[string, string]>;
    /** A shallow copy. */
    clone(): SipHeaders;
}
/** A SIP request line: method + Request-URI. */
export interface SipRequest {
    /** Discriminant. */
    kind: 'request';
    /** The SIP method (e.g. `REGISTER`, `MESSAGE`, `INVITE`). */
    method: string;
    /** The Request-URI. */
    uri: string;
    /** The message headers. */
    headers: SipHeaders;
    /** The message body (empty when there is none). */
    body: Uint8Array;
}
/** A SIP status line: code + reason. */
export interface SipResponse {
    /** Discriminant. */
    kind: 'response';
    /** The three-digit status code. */
    status: number;
    /** The reason phrase. */
    reason: string;
    /** The message headers. */
    headers: SipHeaders;
    /** The message body (empty when there is none). */
    body: Uint8Array;
}
/** A parsed SIP message: either a {@link SipRequest} or a {@link SipResponse}. */
export type SipMessage = SipRequest | SipResponse;
/** Narrows a {@link SipMessage} to a request. */
export declare function isRequest(msg: SipMessage): msg is SipRequest;
/** Narrows a {@link SipMessage} to a response. */
export declare function isResponse(msg: SipMessage): msg is SipResponse;
/** A parsed SIP URI. */
export interface SipUri {
    /** Scheme: `sip` or `sips`. */
    scheme: 'sip' | 'sips';
    /** User part (before `@`), if present. */
    user?: string;
    /** Host (domain or IP). */
    host: string;
    /** Port, if present. */
    port?: number;
    /** URI parameters (`;name=value` or `;flag`), keyed by name (flags map to `''`). */
    params: Record<string, string>;
}
/**
 * Parses a SIP or SIPS URI, tolerating an enclosing `<...>` and a leading display name.
 *
 * @param input - A URI such as `sip:alice@example.com:5060;transport=tcp` or `"A" <sip:a@b>`.
 * @returns The parsed URI.
 * @throws {ProtocolError} If the scheme is not `sip`/`sips` or the host is missing.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { parseUri } from 'edgeport/sip';
 *
 * parseUri('<sip:bob@example.com;transport=tcp>').host; // 'example.com'
 * ```
 */
export declare function parseUri(input: string): SipUri;
/**
 * Formats a {@link SipUri} back into its string form.
 *
 * @param uri - The URI parts.
 * @returns The `scheme:user@host:port;params` string.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { formatUri } from 'edgeport/sip';
 *
 * formatUri({ scheme: 'sip', user: 'a', host: 'x', params: { transport: 'tcp' } });
 * // 'sip:a@x;transport=tcp'
 * ```
 */
export declare function formatUri(uri: SipUri): string;
/**
 * Parses generic `;`-delimited header parameters (e.g. the tags on a Via or From).
 *
 * @param value - A header value whose parameters follow the first `;`.
 * @returns A record of parameter name (lowercased) to value (`''` for a flag).
 * @since 1.0.3
 * @example
 * ```typescript
 * import { parseParams } from 'edgeport/sip';
 *
 * parseParams('<sip:a@b>;tag=abc'); // { tag: 'abc' }
 * ```
 */
export declare function parseParams(value: string): Record<string, string>;
/**
 * Reads a single header parameter's value (e.g. the `tag` off a From header).
 *
 * @param value - The header value.
 * @param name - The parameter name (case-insensitive).
 * @returns The parameter value, `''` for a valueless flag, or `undefined` if absent.
 * @since 1.0.3
 */
export declare function getParam(value: string, name: string): string | undefined;
/**
 * Parses a complete SIP message from a byte buffer.
 *
 * The buffer must contain the whole message: start line, headers, the blank-line separator,
 * and exactly `Content-Length` body octets. Folded (continuation) header lines are unfolded.
 *
 * @param bytes - The complete message bytes.
 * @returns The parsed request or response.
 * @throws {ProtocolError} If the start line or header block is malformed.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { parseMessage, isResponse } from 'edgeport/sip';
 *
 * const msg = parseMessage(raw);
 * if (isResponse(msg)) console.log(msg.status);
 * ```
 */
export declare function parseMessage(bytes: Uint8Array): SipMessage;
/**
 * Serializes a {@link SipMessage} to bytes, forcing `Content-Length` to match the body.
 *
 * @param msg - The message to serialize.
 * @returns The complete message bytes with CRLF line endings.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { serializeMessage, SipHeaders } from 'edgeport/sip';
 *
 * const bytes = serializeMessage({
 * 	kind: 'request',
 * 	method: 'OPTIONS',
 * 	uri: 'sip:example.com',
 * 	headers: new SipHeaders().add('Max-Forwards', '70'),
 * 	body: new Uint8Array(0)
 * });
 * ```
 */
export declare function serializeMessage(msg: SipMessage): Uint8Array;
/**
 * Generates an RFC 3261-compliant Via branch parameter (the {@link BRANCH_MAGIC} cookie plus
 * random hex).
 *
 * @returns A unique branch token.
 * @since 1.0.3
 */
export declare function newBranch(): string;
/**
 * Generates a random From/To tag.
 *
 * @returns A unique tag token.
 * @since 1.0.3
 */
export declare function newTag(): string;
/**
 * Generates a Call-ID, optionally scoped to a host.
 *
 * @param host - Optional host to append as `random@host`.
 * @returns A unique Call-ID.
 * @since 1.0.3
 */
export declare function newCallId(host?: string): string;
//# sourceMappingURL=message.d.ts.map