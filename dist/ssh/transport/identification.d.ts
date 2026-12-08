import type { FramedReader, FramedWriter } from '../../core/framing.js';
/** Sends our identification line and returns its bytes (V_C, without CRLF). */
export declare function sendIdentification(writer: FramedWriter): Promise<Uint8Array>;
/**
 * Reads the server identification line (V_S), skipping any preamble lines the server may
 * send before the `SSH-` line.
 *
 * @param reader - The transport reader.
 * @returns The server identification bytes (no CRLF).
 * @throws {ProtocolError} If no valid `SSH-2.0`/`SSH-1.99` line arrives.
 * @since 1.0.0
 */
export declare function readIdentification(reader: FramedReader): Promise<Uint8Array>;
//# sourceMappingURL=identification.d.ts.map