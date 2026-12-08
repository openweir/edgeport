/**
 * Computes the MD5 digest of a byte buffer (RFC 1321).
 *
 * WebCrypto does not offer MD5, so this is a from-scratch implementation, verified against the
 * RFC 1321 test suite. Used for the common `algorithm=MD5` SIP digest path.
 *
 * @param input - The bytes to hash.
 * @returns The 16-byte MD5 digest.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { md5 } from 'edgeport/sip';
 *
 * md5(new TextEncoder().encode('abc')).length; // 16
 * ```
 */
export declare function md5(input: Uint8Array): Uint8Array;
/**
 * A parsed `Digest` authentication challenge from a `WWW-Authenticate` / `Proxy-Authenticate`
 * header.
 *
 * @since 1.0.3
 */
export interface DigestChallenge {
    /** The authentication realm. */
    realm: string;
    /** The server nonce. */
    nonce: string;
    /** The quality-of-protection list as sent (e.g. `'auth'` or `'auth,auth-int'`), if any. */
    qop?: string;
    /** The algorithm (e.g. `MD5`, `SHA-256`), if the server named one. */
    algorithm?: string;
    /** The opaque value to echo back, if any. */
    opaque?: string;
}
/**
 * Parses a `Digest` challenge header value.
 *
 * @param headerValue - The value of a `WWW-Authenticate` or `Proxy-Authenticate` header.
 * @returns The parsed challenge.
 * @throws {ProtocolError} If it is not a Digest challenge or lacks realm/nonce.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { parseChallenge } from 'edgeport/sip';
 *
 * parseChallenge('Digest realm="a", nonce="b", qop="auth"').nonce; // 'b'
 * ```
 */
export declare function parseChallenge(headerValue: string): DigestChallenge;
/** Inputs for {@link computeDigestResponse}. */
export interface DigestParams {
    /** The account username. */
    username: string;
    /** The account password. */
    password: string;
    /** The SIP method being authenticated (e.g. `REGISTER`). */
    method: string;
    /** The digest URI (the Request-URI of the challenged request). */
    uri: string;
    /** The parsed server challenge. */
    challenge: DigestChallenge;
    /** Client nonce; a random one is generated when omitted. */
    cnonce?: string;
    /** Nonce count as 8 hex digits; defaults to `00000001`. */
    nc?: string;
}
/**
 * Computes the `Authorization` / `Proxy-Authorization` header value for a Digest challenge.
 *
 * Implements RFC 2617 (MD5, MD5-sess) and RFC 7616 (SHA-256, SHA-256-sess) with `qop=auth`,
 * falling back to the legacy RFC 2069 construction when the server offers no `qop`.
 *
 * @param params - Credentials, the request method/URI, and the parsed challenge.
 * @returns The full `Digest ...` header value to send back.
 * @throws {ProtocolError} If the challenge names an unsupported algorithm.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { computeDigestResponse, parseChallenge } from 'edgeport/sip';
 *
 * const header = await computeDigestResponse({
 * 	username: 'alice',
 * 	password: 'secret',
 * 	method: 'REGISTER',
 * 	uri: 'sip:example.com',
 * 	challenge: parseChallenge(wwwAuthenticate)
 * });
 * ```
 */
export declare function computeDigestResponse(params: DigestParams): Promise<string>;
//# sourceMappingURL=digest.d.ts.map