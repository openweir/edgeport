/**
 * Verifies a server host-key signature over the exchange hash H.
 *
 * @param algorithm - The negotiated host-key algorithm name.
 * @param hostKeyBlob - The server host key blob (K_S).
 * @param signatureBlob - The signature blob from KEX_ECDH_REPLY.
 * @param data - The signed data (the exchange hash H).
 * @returns Whether the signature is valid.
 * @throws {ProtocolError} If the blob types are malformed or unsupported.
 * @since 1.0.0
 */
export declare function verifyHostSignature(algorithm: string, hostKeyBlob: Uint8Array, signatureBlob: Uint8Array, data: Uint8Array): Promise<boolean>;
/** A loaded user key able to produce its public blob and sign auth requests. */
export interface UserKey {
    /** The publickey auth algorithm name (e.g. `ssh-ed25519`, `rsa-sha2-512`). */
    readonly algorithm: string;
    /** The SSH public-key blob advertised to the server. */
    readonly publicBlob: Uint8Array;
    /** Signs `data`, returning the full SSH signature blob. */
    sign(data: Uint8Array): Promise<Uint8Array>;
}
/**
 * Loads a user private key for publickey authentication.
 *
 * Accepts an extractable private {@link CryptoKey} or a PEM in any of these forms:
 * unencrypted PKCS#8 (`BEGIN PRIVATE KEY`), encrypted PKCS#8 (`BEGIN ENCRYPTED PRIVATE
 * KEY`, PBES2), or the OpenSSH format (`BEGIN OPENSSH PRIVATE KEY`), encrypted or not.
 * Encrypted keys require `passphrase`.
 *
 * @param input - A `{ pem, passphrase? }` object or an extractable private {@link CryptoKey}.
 * @returns A {@link UserKey} that can sign auth requests.
 * @throws {AuthError} If the key cannot be parsed or the passphrase is wrong/missing.
 * @since 1.0.0
 */
export declare function loadUserKey(input: {
    pem: string;
    passphrase?: string;
} | CryptoKey): Promise<UserKey>;
//# sourceMappingURL=keys.d.ts.map