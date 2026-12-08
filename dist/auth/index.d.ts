/**
 * The minimal transport contract authentication needs: send a packet, read the next one,
 * and the session identifier for publickey signatures. The SSH transport satisfies this
 * structurally, so auth does not depend on the transport implementation.
 *
 * @since 1.0.0
 */
export interface PacketTransport {
    /** The session identifier (H of the first key exchange). */
    readonly sessionId: Uint8Array;
    /** Sends one SSH packet. */
    send(payload: Uint8Array): Promise<void>;
    /** Reads the next SSH packet. */
    read(): Promise<Uint8Array>;
}
/** Prompt presented by the server during keyboard-interactive auth. */
export interface KeyboardPrompt {
    /** The prompt text to show the user. */
    prompt: string;
    /** Whether the typed response should be echoed (false for passwords). */
    echo: boolean;
}
/** Credentials and methods to attempt, in the order the caller provides them. */
export interface AuthOptions {
    username: string;
    password?: string;
    privateKey?: {
        pem: string;
        passphrase?: string;
    } | CryptoKey;
    onKeyboardInteractive?: (prompts: KeyboardPrompt[]) => Promise<string[]>;
}
/**
 * Authenticates the session, trying publickey, then password, then keyboard-interactive
 * (whichever the caller supplied).
 *
 * @param t - The handshaken transport.
 * @param opts - Username and the credentials/callbacks to attempt.
 * @throws {AuthError} If every supplied method is rejected; its `methods` lists what the server
 *   still accepts.
 * @since 1.0.0
 */
export declare function authenticate(t: PacketTransport, opts: AuthOptions): Promise<void>;
//# sourceMappingURL=index.d.ts.map