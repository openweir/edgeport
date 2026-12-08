/** Why {@link workersRefusal} refuses a destination. */
export type WorkersRefusalReason = 'loopback' | 'private' | 'link-local' | 'cloudflare' | 'port-25' | 'invalid';
/** The result of {@link workersRefusal} for a refused destination. */
export interface WorkersRefusal {
    /** The class of destination. */
    reason: WorkersRefusalReason;
    /** A short human-readable explanation, safe to put in an error message. */
    detail: string;
}
/**
 * Reports whether the Workers runtime is known to refuse `hostname:port`.
 *
 * Pure and synchronous: it parses the address and compares it with fixed rules, and it never
 * resolves a name. A `null` return means "not known refused", never "allowed": the runtime
 * checks a hostname after it resolves, so any name other than `localhost` and `*.localhost`
 * returns `null` even when it resolves to a refused address.
 *
 * What it checks, and how well the platform backs each class:
 * - `cloudflare`: addresses inside Cloudflare's published `ips-v4` and `ips-v6` lists
 *   (documented; the lists in this package are dated {@link CLOUDFLARE_RANGES_FETCHED}, and
 *   they are a floor, because other Cloudflare-hosted addresses may be refused too).
 * - `loopback`: `localhost`, `*.localhost`, `127.0.0.0/8`, `::1` (documented for `localhost`;
 *   the rest of `127/8`, `0.0.0.0/8` and `::` are inferred).
 * - `private`: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` (documented as "private network
 *   IPs"; the exact ranges are RFC 1918, inferred) and `fc00::/7` (inferred).
 * - `link-local`: `169.254.0.0/16` and `fe80::/10`, with a zone id after `%` ignored (inferred).
 * - `port-25`: port 25 on any destination (documented as the default for Workers).
 * - `invalid`: a port outside 1 to 65535, or a numeric host that is not a canonical IPv4 dotted
 *   quad or an IPv6 literal, such as `2130706433`, `0x7f.1` or `127.1`. A resolver reads those
 *   as addresses and this function does not classify them.
 *
 * IPv4-mapped IPv6 addresses (`::ffff:127.0.0.1` and `::ffff:7f00:1`) take the IPv4 rules.
 * Square brackets around an IPv6 literal are stripped. The platform's loop guard (a socket that
 * connects back to the Worker that opened it) is inferred from the runtime's error text and is
 * not detectable here. `64:ff9b::/96` (NAT64) is not classified. A host that fails more than one
 * rule reports the address first and the port second.
 *
 * @param hostname - A hostname, an IPv4 dotted quad or an IPv6 literal.
 * @param port - The destination port.
 * @returns The reason and a short explanation, or `null` if the destination is not known refused.
 * @since 1.1.0
 * @example
 * ```typescript
 * import { connectRaw, workersRefusal } from 'edgeport/core';
 *
 * const refusal = workersRefusal('10.0.0.5', 6379);
 * if (refusal) {
 *   console.log(refusal.reason, refusal.detail); // private, 10.0.0.5 is a private network address
 * } else {
 *   await using sock = await connectRaw({ hostname: 'cache.example.org', port: 6379 });
 * }
 * ```
 */
export declare function workersRefusal(hostname: string, port: number): WorkersRefusal | null;
//# sourceMappingURL=refusal.d.ts.map