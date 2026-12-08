/**
 * @fileoverview Hash, HMAC, and random-byte primitives, all from Workers WebCrypto.
 *
 * SSH assembles its key schedule and integrity checks from these. No primitive is
 * hand-rolled; each is a thin wrapper over `crypto.subtle` so the byte-exact behavior is
 * the runtime's, validated by the known-answer tests against RFC/NIST vectors.
 *
 * @author Gregory Mitchell
 * @since 1.0.0
 */
/** A SHA-2 variant name as understood by both SSH and WebCrypto. */
export type HashName = 'SHA-256' | 'SHA-384' | 'SHA-512';
/** Computes a SHA-2 digest of `data`. */
export declare function digest(hash: HashName, data: Uint8Array): Promise<Uint8Array>;
/** Computes `SHA-256(data)`. */
export declare const sha256: (data: Uint8Array) => Promise<Uint8Array<ArrayBufferLike>>;
/** Computes `SHA-384(data)`. */
export declare const sha384: (data: Uint8Array) => Promise<Uint8Array<ArrayBufferLike>>;
/** Computes `SHA-512(data)`. */
export declare const sha512: (data: Uint8Array) => Promise<Uint8Array<ArrayBufferLike>>;
/** Computes `HMAC(hash, key, data)`. */
export declare function hmac(hash: HashName, key: Uint8Array, data: Uint8Array): Promise<Uint8Array>;
/** Concatenates byte arrays into one. */
export declare function concatBytes(...parts: Uint8Array[]): Uint8Array;
/** Returns `n` cryptographically random bytes. */
export declare function randomBytes(n: number): Uint8Array;
/** Constant-time comparison of two byte arrays. */
export declare function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean;
//# sourceMappingURL=primitives.d.ts.map