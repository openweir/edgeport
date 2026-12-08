/**
 * @fileoverview The SSH connection layer (RFC 4254): channels, flow-control windows, and
 * the inbound packet pump that dispatches channel messages.
 *
 * One background pump reads decrypted packets and routes them to the right channel, so
 * `exec`/`shell`/`subsystem` can await their replies while data streams in concurrently.
 * Send-window accounting blocks writes that would overrun the peer; receive-window
 * top-ups are sent as the application drains stdout.
 *
 * @author Gregory Mitchell
 * @since 1.0.0
 */
import { TerminalMode } from '../constants.js';
import type { SshTransport } from './transport/transport.js';
/** The exit result of a channel's remote command. */
export interface ChannelExit {
    /** The command's exit code, or null if it exited via a signal. */
    code: number | null;
    /** The signal name that terminated the command, or null. */
    signal: string | null;
}
/**
 * Terminal modes for a pseudo-terminal request, keyed by {@link TerminalMode} name. Modes left
 * out keep the server's defaults.
 *
 * @since 1.2.0
 * @example
 * ```typescript
 * const modes: SshTerminalModes = { IUTF8: 1 }; // backspace erases whole utf-8 characters
 * ```
 */
export type SshTerminalModes = {
    [K in keyof typeof TerminalMode]?: number;
};
/**
 * Pseudo-terminal settings for an RFC 4254 section 6.2 `pty-req`. Every field is optional.
 *
 * @since 1.2.0
 */
export interface SshPtyOptions {
    /** The `TERM` value remote programs see (default `xterm-256color`). */
    term?: string;
    /** Width in character columns (default 80). */
    cols?: number;
    /** Height in rows (default 24). */
    rows?: number;
    /** Width in pixels (default 0, which leaves it unspecified). */
    width?: number;
    /** Height in pixels (default 0, which leaves it unspecified). */
    height?: number;
    /** Terminal modes to set (default none, so the server's defaults apply). */
    modes?: SshTerminalModes;
}
/** A live SSH channel with stdout/stderr streams and a write side. */
export declare class SshChannel {
    #private;
    readonly localId: number;
    remoteId: number;
    private readonly conn;
    /** Remote command stdout. */
    readonly stdout: ReadableStream<Uint8Array>;
    /** Remote command stderr. */
    readonly stderr: ReadableStream<Uint8Array>;
    /** Resolves when the channel closes, with the exit status if the server sent one. */
    readonly exit: Promise<ChannelExit>;
    sendWindow: number;
    recvWindow: number;
    maxPacket: number;
    constructor(localId: number, remoteId: number, conn: SshConnection);
    /** Runs a command on this channel. */
    exec(command: string): Promise<void>;
    /** Requests an interactive shell on this channel. */
    shell(): Promise<void>;
    /** Requests a pseudo-terminal (RFC 4254 section 6.2); send it before `shell` or `exec`. */
    pty(opts: SshPtyOptions): Promise<void>;
    /**
     * Sends a `window-change` (RFC 4254 section 6.7) with the new terminal size. No reply is
     * awaited, and nothing is sent once the channel is closing.
     */
    resize(cols: number, rows: number, width?: number, height?: number): Promise<void>;
    /** Starts a subsystem (e.g. `sftp`) on this channel. */
    subsystem(name: string): Promise<void>;
    /** Writes data to the channel, respecting the peer send-window and max packet size. */
    write(input: Uint8Array | string): Promise<void>;
    /** Sends EOF on the write side. */
    eof(): Promise<void>;
    /** Closes the channel, sending CHANNEL_CLOSE at most once (idempotent; safe to call twice). */
    close(): Promise<void>;
    [Symbol.asyncDispose](): Promise<void>;
}
/** Manages channels over a handshaken, authenticated transport. */
export declare class SshConnection {
    #private;
    private readonly transport;
    constructor(transport: SshTransport);
    /** Triggers a key re-exchange and resolves when new keys are installed. */
    rekey(): Promise<void>;
    /** Opens a `session` channel. */
    openSession(): Promise<SshChannel>;
    /**
     * Opens a `direct-tcpip` channel: asks the server to connect to `host:port` on our
     * behalf and pipe the bytes back (RFC 4254 section 7.2). This is the `-L`-style
     * reach-through used to tunnel to services behind an SSH bastion.
     */
    openDirectTcpip(host: string, port: number, originIp?: string, originPort?: number): Promise<SshChannel>;
    close(): Promise<void>;
}
//# sourceMappingURL=connection.d.ts.map