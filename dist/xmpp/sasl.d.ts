/**
 * Builds the SASL PLAIN response: `base64(authzid \0 authcid \0 password)`.
 *
 * @param authcid - The authentication identity (typically the JID localpart).
 * @param password - The account password.
 * @param authzid - The optional authorization identity (empty by default).
 * @returns The base64 payload for an `<auth mechanism='PLAIN'>` stanza.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { saslPlain } from 'edgeport/xmpp';
 *
 * saslPlain('juliet', 'r0m30'); // base64 of "\0juliet\0r0m30"
 * ```
 */
export declare function saslPlain(authcid: string, password: string, authzid?: string): string;
/** A SCRAM mechanism supported by this client. */
export type ScramMechanism = 'SCRAM-SHA-1' | 'SCRAM-SHA-256';
/**
 * A SCRAM client state machine, produced by {@link scramClient}.
 *
 * Drive it in three steps: send {@link ScramClient.clientFirst}, feed the server's first message
 * to {@link ScramClient.handleServerFirst} and send what it returns, then check the server's final
 * message with {@link ScramClient.verifyServerFinal}. The XMPP module base64-wraps each string.
 *
 * @since 1.0.4
 */
export interface ScramClient {
    /** The negotiated mechanism. */
    readonly mechanism: ScramMechanism;
    /** The client-first message (`n,,n=user,r=nonce`) sent in `<auth>`. */
    readonly clientFirst: string;
    /** The client-first-bare portion (`n=user,r=nonce`), used to build the auth message. */
    readonly clientFirstBare: string;
    /** The client nonce this exchange was seeded with. */
    readonly clientNonce: string;
    /**
     * Processes the server-first message and returns the client-final message (with proof).
     *
     * @param serverFirst - The decoded server-first message (`r=..,s=..,i=..`).
     * @returns The client-final message (`c=biws,r=..,p=..`).
     * @throws {ProtocolError} If the server nonce does not extend the client nonce, or the
     *   message is malformed.
     */
    handleServerFirst(serverFirst: string): Promise<string>;
    /**
     * Verifies the server-final message's signature (`v=..`).
     *
     * @param serverFinal - The decoded server-final message.
     * @throws {ProtocolError} If the server reported an error or its signature does not match.
     */
    verifyServerFinal(serverFinal: string): Promise<void>;
}
/**
 * Creates a {@link ScramClient} for a mechanism, username, and password.
 *
 * @param mechanism - `'SCRAM-SHA-1'` or `'SCRAM-SHA-256'`.
 * @param username - The authentication identity (SCRAM saslname-escaped internally).
 * @param password - The account password.
 * @param opts - Optional fixed client nonce (for reproducible tests); random otherwise.
 * @returns The client state machine.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { scramClient } from 'edgeport/xmpp';
 *
 * const c = scramClient('SCRAM-SHA-256', 'user', 'pencil');
 * const clientFinal = await c.handleServerFirst(serverFirst);
 * await c.verifyServerFinal(serverFinal);
 * ```
 */
export declare function scramClient(mechanism: ScramMechanism, username: string, password: string, opts?: {
    nonce?: string;
}): ScramClient;
/**
 * PBKDF2 as SCRAM's `Hi(str, salt, i)`: the salted-password derivation.
 *
 * Exposed for byte-exact known-answer tests against the RFC 5802 vectors.
 *
 * @param password - The UTF-8 password bytes.
 * @param salt - The salt bytes (already base64-decoded).
 * @param iterations - The iteration count.
 * @param hash - The underlying hash (`'SHA-1'` or `'SHA-256'`).
 * @returns The salted password (20 bytes for SHA-1, 32 for SHA-256).
 * @since 1.0.4
 */
export declare function hi(password: Uint8Array, salt: Uint8Array, iterations: number, hash: 'SHA-1' | 'SHA-256'): Promise<Uint8Array>;
//# sourceMappingURL=sasl.d.ts.map