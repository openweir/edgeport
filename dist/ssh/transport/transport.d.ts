import type { CoreSocket } from '../../core/socket.js';
import { type AlgorithmPrefs } from '../../kex/kexinit.js';
/** Host-key verification hook for pinning (TOFU by default). */
export interface HostKeyVerifier {
    /** Returns whether to trust the server's host key (e.g. compare against a pinned key). */
    verify(keyType: string, key: Uint8Array): boolean | Promise<boolean>;
}
/** Options controlling the transport handshake. */
export interface TransportOptions {
    algorithms?: AlgorithmPrefs;
    hostKey?: HostKeyVerifier;
}
/** The SSH transport: owns the socket, the active ciphers, and the packet sequence. */
export declare class SshTransport {
    #private;
    private readonly socket;
    /** Re-exchange keys after roughly this many bytes flow; 0 disables auto-rekey. */
    rekeyThresholdBytes: number;
    /** The session identifier (H of the first kex); set after the handshake. */
    sessionId: Uint8Array;
    constructor(socket: CoreSocket);
    /**
     * Sends one binary packet. Seal + write + sequence-number increment run atomically (no
     * two packets may interleave), and kex/control packets are never gated.
     */
    send(payload: Uint8Array): Promise<void>;
    /** Sends application (channel) data, holding it until any in-flight rekey completes. */
    sendData(payload: Uint8Array): Promise<void>;
    /** Reads one packet, transparently performing a rekey if the server sends KEXINIT. */
    read(): Promise<Uint8Array>;
    /** Runs the full client handshake to the point of installed session keys. */
    handshake(opts?: TransportOptions): Promise<void>;
    /**
     * Initiates a key re-exchange (client-side), or returns the in-flight one. Resolves once
     * new keys are installed.
     *
     * @returns A promise that settles when the rekey completes.
     * @since 1.0.0
     */
    requestRekey(): Promise<void>;
    /** Closes the underlying socket. */
    close(): Promise<void>;
}
//# sourceMappingURL=transport.d.ts.map