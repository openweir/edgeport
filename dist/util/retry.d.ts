/** Options for {@link retry}. */
export interface RetryOptions {
    /** Total attempts including the first (default 3). */
    attempts?: number;
    /** Base delay in milliseconds before the first retry (default 200). */
    baseMs?: number;
    /** Upper bound on any single delay in milliseconds (default 5000). */
    maxMs?: number;
    /** Apply random full-jitter to each delay (default false). */
    jitter?: boolean;
    /**
     * Predicate deciding whether an error is worth retrying. Defaults to retrying only
     * {@link ConnectionError} and {@link TimeoutError} (transient transport failures).
     */
    retryable?: (err: unknown) => boolean;
}
/**
 * Runs `fn`, retrying it with exponential backoff while it throws a retryable error.
 *
 * The delay before retry `n` (0-based) is `min(maxMs, baseMs * 2 ** n)`, optionally with full
 * jitter. A non-retryable error (per {@link RetryOptions.retryable}) is rethrown immediately,
 * as is the last error once `attempts` is exhausted.
 *
 * @typeParam T - The resolved value of `fn`.
 * @param fn - The operation to run; typically a connect or a one-shot request.
 * @param opts - Attempt count, backoff timing, jitter, and the retryable predicate.
 * @returns Whatever `fn` resolves to.
 * @throws The last error `fn` threw, once attempts are exhausted or the error is not retryable.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { retry } from 'edgeport/util';
 * import { connect } from 'edgeport/ssh';
 *
 * // retry the connect up to 4 times on transient network errors; a bad password fails at once
 * const ssh = await retry(() => connect({ hostname: 'box', username: 'u', password: pw }), {
 * 	attempts: 4
 * });
 * ```
 */
export declare function retry<T>(fn: () => Promise<T>, opts?: RetryOptions): Promise<T>;
//# sourceMappingURL=retry.d.ts.map