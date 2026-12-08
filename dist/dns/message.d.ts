/** Length of the fixed DNS message header in octets. */
export declare const HEADER_LENGTH = 12;
/** Largest DNS message the TCP length prefix can frame (a `uint16`). */
export declare const MAX_MESSAGE_LENGTH = 65535;
/** Default EDNS0 UDP payload size advertised in an OPT record (RFC 6891). */
export declare const DEFAULT_UDP_PAYLOAD_SIZE = 4096;
/** Largest single DNS label in octets (RFC 1035 2.3.4). */
export declare const MAX_LABEL_LENGTH = 63;
/** Largest encoded domain name in octets, including length bytes (RFC 1035 2.3.4). */
export declare const MAX_NAME_LENGTH = 255;
/**
 * DNS resource-record TYPE values (the subset edgeport understands), as carried in the 16-bit
 * TYPE field of a question or resource record.
 *
 * The codec decodes the resource data of the common types into typed fields; any other type is
 * still returned with its raw `rdata` intact. `ANY` (255) is a query-only QTYPE.
 *
 * @since 1.0.4
 */
export declare enum RecordType {
    /** IPv4 host address (RFC 1035). */
    A = 1,
    /** Authoritative name server (RFC 1035). */
    NS = 2,
    /** Canonical name / alias (RFC 1035). */
    CNAME = 5,
    /** Start of a zone of authority (RFC 1035). */
    SOA = 6,
    /** Domain-name pointer, used for reverse DNS (RFC 1035). */
    PTR = 12,
    /** Mail exchange (RFC 1035). */
    MX = 15,
    /** Text strings (RFC 1035). */
    TXT = 16,
    /** IPv6 host address (RFC 3596). */
    AAAA = 28,
    /** Server selection: service location (RFC 2782). */
    SRV = 33,
    /** Naming Authority Pointer (RFC 3403). */
    NAPTR = 35,
    /** EDNS0 pseudo-record carrying extension options (RFC 6891). */
    OPT = 41,
    /** Delegation Signer (DNSSEC, RFC 4034). */
    DS = 43,
    /** SSH key fingerprint (RFC 4255). */
    SSHFP = 44,
    /** DNSSEC signature (RFC 4034). */
    RRSIG = 46,
    /** Next Secure record (DNSSEC, RFC 4034). */
    NSEC = 47,
    /** DNS public key (DNSSEC, RFC 4034). */
    DNSKEY = 48,
    /** TLSA certificate association (DANE, RFC 6698). */
    TLSA = 52,
    /** Service binding (RFC 9460). */
    SVCB = 64,
    /** HTTPS service binding (RFC 9460). */
    HTTPS = 65,
    /** Certification Authority Authorization (RFC 8659). */
    CAA = 257,
    /** Query-only: request all record types (QTYPE `*`). */
    ANY = 255
}
/**
 * The string names of the record types {@link resolve} and {@link DnsSession.query} accept.
 *
 * @since 1.0.4
 */
export type RecordTypeName = keyof typeof RecordType;
/**
 * DNS CLASS values. `IN` (Internet) is the only class used in practice.
 *
 * @since 1.0.4
 */
export declare enum RecordClass {
    /** Internet. */
    IN = 1,
    /** Chaos (rarely used, e.g. `version.bind`). */
    CH = 3,
    /** Hesiod. */
    HS = 4,
    /** No class (used in dynamic-update prerequisites). */
    NONE = 254,
    /** Any class (QCLASS `*`). */
    ANY = 255
}
/**
 * DNS OPCODE values (the query kind, in the flags word).
 *
 * @since 1.0.4
 */
export declare enum Opcode {
    /** A standard query. */
    QUERY = 0,
    /** An inverse query (obsolete). */
    IQUERY = 1,
    /** A server status request. */
    STATUS = 2,
    /** A zone-change notification (RFC 1996). */
    NOTIFY = 4,
    /** A dynamic update (RFC 2136). */
    UPDATE = 5
}
/**
 * DNS RCODE values (the response status, low 4 bits of the flags word).
 *
 * `NOERROR` is success. The session layer maps `SERVFAIL` / `REFUSED` / `FORMERR` / `NOTIMP` to a
 * {@link ProtocolError} on the typed paths, while `NXDOMAIN` (the name simply has no records) does
 * not throw for {@link resolve}. The raw {@link DnsSession.query} exposes the rcode unchanged.
 *
 * @since 1.0.4
 */
export declare enum ResponseCode {
    /** No error. */
    NOERROR = 0,
    /** Format error: the server could not interpret the query. */
    FORMERR = 1,
    /** Server failure. */
    SERVFAIL = 2,
    /** Non-existent domain: the queried name does not exist. */
    NXDOMAIN = 3,
    /** Not implemented: the server does not support the requested query. */
    NOTIMP = 4,
    /** Query refused (policy). */
    REFUSED = 5,
    /** A name that should not exist does (dynamic update). */
    YXDOMAIN = 6,
    /** An RR set that should not exist does. */
    YXRRSET = 7,
    /** An RR set that should exist does not. */
    NXRRSET = 8,
    /** The server is not authoritative for the zone. */
    NOTAUTH = 9,
    /** A name is not within the zone. */
    NOTZONE = 10
}
/**
 * The decoded DNS flags word (the 16 bits after the id in the header).
 *
 * @since 1.0.4
 */
export interface DnsFlags {
    /** Query (`false`) or response (`true`). */
    qr: boolean;
    /** The operation code. */
    opcode: Opcode | number;
    /** Authoritative answer (set by the authoritative server). */
    aa: boolean;
    /** Truncated (the message was cut short; over TCP this should be clear per RFC 7766). */
    tc: boolean;
    /** Recursion desired (set by the client to ask the resolver to recurse). */
    rd: boolean;
    /** Recursion available (set by the server if it offers recursion). */
    ra: boolean;
    /** The reserved Z bit (must be zero). */
    z: boolean;
    /** Authentic data (DNSSEC: the resolver vouches the data is validated). */
    ad: boolean;
    /** Checking disabled (DNSSEC: the client accepts unvalidated data). */
    cd: boolean;
    /** The response code. */
    rcode: ResponseCode | number;
}
/** The decoded 12-byte DNS message header. */
export interface DnsHeader {
    /** The 16-bit id correlating a query with its response. */
    id: number;
    /** The decoded flags word. */
    flags: DnsFlags;
    /** Number of entries in the question section. */
    qdcount: number;
    /** Number of resource records in the answer section. */
    ancount: number;
    /** Number of resource records in the authority section. */
    nscount: number;
    /** Number of resource records in the additional section. */
    arcount: number;
}
/** One entry in the question section: the name asked about, its TYPE, and its CLASS. */
export interface Question {
    /** The queried domain name (dot-separated, without a trailing dot). */
    name: string;
    /** The query TYPE. */
    type: RecordType | number;
    /** The query CLASS (almost always {@link RecordClass.IN}). */
    class: RecordClass | number;
}
/** A `{preference, exchange}` mail-exchange record. */
export interface MxRecord {
    /** Lower preference is preferred. */
    preference: number;
    /** The mail server host name. */
    exchange: string;
}
/** A start-of-authority record. */
export interface SoaRecord {
    /** Primary name server for the zone. */
    mname: string;
    /** Responsible party mailbox (with `.` for `@`). */
    rname: string;
    /** Zone serial number. */
    serial: number;
    /** Seconds a secondary waits before refreshing. */
    refresh: number;
    /** Seconds a secondary waits before retrying a failed refresh. */
    retry: number;
    /** Seconds after which a secondary discards the zone if it cannot refresh. */
    expire: number;
    /** Minimum TTL / negative-caching TTL. */
    minimum: number;
}
/** A service-location record (RFC 2782). */
export interface SrvRecord {
    /** Lower priority is preferred. */
    priority: number;
    /** Relative weight among equal-priority targets. */
    weight: number;
    /** The service port on the target host. */
    port: number;
    /** The target host name. */
    target: string;
}
/** A Certification Authority Authorization record (RFC 8659). */
export interface CaaRecord {
    /** The flags octet (bit 7 is the critical flag). */
    flags: number;
    /** The property tag (e.g. `issue`, `issuewild`, `iodef`). */
    tag: string;
    /** The property value. */
    value: string;
}
/** A Naming Authority Pointer record (RFC 3403). */
export interface NaptrRecord {
    /** Processing order (lower first). */
    order: number;
    /** Tie-break preference among equal orders. */
    preference: number;
    /** Flags controlling the rewrite (e.g. `S`, `A`, `U`, `P`). */
    flags: string;
    /** The service field (e.g. `SIP+D2U`). */
    service: string;
    /** The substitution regular expression. */
    regexp: string;
    /** The replacement domain name. */
    replacement: string;
}
/** An SSH key fingerprint record (RFC 4255). */
export interface SshfpRecord {
    /** The key algorithm (1=RSA, 2=DSA, 3=ECDSA, 4=Ed25519). */
    algorithm: number;
    /** The fingerprint type (1=SHA-1, 2=SHA-256). */
    fpType: number;
    /** The fingerprint as a lowercase hex string. */
    fingerprint: string;
}
/** A Delegation Signer record (DNSSEC, RFC 4034). */
export interface DsRecord {
    /** The key tag of the referenced DNSKEY. */
    keyTag: number;
    /** The DNSKEY algorithm. */
    algorithm: number;
    /** The digest algorithm (1=SHA-1, 2=SHA-256, 4=SHA-384). */
    digestType: number;
    /** The digest as a lowercase hex string. */
    digest: string;
}
/** A DNSKEY record (DNSSEC, RFC 4034). */
export interface DnskeyRecord {
    /** The flags field (256=ZSK, 257=KSK). */
    flags: number;
    /** The protocol field (always 3). */
    protocol: number;
    /** The public-key algorithm. */
    algorithm: number;
    /** The public key as a base64 string. */
    publicKey: string;
}
/** A TLSA certificate-association record (DANE, RFC 6698). */
export interface TlsaRecord {
    /** Certificate usage (0-3). */
    usage: number;
    /** Selector (0=full cert, 1=SubjectPublicKeyInfo). */
    selector: number;
    /** Matching type (0=exact, 1=SHA-256, 2=SHA-512). */
    matchingType: number;
    /** The association data as a lowercase hex string. */
    cert: string;
}
/** A DNSSEC signature record (RFC 4034). */
export interface RrsigRecord {
    /** The TYPE this signature covers. */
    typeCovered: number;
    /** The signing algorithm. */
    algorithm: number;
    /** The number of labels in the signed name. */
    labels: number;
    /** The original TTL of the covered RR set. */
    originalTtl: number;
    /** Signature expiration, seconds since the Unix epoch. */
    expiration: number;
    /** Signature inception, seconds since the Unix epoch. */
    inception: number;
    /** The key tag of the signing DNSKEY. */
    keyTag: number;
    /** The signer's domain name. */
    signerName: string;
    /** The signature as a base64 string. */
    signature: string;
}
/** One key/value parameter of an SVCB or HTTPS record (RFC 9460). */
export interface SvcbParam {
    /** The SvcParamKey (0=mandatory, 1=alpn, 3=port, 4=ipv4hint, 6=ipv6hint, ...). */
    key: number;
    /** The raw parameter value bytes. */
    value: Uint8Array;
}
/** A service-binding record, shared by SVCB and HTTPS (RFC 9460). */
export interface SvcbRecord {
    /** The service priority (0 = AliasMode, otherwise ServiceMode). */
    priority: number;
    /** The target name (`.` means "the owner name" in ServiceMode). */
    target: string;
    /** The service parameters, in wire order. */
    params: SvcbParam[];
}
/** One EDNS0 option (a code and its value), carried in an OPT record's rdata. */
export interface EdnsOption {
    /** The option code (e.g. 3=NSID, 8=Client Subnet, 10=Cookie). */
    code: number;
    /** The raw option value bytes. */
    value: Uint8Array;
}
/** The decoded semantics of an OPT pseudo-record (RFC 6891). */
export interface OptData {
    /** The advertised UDP payload size (carried in the CLASS field). */
    udpPayloadSize: number;
    /** The DNSSEC OK (DO) bit: the client understands DNSSEC records. */
    dnssecOk: boolean;
    /** The upper 8 bits of the extended RCODE (carried in the TTL field). */
    extendedRcode: number;
    /** The EDNS version (0 for EDNS0). */
    version: number;
    /** The EDNS options carried in the rdata. */
    options: EdnsOption[];
}
/**
 * The structured resource data of a decoded record, keyed by its {@link RecordType}.
 *
 * The mapping is: `A`/`AAAA`/`NS`/`CNAME`/`PTR` decode to a string; `TXT` to a string array (one
 * per character-string); `MX`/`SOA`/`SRV`/`CAA`/`NAPTR`/`SSHFP`/`DS`/`DNSKEY`/`TLSA`/`RRSIG` to
 * their typed shapes; `SVCB`/`HTTPS` to {@link SvcbRecord}; `OPT` to {@link OptData}; and any
 * other TYPE to the raw rdata bytes.
 *
 * @since 1.0.4
 */
export type RData = string | string[] | MxRecord | SoaRecord | SrvRecord | CaaRecord | NaptrRecord | SshfpRecord | DsRecord | DnskeyRecord | TlsaRecord | RrsigRecord | SvcbRecord | OptData | Uint8Array;
/**
 * A decoded resource record: the owner name, TYPE, CLASS, TTL, the raw rdata, and (for the
 * understood types) its structured {@link RData}.
 *
 * @since 1.0.4
 */
export interface ResourceRecord {
    /** The owner domain name. */
    name: string;
    /** The record TYPE. */
    type: RecordType | number;
    /** The record CLASS (almost always {@link RecordClass.IN}). */
    class: RecordClass | number;
    /** Time-to-live in seconds. */
    ttl: number;
    /** The raw resource-data octets, always present. */
    rdata: Uint8Array;
    /** The parsed resource data; the raw `rdata` for an un-decoded TYPE. */
    data: RData;
}
/**
 * A complete DNS message: the header id/flags, the question section, and the three RR sections.
 *
 * The section counts are derived from the array lengths on encode, so they are not stored here.
 *
 * @since 1.0.4
 */
export interface DnsMessage {
    /** The 16-bit id. */
    id: number;
    /** The flags word. */
    flags: DnsFlags;
    /** The question section. */
    question: Question[];
    /** The answer section. */
    answer: ResourceRecord[];
    /** The authority section. */
    authority: ResourceRecord[];
    /** The additional section (where an OPT record rides). */
    additional: ResourceRecord[];
}
/**
 * Packs a {@link DnsFlags} into its 16-bit wire representation.
 *
 * @param flags - The flags to pack.
 * @returns The 16-bit flags word.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { encodeFlags, Opcode, ResponseCode } from 'edgeport/dns';
 *
 * const w = encodeFlags({ qr: false, opcode: Opcode.QUERY, aa: false, tc: false, rd: true,
 * 	ra: false, z: false, ad: false, cd: false, rcode: ResponseCode.NOERROR });
 * // w === 0x0100 (RD set)
 * ```
 */
export declare function encodeFlags(flags: DnsFlags): number;
/**
 * Unpacks a 16-bit wire flags word into a {@link DnsFlags}.
 *
 * @param word - The 16-bit flags word.
 * @returns The decoded flags.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { decodeFlags } from 'edgeport/dns';
 *
 * const f = decodeFlags(0x8180); // { qr: true, rd: true, ra: true, rcode: 0, ... }
 * ```
 */
export declare function decodeFlags(word: number): DnsFlags;
/**
 * Encodes a domain name as a sequence of length-prefixed labels ending in the zero label.
 *
 * Names are encoded uncompressed (never using pointers), which is always valid on the wire. A
 * trailing dot is accepted and ignored; the root (`""` or `"."`) encodes to a single zero byte.
 *
 * @param name - The dot-separated domain name.
 * @returns The encoded name bytes.
 * @throws {ProtocolError} If a label exceeds 63 octets or the whole name exceeds 255 octets.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { encodeName } from 'edgeport/dns';
 *
 * encodeName('example.com'); // 07 'example' 03 'com' 00
 * ```
 */
export declare function encodeName(name: string): Uint8Array;
/**
 * Decodes a domain name from a message, following compression pointers.
 *
 * A length byte with its top two bits set (`0xC0`) is a pointer to an earlier offset; this
 * follows the chain with a loop guard (a pointer must be seen at most once). The returned `next`
 * is the offset immediately after the name in the linear stream - after the first pointer, if
 * one is present - which is what a caller uses to continue parsing.
 *
 * @param msg - The full message buffer (needed to resolve pointers).
 * @param offset - Where the name begins.
 * @returns The decoded name and the offset just past it in the linear stream.
 * @throws {ProtocolError} If the name runs past the buffer, uses a reserved label form, or a
 *   compression pointer loops.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { decodeName } from 'edgeport/dns';
 *
 * const { name, next } = decodeName(messageBytes, 12);
 * ```
 */
export declare function decodeName(msg: Uint8Array, offset: number): {
    name: string;
    next: number;
};
/**
 * Formats 16 octets as a canonical compressed IPv6 string.
 *
 * The longest run of zero groups (of length two or more) is collapsed to `::`; each remaining
 * group is lowercase hex with no leading zeros.
 *
 * @param bytes - Exactly 16 octets.
 * @returns The compressed IPv6 text (e.g. `2001:db8::1`).
 * @throws {ProtocolError} If `bytes` is not 16 octets long.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { formatIpv6 } from 'edgeport/dns';
 *
 * formatIpv6(new Uint8Array(16)); // '::'
 * ```
 */
export declare function formatIpv6(bytes: Uint8Array): string;
/**
 * Parses a dotted IPv4 string into 4 octets.
 *
 * @param ip - The dotted-quad address.
 * @returns The 4 address octets.
 * @throws {ProtocolError} If the input is not four decimal octets in `0..255`.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { parseIpv4 } from 'edgeport/dns';
 *
 * parseIpv4('93.184.216.34'); // Uint8Array [93, 184, 216, 34]
 * ```
 */
export declare function parseIpv4(ip: string): Uint8Array;
/**
 * Parses an IPv6 string (compressed or full, optionally with an embedded IPv4 tail) into 16
 * octets.
 *
 * @param ip - The IPv6 text.
 * @returns The 16 address octets.
 * @throws {ProtocolError} If the input is not a valid IPv6 address.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { parseIpv6 } from 'edgeport/dns';
 *
 * parseIpv6('2001:db8::1'); // 16 octets
 * ```
 */
export declare function parseIpv6(ip: string): Uint8Array;
/**
 * Encodes the structured resource data of a record TYPE into its wire rdata (uncompressed names).
 *
 * Supports the same TYPEs {@link parseRdata} decodes; for any other TYPE, pass the raw rdata as a
 * `Uint8Array` and it is returned unchanged. Used by {@link record} and by tests building
 * responses.
 *
 * @param type - The record TYPE.
 * @param data - The structured data for a known TYPE, or raw rdata bytes.
 * @returns The encoded rdata octets.
 * @throws {ProtocolError} If a known TYPE is given data of the wrong shape.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { encodeRdata, RecordType } from 'edgeport/dns';
 *
 * encodeRdata(RecordType.A, '93.184.216.34'); // Uint8Array [93, 184, 216, 34]
 * ```
 */
export declare function encodeRdata(type: RecordType | number, data: RData): Uint8Array;
/**
 * Builds a {@link ResourceRecord}, encoding the rdata from structured `data` (or accepting raw
 * bytes).
 *
 * A convenience for constructing answers/authority/additional records to feed
 * {@link encodeMessage}; `data` may be the typed shape for the TYPE or a `Uint8Array` of raw rdata.
 *
 * @param name - The owner name.
 * @param type - The record TYPE.
 * @param ttl - The TTL in seconds.
 * @param data - The structured data or raw rdata bytes.
 * @param cls - The CLASS; defaults to {@link RecordClass.IN}.
 * @returns The assembled record.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { record, RecordType } from 'edgeport/dns';
 *
 * const rr = record('example.com', RecordType.A, 3600, '93.184.216.34');
 * ```
 */
export declare function record(name: string, type: RecordType | number, ttl: number, data: RData, cls?: RecordClass | number): ResourceRecord;
/**
 * Encodes a question section entry (name, TYPE, CLASS).
 *
 * @param q - The question to encode.
 * @returns The encoded question bytes.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { encodeQuestion, RecordType, RecordClass } from 'edgeport/dns';
 *
 * const bytes = encodeQuestion({ name: 'example.com', type: RecordType.A, class: RecordClass.IN });
 * ```
 */
export declare function encodeQuestion(q: Question): Uint8Array;
/**
 * Encodes a complete DNS message (header, question, and RR sections) to its wire bytes.
 *
 * Section counts are derived from the array lengths. Each resource record is written with its raw
 * `rdata`; names are always uncompressed. The result is the bare DNS message - the 2-byte TCP
 * length prefix is added by the transport, not here.
 *
 * @param msg - The message to encode.
 * @returns The encoded message octets.
 * @throws {ProtocolError} If a name or label is out of range.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { encodeMessage, RecordType, RecordClass, Opcode, ResponseCode } from 'edgeport/dns';
 *
 * const bytes = encodeMessage({
 * 	id: 0x1234,
 * 	flags: { qr: false, opcode: Opcode.QUERY, aa: false, tc: false, rd: true, ra: false,
 * 		z: false, ad: false, cd: false, rcode: ResponseCode.NOERROR },
 * 	question: [{ name: 'example.com', type: RecordType.A, class: RecordClass.IN }],
 * 	answer: [], authority: [], additional: []
 * });
 * ```
 */
export declare function encodeMessage(msg: DnsMessage): Uint8Array;
/**
 * Decodes a complete, already-framed DNS message (without the TCP length prefix).
 *
 * Reads the header, the question section, then the answer / authority / additional records,
 * decoding the resource data of the understood TYPEs into structured fields while keeping the raw
 * `rdata` on every record. Compression pointers in names (including inside rdata) are followed.
 *
 * @param bytes - The bare DNS message bytes.
 * @returns The decoded message.
 * @throws {ProtocolError} If the header is short or any field runs past the buffer.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { decodeMessage } from 'edgeport/dns';
 *
 * const msg = decodeMessage(responseBytes);
 * console.log(msg.answer[0]?.data);
 * ```
 */
export declare function decodeMessage(bytes: Uint8Array): DnsMessage;
/**
 * Options for {@link encodeOptRecord}.
 *
 * @since 1.0.4
 */
export interface EdnsOptions {
    /** The advertised UDP payload size; defaults to {@link DEFAULT_UDP_PAYLOAD_SIZE}. */
    udpPayloadSize?: number;
    /** Set the DNSSEC OK (DO) bit to request DNSSEC records. */
    dnssecOk?: boolean;
    /** The upper 8 bits of the extended RCODE; defaults to 0. */
    extendedRcode?: number;
    /** The EDNS version; defaults to 0 (EDNS0). */
    version?: number;
    /** Extra EDNS options to carry in the rdata. */
    options?: EdnsOption[];
}
/**
 * Builds an EDNS0 OPT pseudo-record for the additional section (RFC 6891).
 *
 * The OPT record repurposes the header fields: CLASS carries the UDP payload size and TTL packs
 * the extended RCODE, version, and the DO (DNSSEC OK) bit. The owner name is always the root.
 *
 * @param opts - The OPT parameters.
 * @returns A {@link ResourceRecord} ready to append to a message's additional section.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { encodeOptRecord } from 'edgeport/dns';
 *
 * const opt = encodeOptRecord({ dnssecOk: true }); // 4096-byte UDP size, DO bit set
 * ```
 */
export declare function encodeOptRecord(opts?: EdnsOptions): ResourceRecord;
/**
 * Decodes an OPT pseudo-record's full EDNS0 semantics from its header fields and rdata.
 *
 * The UDP payload size comes from the record's CLASS, the DO bit / version / extended RCODE from
 * its TTL, and the options from its rdata.
 *
 * @param rr - An OPT resource record (`type === RecordType.OPT`).
 * @returns The decoded EDNS0 fields.
 * @throws {ProtocolError} If the record is not an OPT record.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { decodeOpt, RecordType } from 'edgeport/dns';
 *
 * const opt = response.additional.find((rr) => rr.type === RecordType.OPT);
 * if (opt) console.log(decodeOpt(opt).dnssecOk);
 * ```
 */
export declare function decodeOpt(rr: ResourceRecord): OptData;
/**
 * Builds the reverse-DNS PTR query name for an IP address.
 *
 * IPv4 yields `<reversed octets>.in-addr.arpa`; IPv6 yields the 32 reversed nibbles followed by
 * `.ip6.arpa` (RFC 3596).
 *
 * @param ip - The IPv4 or IPv6 address.
 * @returns The `.arpa` name to query for a PTR record.
 * @throws {ProtocolError} If `ip` is not a valid address.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { reverseName } from 'edgeport/dns';
 *
 * reverseName('8.8.8.8'); // '8.8.8.8.in-addr.arpa'
 * ```
 */
export declare function reverseName(ip: string): string;
/**
 * Returns the string name of a record TYPE (e.g. `1` -> `"A"`), or the number as text if unknown.
 *
 * @param type - The numeric TYPE.
 * @returns The type name or the decimal string for an unrecognized TYPE.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { recordTypeName } from 'edgeport/dns';
 *
 * recordTypeName(28); // 'AAAA'
 * ```
 */
export declare function recordTypeName(type: number): string;
/**
 * Resolves a record TYPE name or number to its numeric TYPE value.
 *
 * @param type - A {@link RecordTypeName} (e.g. `"MX"`) or a numeric TYPE.
 * @returns The numeric TYPE.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { recordTypeNumber } from 'edgeport/dns';
 *
 * recordTypeNumber('AAAA'); // 28
 * ```
 */
export declare function recordTypeNumber(type: RecordTypeName | RecordType | number): number;
//# sourceMappingURL=message.d.ts.map