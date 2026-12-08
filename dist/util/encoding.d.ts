/**
 * Encodes bytes as a lowercase hex string.
 *
 * @param bytes - The bytes to encode.
 * @returns The hex string (two characters per byte, no separators).
 * @since 1.0.3
 * @example
 * ```typescript
 * import { toHex } from 'edgeport/util';
 *
 * toHex(new Uint8Array([0xde, 0xad, 0xbe, 0xef])); // 'deadbeef'
 * ```
 */
export declare function toHex(bytes: Uint8Array): string;
/**
 * Decodes a hex string into bytes.
 *
 * Whitespace is ignored; the remaining input must be an even number of hex digits.
 *
 * @param hex - The hex string to decode.
 * @returns The decoded bytes.
 * @throws {ProtocolError} If the input has an odd length or a non-hex character.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { fromHex } from 'edgeport/util';
 *
 * fromHex('de ad be ef'); // Uint8Array [0xde, 0xad, 0xbe, 0xef]
 * ```
 */
export declare function fromHex(hex: string): Uint8Array;
/** Options for {@link toBase64}. */
export interface Base64Options {
    /** Emit URL-safe base64 (`-`/`_` instead of `+`/`/`). Defaults to false. */
    urlSafe?: boolean;
    /** Include `=` padding. Defaults to true for standard, false for URL-safe. */
    pad?: boolean;
}
/**
 * Encodes bytes as base64, standard or URL-safe.
 *
 * @param bytes - The bytes to encode.
 * @param opts - `urlSafe` swaps the alphabet to `-`/`_`; `pad` controls `=` padding (defaults
 *   to padded for standard base64 and unpadded for URL-safe, the usual conventions).
 * @returns The base64 string.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { toBase64 } from 'edgeport/util';
 *
 * toBase64(new TextEncoder().encode('hi>?')); // 'aGk+Pw=='
 * toBase64(new TextEncoder().encode('hi>?'), { urlSafe: true }); // 'aGk-Pw'
 * ```
 */
export declare function toBase64(bytes: Uint8Array, opts?: Base64Options): string;
/**
 * Decodes a base64 string into bytes.
 *
 * Tolerant of input variation: a leading `data:...;base64,` prefix is stripped, both the
 * standard and URL-safe alphabets are accepted, and missing `=` padding is restored before
 * decoding.
 *
 * @param input - The base64 (or base64url, or data-URI) string.
 * @returns The decoded bytes.
 * @throws {ProtocolError} If the input is not valid base64.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { fromBase64 } from 'edgeport/util';
 *
 * new TextDecoder().decode(fromBase64('aGk-Pw')); // 'hi>?'
 * ```
 */
export declare function fromBase64(input: string): Uint8Array;
//# sourceMappingURL=encoding.d.ts.map