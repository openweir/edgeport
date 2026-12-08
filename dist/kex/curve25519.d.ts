/** An ephemeral X25519 keypair: the private {@link CryptoKey} and the 32-byte public key. */
export interface X25519KeyPair {
    privateKey: CryptoKey;
    publicKey: Uint8Array;
}
/** Generates an ephemeral X25519 keypair. */
export declare function generateKeyPair(): Promise<X25519KeyPair>;
/**
 * Derives the 32-byte X25519 shared secret from our private key and the peer's raw public
 * key. Rejects (per RFC 8731) if the result is all zero, which signals a small-order
 * point attack.
 *
 * @param privateKey - Our ephemeral private key.
 * @param peerPublicKey - The peer's 32-byte raw public key.
 * @returns The 32-byte shared secret K.
 * @throws {ProtocolError} If the derived secret is all zero.
 * @since 1.0.0
 */
export declare function deriveShared(privateKey: CryptoKey, peerPublicKey: Uint8Array): Promise<Uint8Array>;
//# sourceMappingURL=curve25519.d.ts.map