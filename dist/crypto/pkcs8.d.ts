/**
 * Decrypts a PBES2 `EncryptedPrivateKeyInfo` DER into unencrypted PKCS#8 DER.
 *
 * @param der - The encrypted PKCS#8 DER.
 * @param passphrase - The passphrase.
 * @returns The decrypted PKCS#8 DER.
 * @throws {AuthError} On an unsupported scheme or a wrong passphrase.
 * @since 1.0.0
 */
export declare function decryptPkcs8(der: Uint8Array, passphrase: string): Promise<Uint8Array>;
//# sourceMappingURL=pkcs8.d.ts.map