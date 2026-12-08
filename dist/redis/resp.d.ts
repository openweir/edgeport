/**
 * @fileoverview The RESP wire codec (Redis Serialization Protocol), versions 2 and 3.
 *
 * A client always sends a command the same way - an array of bulk strings, `*<n>\r\n` followed by
 * `$<len>\r\n<bytes>\r\n` per argument - which is what {@link encodeCommand} builds. A reply is
 * self-describing: the first byte names the type and the rest of the frame follows from it, so
 * decoding is a recursive descent over the buffered reader ({@link readReply}) rather than a pass
 * over a pre-sized buffer - RESP carries no total length. {@link RespValue} is the faithful tagged
 * union of every RESP2 and RESP3 type; {@link makeReply} wraps one in the {@link RedisReply}
 * accessors most callers want.
 *
 * Two wire quirks the codec keeps straight. A **bulk** payload (`$`, `=`, `!`) is length-prefixed
 * and binary-safe, so it must be read by byte count and can legally contain CR or LF - reading it
 * as a line corrupts it. An **attribute** (`|`) is not a reply at all but metadata for the value
 * that follows it, so it is decoded and hung off that value's {@link RespValue.attributes} instead
 * of being returned on its own.
 *
 * @author Gregory Mitchell
 * @since 1.0.6
 */
import { type FramedReader } from '../core/index.js';
/** An argument accepted in a command: text, a number, or raw bytes. */
export type RedisArg = string | number | Uint8Array;
/** Auxiliary key-value metadata carried by a RESP3 attribute (`|`). */
export type RespAttributes = [RespValue, RespValue][];
/**
 * The attribute slot every {@link RespValue} carries.
 *
 * @since 1.0.6
 */
export interface RespAttributed {
    /**
     * Auxiliary metadata the server attached to this value with a RESP3 attribute (`|`).
     *
     * Attributes are not part of the reply proper - they annotate the value that follows them -
     * so they are preserved here and otherwise ignored.
     */
    attributes?: RespAttributes;
}
/**
 * One decoded RESP value as a tag-on-`kind` discriminated union.
 *
 * Covers every RESP2 and RESP3 type; branch on `kind` to read the type-specific `value`. The
 * RESP2 null forms (`$-1`, `*-1`) and the RESP3 null (`_`) all decode to `{ kind: 'null' }`, so
 * callers never have to tell them apart. The optional `attributes` slot is spread onto every
 * member.
 *
 * @since 1.0.6
 */
export type RespValue = RespAttributed & ({
    kind: 'string';
    /** A RESP2 simple string (`+`), which never contains CR or LF. */
    value: string;
} | {
    kind: 'error';
    /** The error message, from either a simple error (`-`) or a bulk error (`!`). */
    value: string;
} | {
    kind: 'number';
    /** A signed 64-bit integer (`:`); values past 2^53 lose precision as a JS number. */
    value: number;
} | {
    kind: 'bulk';
    /** The raw bytes of a bulk string (`$`), which may hold any binary data. */
    value: Uint8Array;
} | {
    kind: 'verbatim';
    /** The raw bytes of a verbatim string (`=`), with the encoding prefix stripped. */
    value: Uint8Array;
    /** The 3-byte encoding hint the server sent, e.g. `'txt'`. */
    format: string;
} | {
    kind: 'null';
} | {
    kind: 'boolean';
    /** A RESP3 boolean (`#`). */
    value: boolean;
} | {
    kind: 'double';
    /** A RESP3 double (`,`); `inf`, `-inf`, and `nan` decode to their JS counterparts. */
    value: number;
} | {
    kind: 'bignum';
    /** A RESP3 big number (`(`), outside the range of a signed 64-bit integer. */
    value: bigint;
} | {
    kind: 'array';
    /** The array's elements (`*`), which may be of mixed kinds and nested. */
    value: RespValue[];
} | {
    kind: 'set';
    /** The set's members (`~`): unordered and unique. */
    value: RespValue[];
} | {
    kind: 'map';
    /** The map's entries (`%`) as key-value tuples; keys need not be strings. */
    value: [RespValue, RespValue][];
} | {
    kind: 'push';
    /** The push's elements (`>`), the first of which names the kind of push. */
    value: RespValue[];
});
/**
 * A RESP value projected onto plain JavaScript.
 *
 * Bulk and verbatim strings are UTF-8 decoded, maps become objects (keys stringified), sets and
 * pushes become arrays. Use {@link RedisReply.bytes} when a value is binary rather than text.
 *
 * @since 1.0.6
 */
export type RedisNative = string | number | boolean | bigint | null | RedisNative[] | {
    [key: string]: RedisNative;
};
/**
 * A single reply with accessors for the shapes callers actually want.
 *
 * `raw` is always the faithful {@link RespValue}; the accessors sit on top of it. Every accessor
 * except {@link RedisReply.error} and {@link RedisReply.raw} throws when the reply is an error, so
 * a failed command in a {@link RedisSession.pipeline} batch can never be read as data by accident.
 *
 * @since 1.0.6
 */
export interface RedisReply {
    /** The decoded RESP value, exactly as the server sent it. */
    readonly raw: RespValue;
    /** The error message when the server replied with an error (`-` or `!`), otherwise undefined. */
    readonly error?: string;
    /** Whether the reply is a null (RESP3 `_`, or the RESP2 `$-1` / `*-1` forms). */
    readonly isNull: boolean;
    /** The reply projected onto plain JavaScript. */
    readonly value: RedisNative;
    /**
     * Decodes the reply as text: simple and bulk strings verbatim, numbers stringified, null as
     * the empty string (check {@link RedisReply.isNull} to tell them apart).
     *
     * @returns The reply as a string.
     * @throws {ProtocolError} If the reply is an error or an aggregate.
     */
    text(): string;
    /**
     * Returns the reply's raw bytes, for values that are binary rather than text.
     *
     * @returns The bytes; empty for a null reply.
     * @throws {ProtocolError} If the reply is an error or an aggregate.
     */
    bytes(): Uint8Array;
    /**
     * Returns the reply as a number (integer, double, or a numeric string).
     *
     * @returns The numeric value.
     * @throws {ProtocolError} If the reply is an error, null, or not numeric.
     */
    number(): number;
    /**
     * Returns the reply as a boolean: a RESP3 boolean directly, a non-zero integer, `OK`, or a
     * non-null bulk string as true; null and zero as false.
     *
     * @returns The boolean value.
     * @throws {ProtocolError} If the reply is an error.
     */
    boolean(): boolean;
    /**
     * Decodes the reply as UTF-8 then parses it as JSON.
     *
     * @typeParam T - The expected shape of the decoded value.
     * @returns The parsed value.
     * @throws {ProtocolError} If the reply is an error or is not valid JSON.
     */
    json<T = unknown>(): T;
    /**
     * Wraps each element of an aggregate reply (array, set, push, or a map flattened to
     * key-value pairs) as its own {@link RedisReply}.
     *
     * @returns The element replies.
     * @throws {ProtocolError} If the reply is an error or not an aggregate.
     */
    items(): RedisReply[];
    /**
     * Decodes an aggregate reply as a list of strings.
     *
     * @returns The elements as text; a null element becomes the empty string.
     * @throws {ProtocolError} If the reply is an error or not an aggregate.
     */
    strings(): string[];
    /**
     * Decodes a field-value reply as an object, accepting either a RESP3 map or the flat
     * even-length array RESP2 uses for the same data.
     *
     * @returns The fields as a string-to-string object.
     * @throws {ProtocolError} If the reply is an error, not an aggregate, or has an odd length.
     */
    map(): Record<string, string>;
}
/**
 * Encodes a command as a RESP array of bulk strings.
 *
 * Strings are UTF-8 encoded and numbers stringified, so `encodeCommand(['SET', 'k', 1])` and
 * `encodeCommand(['SET', 'k', '1'])` are the same bytes. Byte arguments pass through untouched,
 * which is what keeps values binary-safe.
 *
 * @param args - The command name followed by its arguments.
 * @returns The encoded command frame.
 * @throws {ProtocolError} If `args` is empty.
 * @since 1.0.6
 * @example
 * ```typescript
 * import { encodeCommand } from 'edgeport/redis';
 *
 * encodeCommand(['LLEN', 'mylist']); // *2\r\n$4\r\nLLEN\r\n$6\r\nmylist\r\n
 * ```
 */
export declare function encodeCommand(args: readonly RedisArg[]): Uint8Array;
/**
 * Encodes several commands into one frame for pipelining.
 *
 * @param commands - The commands to encode, in order.
 * @returns The concatenated command frames.
 * @throws {ProtocolError} If `commands` is empty or any command is.
 * @since 1.0.6
 */
export declare function encodeCommands(commands: readonly (readonly RedisArg[])[]): Uint8Array;
/**
 * Reads and decodes exactly one RESP value from a buffered reader.
 *
 * Consumes a whole frame including any nested aggregates, so consecutive calls walk a pipelined
 * stream of replies. A RESP3 attribute (`|`) is folded into the value it describes rather than
 * returned on its own, so this never resolves to an attribute.
 *
 * @param reader - The buffered reader to consume.
 * @param timeoutMs - Optional per-read deadline.
 * @returns The decoded value.
 * @throws {ProtocolError} If the frame is malformed or nests past the depth limit.
 * @throws {ConnectionError} If the stream ends mid-frame.
 * @throws {TimeoutError} If `timeoutMs` elapses.
 * @since 1.0.6
 */
export declare function readReply(reader: FramedReader, timeoutMs?: number): Promise<RespValue>;
/**
 * Projects a {@link RespValue} onto plain JavaScript.
 *
 * Bulk and verbatim strings are UTF-8 decoded, arrays / sets / pushes become arrays, and maps
 * become objects keyed by the stringified key. Errors project to their message; check
 * `kind === 'error'` (or use {@link RedisReply.error}) when that matters.
 *
 * @param value - The value to project.
 * @returns The plain-JavaScript view.
 * @since 1.0.6
 */
export declare function respToNative(value: RespValue): RedisNative;
/**
 * Wraps a decoded {@link RespValue} in the {@link RedisReply} accessors.
 *
 * @param raw - The value to wrap.
 * @returns The reply wrapper.
 * @since 1.0.6
 */
export declare function makeReply(raw: RespValue): RedisReply;
//# sourceMappingURL=resp.d.ts.map