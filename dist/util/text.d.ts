/**
 * Encodes a string as UTF-8 bytes.
 *
 * The inverse of {@link toUtf8}. Use it instead of `new TextEncoder().encode(s)`.
 *
 * @param s - The string to encode.
 * @returns The UTF-8 bytes.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { fromUtf8 } from 'edgeport/util';
 *
 * fromUtf8('hi'); // Uint8Array [0x68, 0x69]
 * ```
 */
export declare function fromUtf8(s: string): Uint8Array;
/**
 * Decodes UTF-8 bytes into a string.
 *
 * The inverse of {@link fromUtf8}. Use it instead of `new TextDecoder().decode(bytes)`.
 *
 * @param bytes - The UTF-8 bytes to decode.
 * @returns The decoded string.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { toUtf8 } from 'edgeport/util';
 *
 * toUtf8(new Uint8Array([0x68, 0x69])); // 'hi'
 * ```
 */
export declare function toUtf8(bytes: Uint8Array): string;
/**
 * Serializes a value to JSON and encodes it as UTF-8 bytes.
 *
 * A one-call replacement for `new TextEncoder().encode(JSON.stringify(value))`, handy for the
 * byte-oriented `publish` / `send` / `writeFile` APIs. Pair with {@link decodeJson} to round-trip.
 *
 * @param value - The value to serialize.
 * @param space - Optional `JSON.stringify` indentation (number of spaces); omit for compact output.
 * @returns The UTF-8 bytes of the JSON text.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { encodeJson } from 'edgeport/util';
 *
 * encodeJson({ ok: true }); // Uint8Array of '{"ok":true}'
 * ```
 */
export declare function encodeJson(value: unknown, space?: number): Uint8Array;
/**
 * Parses JSON from UTF-8 bytes or a string.
 *
 * A one-call replacement for `JSON.parse(new TextDecoder().decode(bytes))` that also accepts a
 * string directly, and reports a bad payload as a uniform {@link ProtocolError} rather than a raw
 * `SyntaxError`.
 *
 * @typeParam T - The expected shape of the decoded value.
 * @param input - The JSON payload, as UTF-8 bytes or a string.
 * @returns The parsed value.
 * @throws {ProtocolError} If the payload is not valid JSON.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { decodeJson } from 'edgeport/util';
 *
 * decodeJson<{ ok: boolean }>(new TextEncoder().encode('{"ok":true}')); // { ok: true }
 * ```
 */
export declare function decodeJson<T = unknown>(input: Uint8Array | string): T;
//# sourceMappingURL=text.d.ts.map