import type { HashName } from '../crypto/primitives.js';
import * as curve25519 from './curve25519.js';
import * as nistp256 from './nistp256.js';
export * from './exchange-hash.js';
export * from './kexinit.js';
export { curve25519, nistp256 };
/** A key-exchange method instance with its ephemeral key and derivation. */
export interface KexMethod {
    readonly hash: HashName;
    /** Our ephemeral public key (Q_C). */
    readonly publicKey: Uint8Array;
    /** Derives the shared secret magnitude K from the server's Q_S. */
    deriveSecret(peerPublicKey: Uint8Array): Promise<Uint8Array>;
}
/**
 * Creates the negotiated key-exchange method.
 *
 * @param name - The negotiated kex algorithm name.
 * @returns A ready {@link KexMethod} (its ephemeral keypair is already generated).
 * @throws {ProtocolError} For an unsupported kex name.
 * @since 1.0.0
 */
export declare function createKex(name: string): Promise<KexMethod>;
//# sourceMappingURL=index.d.ts.map