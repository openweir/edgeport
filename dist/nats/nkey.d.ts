/**
 * Encodes bytes as RFC 4648 base32 without padding.
 *
 * NATS uses unpadded uppercase base32 for every nkey string; this is the inverse of
 * {@link fromBase32}.
 *
 * @param bytes - The bytes to encode.
 * @returns The base32 string (uppercase, no `=` padding).
 * @since 1.0.0
 * @example
 * ```typescript
 * import { toBase32 } from 'edgeport/nats';
 * const s = toBase32(new Uint8Array([0, 1, 2]));
 * ```
 */
export declare function toBase32(bytes: Uint8Array): string;
/**
 * Decodes an RFC 4648 base32 string (padding tolerated) to bytes.
 *
 * Used to decode an nkey seed or public string back to its prefix + payload + checksum bytes.
 *
 * @param s - The base32 string.
 * @returns The decoded bytes.
 * @throws {AuthError} If the input contains a non-base32 character.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { fromBase32, toBase32 } from 'edgeport/nats';
 * const bytes = fromBase32(toBase32(new Uint8Array([9])));
 * ```
 */
export declare function fromBase32(s: string): Uint8Array;
/**
 * Computes the CRC-16/XMODEM checksum NATS appends to every nkey.
 *
 * The polynomial is `0x1021` with a zero initial value; the result is stored little-endian as
 * the last two bytes of a decoded nkey.
 *
 * @param data - The bytes to checksum (prefix + payload, excluding the checksum itself).
 * @returns The 16-bit checksum.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { crc16 } from 'edgeport/nats';
 * const sum = crc16(new Uint8Array([1, 2, 3]));
 * ```
 */
export declare function crc16(data: Uint8Array): number;
/** A decoded nkey seed: the raw 32-byte ed25519 seed plus the recovered role prefix byte. */
export interface DecodedSeed {
    /** The 32-byte ed25519 seed scalar. */
    seed: Uint8Array;
    /** The role prefix byte (e.g. user keys use `20 << 3`). */
    roleByte: number;
}
/**
 * Decodes a NATS seed string (the `S...` form) into its ed25519 seed and role.
 *
 * The first two decoded bytes pack the seed marker and the role prefix; the next 32 bytes are
 * the ed25519 seed. The CRC-16 is verified before anything is returned.
 *
 * @param seed - The base32 seed string, e.g. `SUAB...`.
 * @returns The 32-byte seed and the recovered role byte.
 * @throws {AuthError} If the string is malformed, fails its checksum, or is not a seed.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { decodeSeed } from 'edgeport/nats';
 * const { seed, roleByte } = decodeSeed('SUAEL6GG2L2HIF7DUGZJGMRUFKXELGGYFMHF76UO2AYBG3K4YLWR3FKC2Q');
 * ```
 */
export declare function decodeSeed(seed: string): DecodedSeed;
/** The public nkey string and a base64url signature produced from a seed. */
export interface SignedNonce {
    /** The public nkey string (e.g. a user key starts with `U`). */
    nkey: string;
    /** The detached ed25519 signature over the nonce, base64url with no padding. */
    sig: string;
}
/**
 * Signs a NATS server nonce with the ed25519 key carried by a seed string.
 *
 * Decodes the seed, derives the public nkey string for its role, and produces a detached
 * ed25519 signature over the raw nonce bytes encoded as base64url without padding. This is the
 * exact pair the NATS `CONNECT` message expects in its `nkey` and `sig` fields.
 *
 * @param seed - The base32 seed string, e.g. `SUAB...`.
 * @param nonce - The raw nonce bytes from the server `INFO` message.
 * @returns The public nkey string and the base64url signature.
 * @throws {AuthError} If the seed is malformed or cannot be imported.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { signNonce } from 'edgeport/nats';
 * const nonce = new TextEncoder().encode('server-nonce');
 * const { nkey, sig } = await signNonce('SUAEL6GG2L2HIF7DUGZJGMRUFKXELGGYFMHF76UO2AYBG3K4YLWR3FKC2Q', nonce);
 * ```
 */
export declare function signNonce(seed: string, nonce: Uint8Array): Promise<SignedNonce>;
/**
 * Parses a NATS credentials (`.creds`) file into its user JWT and nkey seed.
 *
 * The `.creds` format produced by `nsc`/`nats` bundles a `-----BEGIN NATS USER JWT-----`
 * block and a `-----BEGIN USER NKEY SEED-----` block; JWT auth presents the JWT and proves
 * possession by signing the server nonce with the seed.
 *
 * @param creds - The full contents of a `.creds` file.
 * @returns The extracted `jwt` and `seed` strings.
 * @throws {AuthError} If either block is missing.
 * @since 1.0.0
 * @example
 * ```typescript
 * const { jwt, seed } = parseCreds(await readCreds());
 * ```
 */
export declare function parseCreds(creds: string): {
    jwt: string;
    seed: string;
};
//# sourceMappingURL=nkey.d.ts.map