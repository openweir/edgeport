/**
 * Encodes an unsigned big-endian magnitude as an SSH `mpint` body (without the length
 * prefix), applying the RFC 4251 rules: strip leading zero bytes to the minimal form,
 * then prepend a single `0x00` if the high bit of the first byte is set (so the value
 * stays positive). Zero encodes as an empty array.
 *
 * @param magnitude - Big-endian unsigned magnitude bytes.
 * @returns The minimal, sign-corrected mpint body.
 * @since 1.0.0
 */
export declare function toMpintBody(magnitude: Uint8Array): Uint8Array;
/** Builds an SSH packet payload from RFC 4251 primitive types. */
export declare class SshWriter {
    #private;
    /** Writes a single byte. */
    byte(n: number): this;
    /** Writes a boolean as `0x01` (true) or `0x00` (false). */
    boolean(b: boolean): this;
    /** Writes a big-endian uint32. */
    uint32(n: number): this;
    /** Writes a big-endian uint64. */
    uint64(n: bigint): this;
    /** Writes raw bytes with no length prefix. */
    raw(bytes: Uint8Array): this;
    /** Writes an SSH `string`: a uint32 length prefix followed by the bytes. */
    string(value: Uint8Array | string): this;
    /** Writes an SSH `mpint` from an unsigned big-endian magnitude. */
    mpint(magnitude: Uint8Array): this;
    /** Writes an SSH `name-list` (a `string` of comma-joined names). */
    nameList(names: string[]): this;
    /** Returns the assembled bytes. */
    bytes(): Uint8Array;
}
/** Parses an SSH packet payload built from RFC 4251 primitive types. */
export declare class SshReader {
    #private;
    constructor(buf: Uint8Array);
    /** Bytes not yet consumed. */
    get remaining(): number;
    /** Reads a single byte. */
    byte(): number;
    /** Reads a boolean (any non-zero byte is true). */
    boolean(): boolean;
    /** Reads a big-endian uint32. */
    uint32(): number;
    /** Reads a big-endian uint64. */
    uint64(): bigint;
    /** Reads `n` raw bytes. */
    raw(n: number): Uint8Array;
    /** Reads an SSH `string` and returns its bytes. */
    string(): Uint8Array;
    /** Reads an SSH `string` and decodes it as UTF-8. */
    stringUtf8(): string;
    /** Reads an SSH `mpint` body and returns it verbatim (sign byte included if present). */
    mpint(): Uint8Array;
    /** Reads an SSH `mpint` as a non-negative bigint. */
    mpintBigInt(): bigint;
    /** Reads an SSH `name-list` into an array (empty list -> `[]`). */
    nameList(): string[];
}
//# sourceMappingURL=wire.d.ts.map