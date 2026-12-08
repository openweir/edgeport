/**
 * Parses an `openssh-key-v1` blob (the bytes inside the PEM armor) and returns a signing
 * private key.
 *
 * @param blob - The decoded key bytes.
 * @param passphrase - The passphrase, required iff the key is encrypted.
 * @returns The reconstructed private key.
 * @throws {AuthError} On an unsupported cipher/KDF, a missing/wrong passphrase, or a bad type.
 * @since 1.0.0
 */
export declare function parseOpenSshKey(blob: Uint8Array, passphrase?: string): Promise<CryptoKey>;
//# sourceMappingURL=openssh-key.d.ts.map