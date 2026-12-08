/**
 * @fileoverview LDAP over implicit TLS (LDAPS, port 636).
 *
 * LDAPS is plain LDAP carried on a TLS socket from the first byte, the analogue of HTTPS to
 * HTTP. This module is a thin shim over `edgeport/ldap`: it defaults the transport to implicit
 * TLS and the port to 636, then delegates to the same {@link ldapConnect}/{@link ldapSearch}
 * implementations. All types and the structured filter API are re-exported so callers need
 * only import from one place.
 *
 * @author Gregory Mitchell
 * @since 1.0.0
 */
import { type LdapConnectOptions, type LdapEntry, type LdapSession, type SearchOptions } from '../ldap/index.js';
export { encodeFilter, parseFilter, type Filter, type LdapConnectOptions, type LdapEntry, type LdapSession, type SearchOptions, type SearchScope } from '../ldap/index.js';
/**
 * Opens an LDAPS connection (implicit TLS, port 636) and optionally binds.
 *
 * Identical to {@link ldapConnect} except {@link LdapConnectOptions.tls} defaults to
 * `'implicit'` and {@link LdapConnectOptions.port} defaults to 636.
 *
 * @param opts - Connection options; `tls` and `port` are defaulted for LDAPS.
 * @returns A ready {@link LdapSession}.
 * @throws {AuthError} If a requested bind is rejected.
 * @throws {ConnectionError} If the connection or TLS handshake fails.
 * @since 1.0.0
 * @example
 * ```typescript
 * await using session = await connect({
 *   hostname: 'ldaps.example.com',
 *   bindDN: 'cn=admin,dc=example,dc=com',
 *   password: 'secret'
 * });
 * ```
 */
export declare function connect(opts: LdapConnectOptions): Promise<LdapSession>;
/**
 * One-shot LDAPS search: connect (optionally bind), search, and close.
 *
 * Identical to {@link ldapSearch} except the transport defaults to implicit TLS on port 636.
 *
 * @param opts - Combined connection and search options.
 * @returns The matched entries.
 * @throws {AuthError} If a requested bind is rejected.
 * @throws {ProtocolError} If the search fails.
 * @since 1.0.0
 * @example
 * ```typescript
 * const entries = await search({
 *   hostname: 'ldaps.example.com',
 *   base: 'dc=example,dc=com',
 *   filter: '(uid=jdoe)'
 * });
 * ```
 */
export declare function search(opts: LdapConnectOptions & SearchOptions): Promise<LdapEntry[]>;
//# sourceMappingURL=index.d.ts.map