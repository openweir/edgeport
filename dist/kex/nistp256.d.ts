/** An ephemeral P-256 keypair: the private key and the uncompressed public point. */
export interface P256KeyPair {
    privateKey: CryptoKey;
    publicKey: Uint8Array;
}
/** Generates an ephemeral P-256 keypair. */
export declare function generateKeyPair(): Promise<P256KeyPair>;
/**
 * Derives the 32-byte shared secret (the x-coordinate) from our private key and the
 * server's uncompressed public point.
 *
 * @param privateKey - Our ephemeral private key.
 * @param peerPublicKey - The server's uncompressed public point (65 bytes).
 * @returns The 32-byte shared secret K.
 * @throws {ProtocolError} If the peer point cannot be imported.
 * @since 1.0.0
 */
export declare function deriveShared(privateKey: CryptoKey, peerPublicKey: Uint8Array): Promise<Uint8Array>;
//# sourceMappingURL=nistp256.d.ts.map