import { Opcode, RecordClass, RecordType, ResponseCode, type CaaRecord, type DnsFlags, type DnskeyRecord, type DsRecord, type MxRecord, type NaptrRecord, type Question, type RecordTypeName, type ResourceRecord, type RrsigRecord, type SoaRecord, type SrvRecord, type SshfpRecord, type SvcbRecord, type TlsaRecord } from './message.js';
export * from './message.js';
/** The default resolver hostname; see the Cloudflare-IP-block note in the module overview. */
export declare const DEFAULT_RESOLVER = "1.1.1.1";
/**
 * Named public DNS resolvers, as IP addresses.
 *
 * Inside a Worker, `cloudflare` (`1.1.1.1`) is unreachable (the runtime blocks outbound TCP to
 * Cloudflare IPs), so pick `google`, `quad9`, or `opendns` there.
 *
 * @since 1.0.4
 */
export declare const RESOLVERS: {
    /** Cloudflare (`1.1.1.1`); unreachable from inside a Worker. */
    readonly cloudflare: "1.1.1.1";
    /** Google Public DNS (`8.8.8.8`). */
    readonly google: "8.8.8.8";
    /** Quad9 (`9.9.9.9`). */
    readonly quad9: "9.9.9.9";
    /** OpenDNS (`208.67.222.222`). */
    readonly opendns: "208.67.222.222";
};
/**
 * Maps a queried record TYPE to the return type of {@link resolve} / {@link DnsSession.query}.
 *
 * `A`/`AAAA`/`NS`/`CNAME`/`PTR` return `string[]`; `TXT` returns `string[][]` (each record is an
 * array of its character-strings); the structured types return their record arrays; `SOA` returns
 * a single record or `undefined`; anything else returns {@link ResourceRecord}`[]`.
 *
 * @since 1.0.4
 */
export type ResolveResult<T extends RecordTypeName> = T extends 'A' | 'AAAA' | 'NS' | 'CNAME' | 'PTR' ? string[] : T extends 'TXT' ? string[][] : T extends 'MX' ? MxRecord[] : T extends 'SRV' ? SrvRecord[] : T extends 'CAA' ? CaaRecord[] : T extends 'SOA' ? SoaRecord | undefined : T extends 'NAPTR' ? NaptrRecord[] : T extends 'SSHFP' ? SshfpRecord[] : T extends 'DS' ? DsRecord[] : T extends 'DNSKEY' ? DnskeyRecord[] : T extends 'TLSA' ? TlsaRecord[] : T extends 'HTTPS' | 'SVCB' ? SvcbRecord[] : T extends 'RRSIG' ? RrsigRecord[] : ResourceRecord[];
/**
 * Options for {@link connect} (a reusable session).
 *
 * @since 1.0.4
 */
export interface DnsConnectOptions {
    /**
     * Resolver host to dial; defaults to {@link DEFAULT_RESOLVER} (`1.1.1.1`). Inside a Worker,
     * pass a non-Cloudflare resolver (`RESOLVERS.google` / `RESOLVERS.quad9`) - Cloudflare IPs are
     * unreachable from the Workers runtime.
     */
    hostname?: string;
    /** TCP port; defaults to 53 (plaintext) or 853 (`tls: 'implicit'`). */
    port?: number;
    /** Transport; only `'tcp'` is supported (Workers cannot open UDP). Defaults to `'tcp'`. */
    transport?: 'tcp';
    /**
     * Transport security:
     * - `'off'` (default): plaintext DNS-over-TCP.
     * - `'implicit'`: DNS-over-TLS (DoT) from the first byte (port 853).
     */
    tls?: 'off' | 'implicit';
    /** Per-query read deadline in milliseconds; defaults to 5000. */
    timeoutMs?: number;
}
/**
 * Per-query options for {@link DnsSession.query} and the typed one-shots.
 *
 * @since 1.0.4
 */
export interface QueryOptions {
    /** The record TYPE to ask for; defaults to `A`. */
    type?: RecordTypeName | RecordType | number;
    /** Set the EDNS0 DO bit to request DNSSEC records (adds an OPT record). */
    dnssec?: boolean;
    /** Override the session read deadline for this query, in milliseconds. */
    timeoutMs?: number;
}
/**
 * Options for the {@link resolve} one-shots (connection + query in one call).
 *
 * @since 1.0.4
 */
export interface ResolveOptions {
    /** The record TYPE to resolve; defaults to `A`. */
    type?: RecordTypeName | RecordType | number;
    /**
     * Resolver to query; defaults to {@link DEFAULT_RESOLVER}. Inside a Worker, pass a
     * non-Cloudflare resolver (`RESOLVERS.google` / `RESOLVERS.quad9`).
     */
    server?: string;
    /** Resolver port; defaults to 53 (or 853 with `tls: 'implicit'`). */
    port?: number;
    /** Transport; only `'tcp'` is supported. */
    transport?: 'tcp';
    /** Transport security: `'off'` (default) or `'implicit'` (DNS-over-TLS, port 853). */
    tls?: 'off' | 'implicit';
    /** Set the EDNS0 DO bit to request DNSSEC records. */
    dnssec?: boolean;
    /** Query deadline in milliseconds; defaults to 5000. */
    timeoutMs?: number;
}
/**
 * Options for {@link lookup}.
 *
 * @since 1.0.4
 */
export interface LookupOptions extends ResolveOptions {
    /** Address family: `4` for A only, `6` for AAAA only, `0` (default) tries A then AAAA. */
    family?: 0 | 4 | 6;
}
/** One question for a raw {@link DnsSession.query}. */
export interface QuestionInput {
    /** The domain name to ask about. */
    name: string;
    /** The record TYPE (name or number). */
    type: RecordTypeName | RecordType | number;
    /** The CLASS; defaults to {@link RecordClass.IN}. */
    class?: RecordClass | number;
}
/**
 * A raw DNS query for the level-3 {@link DnsSession.query} path.
 *
 * @since 1.0.4
 */
export interface RawQuery {
    /** Override the 16-bit query id (a random unused id is allocated otherwise). */
    id?: number;
    /** Set the Recursion Desired flag; defaults to true. */
    recursionDesired?: boolean;
    /** The opcode; defaults to {@link Opcode.QUERY}. */
    opcode?: Opcode | number;
    /** Request DNSSEC records via an EDNS0 OPT record with the DO bit set. */
    dnssec?: boolean;
    /** The questions to ask (usually one). */
    questions: QuestionInput[];
}
/**
 * The full structured response returned by the raw {@link DnsSession.query}.
 *
 * @since 1.0.4
 */
export interface DnsResponse {
    /** The response id (matches the query). */
    id: number;
    /** The decoded flags word. */
    flags: DnsFlags;
    /** The response code (exposed as-is; the raw path never throws on an error rcode). */
    rcode: ResponseCode | number;
    /** The echoed question section. */
    question: Question[];
    /** The answer records. */
    answers: ResourceRecord[];
    /** The authority records (e.g. the SOA on an NXDOMAIN, or NS delegations). */
    authority: ResourceRecord[];
    /** The additional records (glue, and the server's OPT record). */
    additional: ResourceRecord[];
}
/**
 * A live DNS session over a single TCP (or TLS) connection.
 *
 * Obtain one from {@link connect}. A background pump reads length-prefixed responses and
 * correlates them to pending queries by id, so several {@link query} calls can be in flight at
 * once (RFC 7766 pipelining). It is an `AsyncDisposable`, so `await using` closes it cleanly.
 *
 * @since 1.0.4
 */
export interface DnsSession extends AsyncDisposable {
    /** The resolver host this session is connected to. */
    readonly hostname: string;
    /** Resolves `A`, `AAAA`, `NS`, `CNAME`, or `PTR` to a string array. */
    query(name: string, type: 'A' | 'AAAA' | 'NS' | 'CNAME' | 'PTR'): Promise<string[]>;
    /** Resolves `TXT` to an array of records, each an array of its character-strings. */
    query(name: string, type: 'TXT'): Promise<string[][]>;
    /** Resolves `MX` records. */
    query(name: string, type: 'MX'): Promise<MxRecord[]>;
    /** Resolves `SRV` records. */
    query(name: string, type: 'SRV'): Promise<SrvRecord[]>;
    /** Resolves `CAA` records. */
    query(name: string, type: 'CAA'): Promise<CaaRecord[]>;
    /** Resolves the `SOA` record (or `undefined` when absent). */
    query(name: string, type: 'SOA'): Promise<SoaRecord | undefined>;
    /** Resolves `NAPTR` records. */
    query(name: string, type: 'NAPTR'): Promise<NaptrRecord[]>;
    /** Resolves `SSHFP` records. */
    query(name: string, type: 'SSHFP'): Promise<SshfpRecord[]>;
    /** Resolves `DS` records. */
    query(name: string, type: 'DS'): Promise<DsRecord[]>;
    /** Resolves `DNSKEY` records. */
    query(name: string, type: 'DNSKEY'): Promise<DnskeyRecord[]>;
    /** Resolves `TLSA` records. */
    query(name: string, type: 'TLSA'): Promise<TlsaRecord[]>;
    /** Resolves `HTTPS` or `SVCB` service-binding records. */
    query(name: string, type: 'HTTPS' | 'SVCB'): Promise<SvcbRecord[]>;
    /** Resolves `RRSIG` records. */
    query(name: string, type: 'RRSIG'): Promise<RrsigRecord[]>;
    /** Resolves the record TYPE named in `opts.type`, with per-query options. */
    query<T extends RecordTypeName>(name: string, opts: QueryOptions & {
        type: T;
    }): Promise<ResolveResult<T>>;
    /** Resolves with per-query options (numeric or omitted TYPE yields raw records). */
    query(name: string, opts?: QueryOptions): Promise<ResourceRecord[]>;
    /** Resolves a numeric record TYPE to its raw records. */
    query(name: string, type: RecordType | number): Promise<ResourceRecord[]>;
    /** Runs a raw query and returns the full structured message (answer + authority + additional). */
    query(raw: RawQuery): Promise<DnsResponse>;
    /**
     * Closes the connection and rejects any in-flight queries.
     *
     * @returns Resolves once the socket is closed.
     */
    close(): Promise<void>;
}
/**
 * Connects to a DNS resolver over TCP (or TLS) and returns a reusable session.
 *
 * The session pipelines queries over one connection, correlating responses by id. Remember the
 * Cloudflare-IP block: inside a Worker, pass a non-Cloudflare `hostname` (e.g. `RESOLVERS.google`)
 * because the default `1.1.1.1` is unreachable from the Workers runtime.
 *
 * @param opts - Connection options (resolver host/port, TLS, timeout).
 * @returns The live session.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If an unsupported transport is requested.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { connect, RESOLVERS } from 'edgeport/dns';
 *
 * await using dns = await connect({ hostname: RESOLVERS.google });
 * const ips = await dns.query('example.com', 'A');
 * const mx = await dns.query('example.com', 'MX');
 * ```
 */
export declare function connect(opts?: DnsConnectOptions): Promise<DnsSession>;
/**
 * Resolves a name to `A` records (the default type): the IPv4 addresses as strings.
 *
 * @param name - The domain name.
 * @returns The IPv4 addresses; empty on NXDOMAIN or no records.
 */
export declare function resolve(name: string): Promise<string[]>;
/** Resolves a name to a string array (`A`/`AAAA`/`NS`/`CNAME`/`PTR`). */
export declare function resolve(name: string, type: 'A' | 'AAAA' | 'NS' | 'CNAME' | 'PTR'): Promise<string[]>;
/** Resolves `TXT` records (each an array of its character-strings). */
export declare function resolve(name: string, type: 'TXT'): Promise<string[][]>;
/** Resolves `MX` records. */
export declare function resolve(name: string, type: 'MX'): Promise<MxRecord[]>;
/** Resolves `SRV` records. */
export declare function resolve(name: string, type: 'SRV'): Promise<SrvRecord[]>;
/** Resolves `CAA` records. */
export declare function resolve(name: string, type: 'CAA'): Promise<CaaRecord[]>;
/** Resolves the `SOA` record (or `undefined`). */
export declare function resolve(name: string, type: 'SOA'): Promise<SoaRecord | undefined>;
/** Resolves `NAPTR` records. */
export declare function resolve(name: string, type: 'NAPTR'): Promise<NaptrRecord[]>;
/** Resolves `SSHFP` records. */
export declare function resolve(name: string, type: 'SSHFP'): Promise<SshfpRecord[]>;
/** Resolves `DS` records. */
export declare function resolve(name: string, type: 'DS'): Promise<DsRecord[]>;
/** Resolves `DNSKEY` records. */
export declare function resolve(name: string, type: 'DNSKEY'): Promise<DnskeyRecord[]>;
/** Resolves `TLSA` records. */
export declare function resolve(name: string, type: 'TLSA'): Promise<TlsaRecord[]>;
/** Resolves `HTTPS` or `SVCB` service-binding records. */
export declare function resolve(name: string, type: 'HTTPS' | 'SVCB'): Promise<SvcbRecord[]>;
/** Resolves `RRSIG` records. */
export declare function resolve(name: string, type: 'RRSIG'): Promise<RrsigRecord[]>;
/** Resolves the type named in `opts.type` (with resolver/tls/dnssec options). */
export declare function resolve<T extends RecordTypeName>(name: string, opts: ResolveOptions & {
    type: T;
}): Promise<ResolveResult<T>>;
/** Resolves with options; a numeric or omitted TYPE yields raw records. */
export declare function resolve(name: string, opts: ResolveOptions): Promise<ResourceRecord[]>;
/** Resolves a numeric record TYPE to its raw records. */
export declare function resolve(name: string, type: RecordType | number): Promise<ResourceRecord[]>;
/**
 * Resolves the IPv4 (`A`) addresses of a name.
 *
 * @param name - The domain name.
 * @param opts - Resolver/query options.
 * @returns The IPv4 addresses as strings.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { resolve4, RESOLVERS } from 'edgeport/dns';
 *
 * const ips = await resolve4('example.com', { server: RESOLVERS.google });
 * ```
 */
export declare function resolve4(name: string, opts?: ResolveOptions): Promise<string[]>;
/**
 * Resolves the IPv6 (`AAAA`) addresses of a name.
 *
 * @param name - The domain name.
 * @param opts - Resolver/query options.
 * @returns The IPv6 addresses as compressed strings.
 * @since 1.0.4
 */
export declare function resolve6(name: string, opts?: ResolveOptions): Promise<string[]>;
/**
 * Resolves the mail-exchange (`MX`) records of a name.
 *
 * @param name - The domain name.
 * @param opts - Resolver/query options.
 * @returns The MX records.
 * @since 1.0.4
 */
export declare function resolveMx(name: string, opts?: ResolveOptions): Promise<MxRecord[]>;
/**
 * Resolves the text (`TXT`) records of a name.
 *
 * @param name - The domain name.
 * @param opts - Resolver/query options.
 * @returns Each TXT record as an array of its character-strings.
 * @since 1.0.4
 */
export declare function resolveTxt(name: string, opts?: ResolveOptions): Promise<string[][]>;
/**
 * Resolves the name-server (`NS`) records of a name.
 *
 * @param name - The domain name.
 * @param opts - Resolver/query options.
 * @returns The name-server host names.
 * @since 1.0.4
 */
export declare function resolveNs(name: string, opts?: ResolveOptions): Promise<string[]>;
/**
 * Resolves the canonical-name (`CNAME`) records of a name.
 *
 * @param name - The domain name.
 * @param opts - Resolver/query options.
 * @returns The CNAME targets.
 * @since 1.0.4
 */
export declare function resolveCname(name: string, opts?: ResolveOptions): Promise<string[]>;
/**
 * Resolves the start-of-authority (`SOA`) record of a name.
 *
 * @param name - The domain name.
 * @param opts - Resolver/query options.
 * @returns The SOA record, or `undefined` if none is present.
 * @since 1.0.4
 */
export declare function resolveSoa(name: string, opts?: ResolveOptions): Promise<SoaRecord | undefined>;
/**
 * Resolves the service-location (`SRV`) records of a name.
 *
 * @param name - The service name (e.g. `_sip._tcp.example.com`).
 * @param opts - Resolver/query options.
 * @returns The SRV records.
 * @since 1.0.4
 */
export declare function resolveSrv(name: string, opts?: ResolveOptions): Promise<SrvRecord[]>;
/**
 * Resolves the Certification Authority Authorization (`CAA`) records of a name.
 *
 * @param name - The domain name.
 * @param opts - Resolver/query options.
 * @returns The CAA records.
 * @since 1.0.4
 */
export declare function resolveCaa(name: string, opts?: ResolveOptions): Promise<CaaRecord[]>;
/**
 * Resolves the pointer (`PTR`) records of a name (the raw name, not an IP - see {@link reverse}).
 *
 * @param name - The name to query (often an `.arpa` name).
 * @param opts - Resolver/query options.
 * @returns The PTR target names.
 * @since 1.0.4
 */
export declare function resolvePtr(name: string, opts?: ResolveOptions): Promise<string[]>;
/**
 * Resolves the Naming Authority Pointer (`NAPTR`) records of a name.
 *
 * @param name - The domain name.
 * @param opts - Resolver/query options.
 * @returns The NAPTR records.
 * @since 1.0.4
 */
export declare function resolveNaptr(name: string, opts?: ResolveOptions): Promise<NaptrRecord[]>;
/**
 * Resolves the DANE `TLSA` records of a name (e.g. `_443._tcp.example.com`).
 *
 * @param name - The `_port._proto.host` name.
 * @param opts - Resolver/query options.
 * @returns The TLSA records.
 * @since 1.0.4
 */
export declare function resolveTlsa(name: string, opts?: ResolveOptions): Promise<TlsaRecord[]>;
/**
 * Resolves the SSH fingerprint (`SSHFP`) records of a name.
 *
 * @param name - The host name.
 * @param opts - Resolver/query options.
 * @returns The SSHFP records.
 * @since 1.0.4
 */
export declare function resolveSshfp(name: string, opts?: ResolveOptions): Promise<SshfpRecord[]>;
/**
 * Resolves the Delegation Signer (`DS`) records of a name.
 *
 * @param name - The domain name.
 * @param opts - Resolver/query options.
 * @returns The DS records.
 * @since 1.0.4
 */
export declare function resolveDs(name: string, opts?: ResolveOptions): Promise<DsRecord[]>;
/**
 * Resolves the `DNSKEY` records of a name.
 *
 * @param name - The zone name.
 * @param opts - Resolver/query options.
 * @returns The DNSKEY records.
 * @since 1.0.4
 */
export declare function resolveDnskey(name: string, opts?: ResolveOptions): Promise<DnskeyRecord[]>;
/**
 * Resolves the `HTTPS` service-binding records of a name (RFC 9460).
 *
 * @param name - The host name.
 * @param opts - Resolver/query options.
 * @returns The HTTPS service-binding records.
 * @since 1.0.4
 */
export declare function resolveHttps(name: string, opts?: ResolveOptions): Promise<SvcbRecord[]>;
/**
 * Reverse-resolves an IP address to its host names via a PTR query.
 *
 * Builds the `in-addr.arpa` (IPv4) or nibble-reversed `ip6.arpa` (IPv6) name and queries it for
 * PTR records.
 *
 * @param ip - The IPv4 or IPv6 address.
 * @param opts - Resolver/query options.
 * @returns The PTR target names; empty if there is no reverse record.
 * @throws {ProtocolError} If `ip` is not a valid address, or on a server error rcode.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { reverse, RESOLVERS } from 'edgeport/dns';
 *
 * const names = await reverse('8.8.8.8', { server: RESOLVERS.google }); // ['dns.google', ...]
 * ```
 */
export declare function reverse(ip: string, opts?: ResolveOptions): Promise<string[]>;
/**
 * Node-style lookup: resolves a name to its first address as a string.
 *
 * Tries `A` first (or `AAAA` when `family: 6`), then falls back to the other family when
 * `family` is `0` (the default). Returns `undefined` when the name has no address.
 *
 * @param name - The domain name.
 * @param opts - Resolver options plus an optional address `family` (`0` | `4` | `6`).
 * @returns The first address, or `undefined` if unresolved.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { lookup, RESOLVERS } from 'edgeport/dns';
 *
 * const ip = await lookup('example.com', { server: RESOLVERS.google });
 * ```
 */
export declare function lookup(name: string, opts?: LookupOptions): Promise<string | undefined>;
/**
 * Runs a raw DNS query in a single call and returns the full structured response.
 *
 * The level-3 tooling path: it never throws on an error rcode (the rcode is on the result), and
 * it exposes the authority and additional sections. Opens and closes a connection around the one
 * query.
 *
 * @param raw - The raw query (questions, flags, opcode, optional DNSSEC).
 * @param opts - Connection options (resolver host/port, TLS, timeout).
 * @returns The full structured response.
 * @throws {ConnectionError} If the resolver cannot be reached.
 * @throws {ProtocolError} If the response is malformed.
 * @throws {TimeoutError} If the query deadline elapses.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { query, RESOLVERS } from 'edgeport/dns';
 *
 * const res = await query(
 * 	{ questions: [{ name: 'example.com', type: 'A' }], dnssec: true },
 * 	{ hostname: RESOLVERS.quad9 }
 * );
 * console.log(res.rcode, res.answers, res.authority);
 * ```
 */
export declare function query(raw: RawQuery, opts?: DnsConnectOptions): Promise<DnsResponse>;
//# sourceMappingURL=index.d.ts.map