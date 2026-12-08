/** A cursor over a DER-encoded byte range. */
export declare class Der {
    #private;
    constructor(buf: Uint8Array, off?: number, end?: number);
    /** Whether more TLVs remain in this range. */
    hasMore(): boolean;
    /** The tag of the next TLV without consuming it. */
    peekTag(): number;
    /** Reads a SEQUENCE and returns a cursor over its contents. */
    sequence(): Der;
    /** Reads an OBJECT IDENTIFIER as a dotted-decimal string. */
    oid(): string;
    /** Reads an OCTET STRING. */
    octetString(): Uint8Array;
    /** Reads an INTEGER as a number (for small values like iteration counts). */
    integer(): number;
    /** Skips the next TLV. */
    skip(): void;
}
//# sourceMappingURL=asn1.d.ts.map