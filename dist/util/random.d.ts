/**
 * Returns a random lowercase hex string of `byteLength` random bytes.
 *
 * @param byteLength - How many random bytes to draw; defaults to 8 (16 hex characters).
 * @returns The hex-encoded random value.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { randomHex } from 'edgeport/util';
 *
 * const nonce = randomHex(); // 16 hex chars from 8 random bytes
 * ```
 */
export declare function randomHex(byteLength?: number): string;
/**
 * Returns a random identifier of the form `${prefix}-${randomHex}`.
 *
 * @param prefix - A stable prefix (e.g. a protocol or app name).
 * @param byteLength - How many random bytes to append as hex; defaults to 8.
 * @returns The prefixed random id.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { randomId } from 'edgeport/util';
 *
 * const clientId = randomId('edgeport'); // e.g. 'edgeport-3f9a...'
 * ```
 */
export declare function randomId(prefix: string, byteLength?: number): string;
//# sourceMappingURL=random.d.ts.map