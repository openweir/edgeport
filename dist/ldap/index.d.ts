import { type Filter } from './filter.js';
/** Re-export of the structured {@link Filter} union for callers building filters directly. */
export { encodeFilter, parseFilter } from './filter.js';
export type { AndOrFilter, AttributeValueFilter, Filter, NotFilter, PresentFilter, SubstringsFilter } from './filter.js';
export { and, approx, contains, eq, escapeDN, escapeFilterValue, filters, gte, lte, not, or, present, substring } from './builders.js';
/** Search scope: a single entry, its immediate children, or the whole subtree. */
export type SearchScope = 'base' | 'one' | 'sub';
/** Options for {@link connect} and {@link search}. */
export interface LdapConnectOptions {
    /** Remote LDAP host. */
    hostname: string;
    /** Remote port; defaults to 389 (or 636 via `edgeport/ldaps`). */
    port?: number;
    /**
     * Transport security:
     * - `'off'` (default): plaintext LDAP.
     * - `'implicit'`: TLS from the first byte (LDAPS).
     * - `'starttls'`: plaintext, upgraded with the StartTLS extended operation before bind.
     */
    tls?: 'off' | 'implicit' | 'starttls';
    /**
     * Hostname the server's TLS certificate must match (server-identity verification). Applies
     * to the StartTLS upgrade; defaults to {@link LdapConnectOptions.hostname}. For implicit
     * LDAPS the runtime validates the certificate against the connection hostname directly.
     */
    expectedServerHostname?: string;
    /** Bind DN; when provided, {@link connect} binds before returning. */
    bindDN?: string;
    /** Bind password; paired with {@link LdapConnectOptions.bindDN}. */
    password?: string;
    /** Per-operation read deadline in milliseconds. */
    timeoutMs?: number;
}
/** Options for {@link LdapSession.search} and the one-shot {@link search}. */
export interface SearchOptions {
    /** The base DN to search under. */
    base: string;
    /** Search scope; defaults to `'sub'`. */
    scope?: SearchScope;
    /** A filter string (RFC 4515) or structured {@link Filter}; defaults to `(objectClass=*)`. */
    filter?: string | Filter;
    /** Attribute names to return; empty or omitted returns all user attributes. */
    attributes?: string[];
    /** Maximum number of entries the server should return (0 = no client-side limit). */
    sizeLimit?: number;
}
/** A single search result: a distinguished name and its attribute values. */
export interface LdapEntry {
    /** The entry's distinguished name. */
    dn: string;
    /** Attribute values keyed by attribute description; values decoded as UTF-8. */
    attributes: Record<string, string[]>;
}
/**
 * An LDAP session over a single connection.
 *
 * Obtain one from {@link connect}. It is an `AsyncDisposable`, so it can be scoped with
 * `await using` to guarantee an unbind and socket close.
 *
 * @since 1.0.0
 */
export interface LdapSession extends AsyncDisposable {
    /**
     * Performs a simple bind with the given DN and password.
     *
     * @param dn - The bind DN.
     * @param password - The password.
     * @returns Resolves once the server accepts the bind.
     * @throws {AuthError} If the credentials are rejected (result code 49).
     * @throws {ProtocolError} For any other non-success result code.
     */
    bind(dn: string, password: string): Promise<void>;
    /**
     * Runs a search and returns every matching entry.
     *
     * @param opts - The search parameters.
     * @returns The matched entries.
     * @throws {ProtocolError} If the server returns a non-success result in `SearchResultDone`.
     */
    search(opts: SearchOptions): Promise<LdapEntry[]>;
    /**
     * Runs a search capped at a single result and returns the first entry, or `null` if none
     * match. Forces `sizeLimit` to 1 regardless of what `opts` carries.
     *
     * @param opts - The search parameters; `sizeLimit` is overridden to 1.
     * @returns The first matching entry, or `null` when there are none.
     * @throws {ProtocolError} If the server returns a non-success result in `SearchResultDone`.
     */
    findOne(opts: SearchOptions): Promise<LdapEntry | null>;
    /** Sends an unbind request and closes the connection. */
    close(): Promise<void>;
}
/**
 * Opens an LDAP connection, optionally upgrading to TLS and binding.
 *
 * When {@link LdapConnectOptions.tls} is `'implicit'` the socket is TLS from the first byte;
 * when `'starttls'` the StartTLS extended operation runs and the socket is upgraded before any
 * bind. If {@link LdapConnectOptions.bindDN} is set, a simple bind is performed before the
 * session is returned.
 *
 * @param opts - Connection options.
 * @returns A ready {@link LdapSession}.
 * @throws {AuthError} If a requested bind is rejected.
 * @throws {ConnectionError} If the connection or TLS upgrade fails.
 * @throws {ProtocolError} If the server misbehaves during StartTLS or bind.
 * @since 1.0.0
 * @example
 * ```typescript
 * await using session = await connect({
 *   hostname: 'ldap.example.com',
 *   bindDN: 'cn=admin,dc=example,dc=com',
 *   password: 'secret'
 * });
 * const users = await session.search({ base: 'dc=example,dc=com', filter: '(uid=jdoe)' });
 * ```
 */
export declare function connect(opts: LdapConnectOptions): Promise<LdapSession>;
/**
 * One-shot search: connect (optionally bind), search, and close in a single call.
 *
 * @param opts - Connection and search options combined.
 * @returns The matched entries.
 * @throws {AuthError} If a requested bind is rejected.
 * @throws {ProtocolError} If the search fails.
 * @since 1.0.0
 * @example
 * ```typescript
 * const entries = await search({
 *   hostname: 'ldap.example.com',
 *   bindDN: 'cn=admin,dc=example,dc=com',
 *   password: 'secret',
 *   base: 'dc=example,dc=com',
 *   filter: '(objectClass=person)'
 * });
 * ```
 */
export declare function search(opts: LdapConnectOptions & SearchOptions): Promise<LdapEntry[]>;
/**
 * Options for {@link authenticate}: connection settings plus the user lookup and the candidate
 * password.
 *
 * The service-account credentials used for the lookup are {@link LdapConnectOptions.bindDN} and
 * {@link AuthenticateOptions.bindPassword}; when neither is set the lookup binds anonymously.
 * The top-level {@link AuthenticateOptions.password} is the *user's* candidate password,
 * verified by re-binding as the located entry (it overrides the inherited connect-options
 * `password` so the two roles never collide).
 */
export interface AuthenticateOptions extends LdapConnectOptions {
    /** Base DN to search for the user under. */
    base: string;
    /**
     * Filter selecting the user entry, as an RFC 4515 string or a structured {@link Filter}.
     * Prefer a structured filter built from {@link eq}/{@link and} so untrusted usernames cannot
     * inject filter syntax.
     */
    userFilter: string | Filter;
    /** The user's candidate password, verified by re-binding as the located entry. */
    password: string;
    /** Service-account password for the lookup bind; omit (with no `bindDN`) to bind anonymously. */
    bindPassword?: string;
    /** Scope for the user lookup; defaults to `'sub'`. */
    scope?: SearchScope;
    /** Attributes to return on the located entry; omitted returns all user attributes. */
    attributes?: string[];
}
/**
 * Authenticates a user by the bind-search-bind pattern.
 *
 * Connects and binds as the service account ({@link LdapConnectOptions.bindDN} /
 * {@link AuthenticateOptions.bindPassword}), or anonymously when no `bindDN` is given; searches
 * under `base` for the entry matching `userFilter` (capped at one result); then re-binds as that
 * entry's DN with the user's {@link AuthenticateOptions.password}. The session is always closed
 * before returning.
 *
 * @param opts - Connection settings, the user lookup, and the candidate password.
 * @returns The matched entry on a successful password bind, or `null` when no entry matches or
 *   the password is wrong.
 * @throws {ConnectionError} If the connection or TLS upgrade fails.
 * @throws {AuthError} If the *service-account* bind is rejected (a wrong user password returns
 *   `null` instead).
 * @throws {ProtocolError} If the server misbehaves during search or bind.
 * @since 1.0.2
 * @example
 * ```typescript
 * const entry = await authenticate({
 *   hostname: 'ldap.example.org',
 *   bindDN: 'cn=admin,dc=example,dc=org',
 *   bindPassword: 'service-secret',
 *   base: 'ou=people,dc=example,dc=org',
 *   userFilter: eq('uid', 'jdoe'),
 *   password: 'the-user-password'
 * });
 * if (entry) {
 *   // authenticated; entry.dn is the bound user
 * }
 * ```
 */
export declare function authenticate(opts: AuthenticateOptions): Promise<LdapEntry | null>;
//# sourceMappingURL=index.d.ts.map