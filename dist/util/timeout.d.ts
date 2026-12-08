/**
 * Rejects with {@link TimeoutError} if `promise` does not settle within `ms` milliseconds.
 *
 * When `ms` is `undefined` or `Infinity` the original promise is returned unchanged (no timer
 * is armed), so a caller can pass an optional deadline straight through. Otherwise the returned
 * promise settles with whichever happens first: `promise` resolving/rejecting, or the deadline
 * elapsing. The internal timer is always cleared once the race settles.
 *
 * @typeParam T - The resolved value of `promise`.
 * @param promise - The operation to bound.
 * @param ms - The deadline in milliseconds; `undefined`/`Infinity` disables the timeout.
 * @param label - A short name for the operation, used in the timeout message (default
 *   `"operation"`).
 * @returns A promise that settles with `promise`'s result or rejects with {@link TimeoutError}.
 * @throws {TimeoutError} If the deadline elapses before `promise` settles.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { withTimeout } from 'edgeport/util';
 *
 * // reject if the fetch has not resolved within 5 seconds
 * const res = await withTimeout(fetch('https://example.com'), 5000, 'fetch');
 * ```
 */
export declare function withTimeout<T>(promise: Promise<T>, ms: number | undefined, label?: string): Promise<T>;
//# sourceMappingURL=timeout.d.ts.map