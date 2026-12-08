import { type PacketCipher } from './packet.js';
/** Key/IV/MAC byte lengths a negotiated algorithm pair needs from the key schedule. */
export interface CipherSizes {
    keyLen: number;
    ivLen: number;
    macKeyLen: number;
}
/** Returns the key schedule sizes for a negotiated cipher + MAC algorithm pair. */
export declare function cipherSizes(cipher: string, mac: string): CipherSizes;
/** Per-direction key material produced by the key schedule. */
export interface DirectionKeys {
    iv: Uint8Array;
    key: Uint8Array;
    macKey: Uint8Array;
}
/**
 * Builds a {@link PacketCipher} for one direction from the negotiated algorithm names and
 * the derived key material.
 *
 * @param cipher - The negotiated encryption algorithm name.
 * @param mac - The negotiated MAC algorithm name (ignored for AEAD ciphers).
 * @param keys - The per-direction key/IV/MAC material from the key schedule.
 * @returns A cipher that seals and opens packets for that direction.
 * @since 1.0.0
 */
export declare function createPacketCipher(cipher: string, mac: string, keys: DirectionKeys): Promise<PacketCipher>;
//# sourceMappingURL=cipher.d.ts.map