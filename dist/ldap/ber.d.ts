/**
 * @fileoverview A minimal BER/DER reader and writer scoped to the LDAP wire format.
 *
 * LDAP (RFC 4511) encodes every message as a BER-encoded `LDAPMessage`, a tree of
 * tag-length-value triples. This module implements just enough of BER to build and parse
 * those messages: definite-length encoding (short and long form), the universal tags LDAP
 * uses (INTEGER, ENUMERATED, OCTET STRING, BOOLEAN, SEQUENCE, SET), and the APPLICATION and
 * context-specific class tags the protocol layers on top. It is not a general ASN.1 codec;
 * indefinite lengths and the bulk of the universal type space are intentionally absent.
 *
 * The {@link BerWriter} composes children bottom-up into byte buffers, and {@link BerReader}
 * walks a buffer with a cursor, handing out sub-cursors for constructed values. Together they
 * give the LDAP and filter codecs a small, testable foundation.
 *
 * @author Gregory Mitchell
 * @since 1.0.0
 */
/** Universal BER tag for INTEGER. */
export declare const TAG_INTEGER = 2;
/** Universal BER tag for OCTET STRING. */
export declare const TAG_OCTET_STRING = 4;
/** Universal BER tag for BOOLEAN. */
export declare const TAG_BOOLEAN = 1;
/** Universal BER tag for ENUMERATED. */
export declare const TAG_ENUMERATED = 10;
/** Universal BER tag for a constructed SEQUENCE. */
export declare const TAG_SEQUENCE = 48;
/** Universal BER tag for a constructed SET. */
export declare const TAG_SET = 49;
/**
 * Builds an APPLICATION-class tag byte.
 *
 * @param n - The application tag number (0..30).
 * @param constructed - Whether the value is constructed (a SEQUENCE-like body) or primitive.
 * @returns The single tag byte (class bits `01`, constructed bit set when requested).
 * @since 1.0.0
 * @example
 * ```typescript
 * applicationTag(0, true); // 0x60: BindRequest [APPLICATION 0]
 * ```
 */
export declare function applicationTag(n: number, constructed: boolean): number;
/**
 * Builds a context-specific tag byte.
 *
 * @param n - The context tag number (0..30).
 * @param constructed - Whether the value is constructed or primitive.
 * @returns The single tag byte (class bits `10`, constructed bit set when requested).
 * @since 1.0.0
 * @example
 * ```typescript
 * contextTag(0, false); // 0x80: simple-auth credential in a BindRequest
 * contextTag(0, true); // 0xA0: the `and` filter
 * ```
 */
export declare function contextTag(n: number, constructed: boolean): number;
/**
 * Composes BER elements as byte buffers, building constructed values from their children.
 *
 * Every method returns a freshly allocated `Uint8Array` containing a complete TLV element, so
 * callers nest them by passing the outputs as children to {@link BerWriter.sequence},
 * {@link BerWriter.set}, or {@link BerWriter.tagged}.
 *
 * @since 1.0.0
 * @example
 * ```typescript
 * const w = new BerWriter();
 * const msg = w.sequence([w.integer(1), w.tagged(applicationTag(0, true), w.integer(3))]);
 * ```
 */
export declare class BerWriter {
    /**
     * Encodes a raw TLV with an explicit tag byte and pre-built content.
     *
     * @param tag - The single tag byte (use {@link applicationTag}/{@link contextTag} helpers).
     * @param content - The already-encoded value bytes.
     * @returns The complete element: tag, length, then content.
     * @since 1.0.0
     * @example
     * ```typescript
     * new BerWriter().tagged(contextTag(7, false), new TextEncoder().encode('mail'));
     * ```
     */
    tagged(tag: number, content: Uint8Array): Uint8Array;
    /**
     * Encodes a universal INTEGER.
     *
     * @param value - A safe-integer value.
     * @returns The encoded INTEGER element.
     * @since 1.0.0
     * @example
     * ```typescript
     * new BerWriter().integer(3); // version 3
     * ```
     */
    integer(value: number): Uint8Array;
    /**
     * Encodes a universal ENUMERATED (same content rules as INTEGER, different tag).
     *
     * @param value - The enumerated value.
     * @returns The encoded ENUMERATED element.
     * @since 1.0.0
     * @example
     * ```typescript
     * new BerWriter().enumerated(2); // search scope: subtree
     * ```
     */
    enumerated(value: number): Uint8Array;
    /**
     * Encodes a universal OCTET STRING.
     *
     * @param value - The bytes, or a string encoded as UTF-8.
     * @returns The encoded OCTET STRING element.
     * @since 1.0.0
     * @example
     * ```typescript
     * new BerWriter().octetString('cn=admin');
     * ```
     */
    octetString(value: Uint8Array | string): Uint8Array;
    /**
     * Encodes a universal BOOLEAN.
     *
     * @param value - The boolean value.
     * @returns The encoded BOOLEAN element (`0xff` for true, `0x00` for false).
     * @since 1.0.0
     * @example
     * ```typescript
     * new BerWriter().boolean(false); // typesOnly
     * ```
     */
    boolean(value: boolean): Uint8Array;
    /**
     * Encodes a constructed SEQUENCE from its children.
     *
     * @param children - The already-encoded child elements, in order.
     * @returns The encoded SEQUENCE element (tag `0x30`).
     * @since 1.0.0
     * @example
     * ```typescript
     * const w = new BerWriter();
     * w.sequence([w.octetString('a'), w.octetString('b')]);
     * ```
     */
    sequence(children: Uint8Array[]): Uint8Array;
    /**
     * Encodes a constructed SET from its children.
     *
     * @param children - The already-encoded child elements.
     * @returns The encoded SET element (tag `0x31`).
     * @since 1.0.0
     * @example
     * ```typescript
     * const w = new BerWriter();
     * w.set([w.octetString('top'), w.octetString('person')]);
     * ```
     */
    set(children: Uint8Array[]): Uint8Array;
}
/** A single parsed BER element: its tag byte, value bytes, and a reader over the value. */
export interface BerElement {
    /** The element's tag byte. */
    tag: number;
    /** The element's raw value bytes (the V of the TLV). */
    content: Uint8Array;
    /** A reader positioned at the start of {@link BerElement.content}. */
    reader: BerReader;
    /** The full element including tag and length bytes. */
    raw: Uint8Array;
}
/**
 * Walks a BER buffer with a cursor, decoding one element at a time.
 *
 * A reader covers a byte range and advances as elements are read. Constructed values hand back
 * a child reader scoped to their content via {@link BerReader.readElement} or
 * {@link BerReader.sequence}, so nested structures are parsed recursively without copying the
 * whole tree up front.
 *
 * @since 1.0.0
 * @example
 * ```typescript
 * const r = new BerReader(messageBytes);
 * const seq = r.sequence();
 * const messageId = seq.integer();
 * ```
 */
export declare class BerReader {
    #private;
    /**
     * Creates a reader over a buffer or a slice of one.
     *
     * @param buf - The backing buffer.
     * @param start - Start offset (default 0).
     * @param end - Exclusive end offset (default `buf.length`).
     */
    constructor(buf: Uint8Array, start?: number, end?: number);
    /**
     * Reports whether any unread bytes remain in this reader's range.
     *
     * @returns `true` if at least one more element can be read.
     * @since 1.0.0
     * @example
     * ```typescript
     * while (seq.hasMore()) seq.readElement();
     * ```
     */
    hasMore(): boolean;
    /**
     * Returns the tag byte of the next element without consuming it.
     *
     * @returns The next tag byte.
     * @throws {RangeError} If no bytes remain.
     * @since 1.0.0
     * @example
     * ```typescript
     * if (seq.peekTag() === contextTag(0, true)) handleAnd(seq.readElement());
     * ```
     */
    peekTag(): number;
    /**
     * Reads and consumes the next element, returning its tag, value, and a child reader.
     *
     * @returns The parsed {@link BerElement}.
     * @throws {RangeError} If the buffer is truncated or the length runs past the range.
     * @since 1.0.0
     * @example
     * ```typescript
     * const el = reader.readElement();
     * console.log(el.tag.toString(16));
     * ```
     */
    readElement(): BerElement;
    /**
     * Reads the next element and asserts it is a SEQUENCE, returning a reader over its body.
     *
     * @returns A child reader scoped to the sequence content.
     * @throws {RangeError} If the next element is not a SEQUENCE.
     * @since 1.0.0
     * @example
     * ```typescript
     * const body = new BerReader(bytes).sequence();
     * ```
     */
    sequence(): BerReader;
    /**
     * Reads the next element as a signed INTEGER (or ENUMERATED) value.
     *
     * @returns The decoded numeric value.
     * @throws {RangeError} If the tag is neither INTEGER nor ENUMERATED.
     * @since 1.0.0
     * @example
     * ```typescript
     * const code = reader.integer();
     * ```
     */
    integer(): number;
    /**
     * Reads the next element as an ENUMERATED value (alias of {@link BerReader.integer}).
     *
     * @returns The decoded numeric value.
     * @since 1.0.0
     * @example
     * ```typescript
     * const resultCode = reader.enumerated();
     * ```
     */
    enumerated(): number;
    /**
     * Reads the next element as an OCTET STRING, returning its raw bytes.
     *
     * @returns The value bytes (a view into the backing buffer).
     * @since 1.0.0
     * @example
     * ```typescript
     * const dn = new TextDecoder().decode(reader.octetString());
     * ```
     */
    octetString(): Uint8Array;
    /**
     * Reads the next element as an OCTET STRING and decodes it as UTF-8.
     *
     * @returns The decoded string.
     * @since 1.0.0
     * @example
     * ```typescript
     * const diagnostic = reader.octetStringText();
     * ```
     */
    octetStringText(): string;
}
//# sourceMappingURL=ber.d.ts.map