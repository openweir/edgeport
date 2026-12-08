/** Our supported algorithms, in client preference order. */
export declare const CLIENT_ALGORITHMS: {
    readonly kex: readonly ["curve25519-sha256", "curve25519-sha256@libssh.org", "ecdh-sha2-nistp256"];
    readonly hostKey: readonly ["ssh-ed25519", "ecdsa-sha2-nistp256", "rsa-sha2-512", "rsa-sha2-256"];
    readonly cipher: readonly ["aes256-gcm@openssh.com", "aes128-gcm@openssh.com", "chacha20-poly1305@openssh.com", "aes256-ctr", "aes128-ctr"];
    readonly mac: readonly ["hmac-sha2-256", "hmac-sha2-512"];
    readonly compression: readonly ["none"];
};
/** Per-direction algorithm preference overrides for a connection. */
export interface AlgorithmPrefs {
    kex?: string[];
    hostKey?: string[];
    cipher?: string[];
    mac?: string[];
}
/** The algorithm name-lists parsed from a peer's KEXINIT. */
export interface KexInitLists {
    kex: string[];
    hostKey: string[];
    cipherC2S: string[];
    cipherS2C: string[];
    macC2S: string[];
    macS2C: string[];
    compC2S: string[];
    compS2C: string[];
}
/** The algorithms chosen by negotiation. */
export interface Negotiated {
    kex: string;
    hostKey: string;
    cipherC2S: string;
    cipherS2C: string;
    macC2S: string;
    macS2C: string;
    compC2S: string;
    compS2C: string;
}
/** Builds our SSH_MSG_KEXINIT payload using the given preferences. */
export declare function buildKexInit(prefs?: AlgorithmPrefs): Uint8Array;
/** Parses a peer SSH_MSG_KEXINIT payload into its name-lists. */
export declare function parseKexInit(payload: Uint8Array): KexInitLists;
/**
 * Negotiates the algorithm set from the server's KEXINIT and our preferences. Client
 * preference order wins (as a client should).
 *
 * @param server - The server's parsed KEXINIT lists.
 * @param prefs - Optional client preference overrides.
 * @returns The negotiated algorithms.
 * @throws {ProtocolError} If any required category has no common algorithm.
 * @since 1.0.0
 */
export declare function negotiate(server: KexInitLists, prefs?: AlgorithmPrefs): Negotiated;
//# sourceMappingURL=kexinit.d.ts.map