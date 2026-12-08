/**
 * @fileoverview The ECDH exchange hash H (RFC 5656 section 4 / RFC 8731) and the RFC 4253
 * section 7.2 key derivation. Two of the three crypto-assembly risk points live here.
 *
 * For curve25519 and nistp256 the hashed field list uses `string Q_C, string Q_S` (the
 * raw ephemeral public keys) - NOT the classic finite-field DH `mpint e, mpint f` - while
 * K stays an `mpint`. Getting that ordering or any encoding wrong corrupts H and every
 * derived key, which is why a recorded/real handshake is the decisive check.
 *
 * @author Gregory Mitchell
 * @since 1.0.0
 */
import type { DirectionKeys } from '../crypto/cipher.js';
import { type HashName } from '../crypto/primitives.js';
/** The ordered inputs to the ECDH exchange hash. */
export interface ExchangeHashInputs {
    /** Client identification string (no CRLF). */
    vClient: Uint8Array;
    /** Server identification string (no CRLF). */
    vServer: Uint8Array;
    /** Client SSH_MSG_KEXINIT payload. */
    iClient: Uint8Array;
    /** Server SSH_MSG_KEXINIT payload. */
    iServer: Uint8Array;
    /** Server host key blob (K_S). */
    hostKey: Uint8Array;
    /** Client ephemeral public key (Q_C). */
    qClient: Uint8Array;
    /** Server ephemeral public key (Q_S). */
    qServer: Uint8Array;
    /** Shared secret K as an unsigned big-endian magnitude. */
    sharedSecret: Uint8Array;
}
/**
 * Computes the ECDH exchange hash H.
 *
 * @param hash - The kex hash (SHA-256 for curve25519/nistp256).
 * @param x - The ordered hash inputs.
 * @returns H.
 * @since 1.0.0
 */
export declare function computeExchangeHash(hash: HashName, x: ExchangeHashInputs): Promise<Uint8Array>;
/** The byte lengths each direction needs from the key schedule. */
export interface KeyScheduleSizes {
    ivLen: number;
    keyLen: number;
    macKeyLen: number;
}
/** Both directions' key material. */
export interface SessionKeys {
    c2s: DirectionKeys;
    s2c: DirectionKeys;
}
/**
 * Derives both directions' IV/key/MAC material from K, H, and the session id.
 *
 * @param hash - The kex hash.
 * @param sharedSecret - K as an unsigned big-endian magnitude.
 * @param h - The exchange hash for this kex.
 * @param sessionId - The session identifier (H of the first kex).
 * @param sizes - The byte lengths the negotiated ciphers/MACs need (same both ways).
 * @returns The client-to-server and server-to-client key material.
 * @since 1.0.0
 */
export declare function deriveSessionKeys(hash: HashName, sharedSecret: Uint8Array, h: Uint8Array, sessionId: Uint8Array, sizes: KeyScheduleSizes): Promise<SessionKeys>;
//# sourceMappingURL=exchange-hash.d.ts.map