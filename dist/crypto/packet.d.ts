import type { FramedReader } from '../core/framing.js';
/** Largest packet length we will accept, to bound allocations (RFC 4253 suggests 35000). */
export declare const MAX_PACKET_LENGTH: number;
/** Encrypts and decrypts whole SSH packets for one direction. */
export interface PacketCipher {
    /** Serializes one outgoing packet from its payload, including framing/MAC/tag. */
    seal(seq: number, payload: Uint8Array): Promise<Uint8Array>;
    /** Reads and decrypts one incoming packet, returning just the payload. */
    open(seq: number, reader: FramedReader): Promise<Uint8Array>;
}
/**
 * Builds the cleartext `padding_length || payload || padding` body with RFC 4253 padding.
 *
 * @param payload - The packet payload.
 * @param blockSize - Alignment block size (max(cipher block, 8)).
 * @param countLengthField - Whether the 4-byte length field counts toward the alignment
 *   (true for RFC 4253 / GCM, false for chacha20-poly1305@openssh).
 * @returns The padded body; its length is the packet's `packet_length` value.
 * @since 1.0.0
 */
export declare function buildPaddedBody(payload: Uint8Array, blockSize: number, countLengthField: boolean): Uint8Array;
/** Extracts the payload from a decrypted `padding_length || payload || padding` body. */
export declare function unwrapBody(body: Uint8Array): Uint8Array;
/** Reads a big-endian uint32 from the first four bytes. */
export declare function readUint32BE(b: Uint8Array): number;
/** Writes `n` as a 4-byte big-endian array. */
export declare function uint32BE(n: number): Uint8Array;
/** Plaintext packet framing used before keys are exchanged (8-byte alignment, no MAC). */
export declare class NoneCipher implements PacketCipher {
    seal(_seq: number, payload: Uint8Array): Promise<Uint8Array>;
    open(_seq: number, reader: FramedReader): Promise<Uint8Array>;
}
//# sourceMappingURL=packet.d.ts.map