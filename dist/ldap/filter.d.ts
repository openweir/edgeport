/** Equality, ordering, and approximate-match filters: `attr OP value`. */
export interface AttributeValueFilter {
    /** The match kind. */
    type: 'equalityMatch' | 'greaterOrEqual' | 'lessOrEqual' | 'approxMatch';
    /** The attribute description (e.g. `cn`). */
    attribute: string;
    /** The assertion value. */
    value: string;
}
/** A substring filter: `attr=initial*any*...*final`, with at least one piece present. */
export interface SubstringsFilter {
    /** Discriminator. */
    type: 'substrings';
    /** The attribute description. */
    attribute: string;
    /** The leading anchor (the text before the first `*`), if any. */
    initial?: string;
    /** Ordered middle pieces (between `*`s). */
    any?: string[];
    /** The trailing anchor (the text after the last `*`), if any. */
    final?: string;
}
/** A presence filter: `attr=*`. */
export interface PresentFilter {
    /** Discriminator. */
    type: 'present';
    /** The attribute that must be present. */
    attribute: string;
}
/** Conjunction or disjunction of one or more sub-filters. */
export interface AndOrFilter {
    /** Discriminator. */
    type: 'and' | 'or';
    /** The member filters. */
    filters: Filter[];
}
/** Negation of a single sub-filter. */
export interface NotFilter {
    /** Discriminator. */
    type: 'not';
    /** The negated filter. */
    filter: Filter;
}
/**
 * A structured LDAP search filter: a discriminated union over every supported choice.
 *
 * @since 1.0.0
 */
export type Filter = AttributeValueFilter | SubstringsFilter | PresentFilter | AndOrFilter | NotFilter;
/**
 * BER-encodes a structured {@link Filter} into the context-tagged bytes used inside a
 * SearchRequest.
 *
 * @param f - The structured filter.
 * @returns The encoded filter element.
 * @throws {RangeError} If a composite filter has no members.
 * @since 1.0.0
 * @example
 * ```typescript
 * encodeFilter({ type: 'present', attribute: 'mail' });
 * ```
 */
export declare function encodeFilter(f: Filter): Uint8Array;
/**
 * Parses an RFC 4515 filter string into a structured {@link Filter}.
 *
 * Supports the composite operators `&`, `|`, `!`, the comparison operators `=`, `>=`, `<=`,
 * `~=`, the presence test `attr=*`, and substring patterns such as `cn=a*b*c`. The outermost
 * parentheses are required, matching the RFC grammar.
 *
 * @param input - The filter string (e.g. `(&(objectClass=person)(uid=jdoe))`).
 * @returns The structured filter.
 * @throws {SyntaxError} If the string is malformed (unbalanced parens, empty filter, etc.).
 * @since 1.0.0
 * @example
 * ```typescript
 * parseFilter('(mail=*)'); // { type: 'present', attribute: 'mail' }
 * parseFilter('(cn=a*b*c)'); // substrings: initial a, any [b], final c
 * ```
 */
export declare function parseFilter(input: string): Filter;
//# sourceMappingURL=filter.d.ts.map