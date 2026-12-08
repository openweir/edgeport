/**
 * @fileoverview SIP-over-TCP framing: read and write whole SIP messages on a core socket.
 *
 * SIP over a stream transport delimits a message by the blank line after its headers, then
 * reads exactly `Content-Length` body octets (RFC 3261 §7.5). This module frames that off the
 * buffered {@link import('../core/index.js').FramedReader}: it reads the header block up to `CRLFCRLF`,
 * parses it, then pulls the body. It also tolerates the RFC 5626 keep-alive whitespace
 * (a lone `CRLF` "pong" or a `CRLFCRLF` "ping") that can appear between messages.
 *
 * @author Gregory Mitchell
 * @since 1.0.3
 */
import { type FramedReader, type FramedWriter } from '../core/index.js';
import { type SipMessage } from './message.js';
/**
 * Reads one complete SIP message off a framed reader, or `null` at end of stream.
 *
 * Reads the header block up to the blank-line separator, parses it to learn `Content-Length`,
 * then reads the body. Leading keep-alive `CRLF`s between messages are skipped.
 *
 * @param reader - The buffered socket reader.
 * @param timeoutMs - Optional per-read deadline.
 * @returns The parsed message, or `null` if the peer closed the connection.
 * @throws {ProtocolError} If a header block is malformed.
 * @throws {TimeoutError} If `timeoutMs` elapses.
 * @since 1.0.3
 */
export declare function readMessage(reader: FramedReader, timeoutMs?: number): Promise<SipMessage | null>;
/**
 * Serializes and writes one SIP message.
 *
 * @param writer - The socket writer.
 * @param msg - The message to send.
 * @returns Resolves once the bytes are written.
 * @since 1.0.3
 */
export declare function writeMessage(writer: FramedWriter, msg: SipMessage): Promise<void>;
/**
 * Writes an RFC 5626 keep-alive ping (`CRLFCRLF`) to the flow.
 *
 * @param writer - The socket writer.
 * @returns Resolves once the ping is written.
 * @since 1.0.3
 */
export declare function writePing(writer: FramedWriter): Promise<void>;
/**
 * Writes an RFC 5626 keep-alive pong (`CRLF`) in response to a ping.
 *
 * @param writer - The socket writer.
 * @returns Resolves once the pong is written.
 * @since 1.0.3
 */
export declare function writePong(writer: FramedWriter): Promise<void>;
//# sourceMappingURL=transport.d.ts.map