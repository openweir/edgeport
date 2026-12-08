/** Options for {@link connect}. */
export interface WsConnectOptions {
    /** Subprotocols to offer; sent as the `Sec-WebSocket-Protocol` header. */
    protocols?: string[];
    /** Extra request headers merged into the upgrade `fetch`. */
    headers?: Record<string, string>;
}
/**
 * A single inbound WebSocket message.
 *
 * Text frames arrive as `{ type: 'text' }` with a string payload; binary frames arrive as
 * `{ type: 'binary' }` with a {@link Uint8Array} payload. Branch on `type` before reading
 * `data`.
 *
 * @since 1.0.0
 */
export type WsMessage = {
    type: 'text';
    data: string;
    /**
     * Returns the message as text (the identity for a text frame).
     *
     * Present on both frame types so `msg.text()` works without branching on `type`.
     *
     * @returns The text payload.
     * @since 1.0.4
     */
    text(): string;
    /**
     * Parses the text payload as JSON.
     *
     * @typeParam T - The expected shape of the decoded value.
     * @returns The parsed value.
     * @throws {ProtocolError} If the text is not valid JSON.
     * @since 1.0.2
     */
    json<T = unknown>(): T;
} | {
    type: 'binary';
    data: Uint8Array;
    /**
     * Decodes the binary payload as UTF-8 text.
     *
     * Present on both frame types so `msg.text()` works without branching on `type` - handy
     * for servers that send JSON or text over binary frames.
     *
     * @returns The payload decoded as UTF-8.
     * @since 1.0.4
     */
    text(): string;
    /**
     * Decodes the binary payload as UTF-8 and parses it as JSON.
     *
     * @typeParam T - The expected shape of the decoded value.
     * @returns The parsed value.
     * @throws {ProtocolError} If the decoded payload is not valid JSON.
     * @since 1.0.4
     */
    json<T = unknown>(): T;
};
/**
 * A live WebSocket connection.
 *
 * Async-iterate it to receive messages in arrival order; the iteration ends when the peer
 * closes the socket. It is an `AsyncDisposable`, so `await using` closes it on scope exit.
 *
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { connect } from 'edgeport/ws';
 *
 * await using ws = await connect('wss://echo.example.com');
 * ws.send('hello');
 * for await (const msg of ws) {
 * 	if (msg.type === 'text') console.log('text:', msg.data);
 * 	else console.log('binary bytes:', msg.data.length);
 * 	break;
 * }
 * ```
 */
export interface WsConnection extends AsyncDisposable, AsyncIterable<WsMessage> {
    /**
     * Sends a message to the peer.
     *
     * @param data - A string for a text frame, or bytes for a binary frame.
     */
    send(data: string | Uint8Array): void;
    /**
     * Serializes a value to JSON and sends it as a text frame.
     *
     * The value is `JSON.stringify`-ed and sent with {@link send}.
     *
     * @param value - The value to serialize and send.
     * @since 1.0.2
     */
    sendJson(value: unknown): void;
    /**
     * Closes the connection.
     *
     * @param code - Optional RFC 6455 close code (e.g. `1000`).
     * @param reason - Optional human-readable close reason.
     */
    close(code?: number, reason?: string): void;
    /** Resolves with the close code and reason once the peer's close frame arrives. */
    readonly closed: Promise<{
        code: number;
        reason: string;
    }>;
}
/**
 * Opens a WebSocket connection from a Cloudflare Worker.
 *
 * Performs the outbound client handshake with a `fetch` upgrade (the runtime handles the
 * wss TLS, RFC 6455 framing, and client masking), accepts the returned socket, then yields
 * a {@link WsConnection} you async-iterate for inbound messages. Offered subprotocols are
 * sent as a comma-joined `Sec-WebSocket-Protocol` header; any `opts.headers` are merged in.
 *
 * @param url - The `ws://` or `wss://` endpoint to dial.
 * @param opts - Optional subprotocols and extra request headers.
 * @returns The connected {@link WsConnection}.
 * @throws {ConnectionError} If the server does not complete the upgrade or `fetch` fails.
 * @since 1.0.0
 *
 * @example
 * ```typescript
 * import { connect } from 'edgeport/ws';
 *
 * const ws = await connect('wss://echo.example.com', { protocols: ['chat'] });
 * ws.send('ping');
 * for await (const msg of ws) {
 * 	if (msg.type === 'text') console.log('reply:', msg.data);
 * 	break;
 * }
 * ws.close(1000, 'done');
 * const { code } = await ws.closed;
 * console.log('closed with', code);
 * ```
 */
export declare function connect(url: string, opts?: WsConnectOptions): Promise<WsConnection>;
//# sourceMappingURL=index.d.ts.map