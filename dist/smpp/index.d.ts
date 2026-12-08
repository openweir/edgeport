import { type DeliveryReceipt, type Tlv } from './pdu.js';
export * from './pdu.js';
/** How an ESME binds to the SMSC: send-only, receive-only, or bidirectional. */
export type BindMode = 'transmitter' | 'receiver' | 'transceiver';
/**
 * A scheduler for the keep-alive timer, matching the shape of the global timer functions.
 *
 * Injected through the internal entry point so a unit test can drive the `enquire_link`
 * interval with a fake clock. Defaults to `globalThis.setInterval` / `clearInterval`.
 *
 * @since 1.0.3
 */
export interface SmppScheduler {
    /** Schedules `fn` to run every `ms` milliseconds; returns a handle for {@link clear}. */
    set(fn: () => void, ms: number): unknown;
    /** Cancels a timer created by {@link set}. */
    clear(handle: unknown): void;
}
/**
 * Options for {@link connect}.
 *
 * @since 1.0.3
 */
export interface SmppConnectOptions {
    /** SMSC hostname (also used for TLS certificate validation). */
    hostname: string;
    /** TCP port; defaults to 2775. */
    port?: number;
    /**
     * Transport security:
     * - `'off'` (default): plaintext TCP.
     * - `'implicit'`: TLS from the first byte (typically port 3550 / a carrier-specified port).
     *
     * SMPP has no in-band STARTTLS, so only plaintext and implicit TLS are offered.
     */
    tls?: 'off' | 'implicit';
    /** The ESME system id used to bind. */
    systemId: string;
    /** The bind password. */
    password?: string;
    /** The ESME system type (e.g. `'SMPP'`); usually left empty. */
    systemType?: string;
    /** Bind mode; defaults to `'transceiver'` (send and receive over one session). */
    bindMode?: BindMode;
    /** The ESME address Type-of-Number; defaults to unknown. */
    addrTon?: number;
    /** The ESME address Numbering-Plan-Indicator; defaults to unknown. */
    addrNpi?: number;
    /** The address range the ESME serves; usually empty. */
    addressRange?: string;
    /** The interface version to advertise; defaults to 0x34 (v3.4). */
    interfaceVersion?: number;
    /** Keep-alive `enquire_link` interval in seconds (default 30); 0 disables it. */
    enquireLinkSeconds?: number;
    /** Per-response read deadline in milliseconds. */
    timeoutMs?: number;
    /** Optional timer override for the keep-alive loop (mainly for testing). */
    scheduler?: SmppScheduler;
}
/**
 * Options for {@link SmppSession.submit}.
 *
 * @since 1.0.3
 */
export interface SubmitOptions {
    /** Source address (the sender id or MSISDN). */
    source?: string;
    /** Source address Type-of-Number; defaults to {@link Ton.International}. */
    sourceTon?: number;
    /** Source address Numbering-Plan-Indicator; defaults to {@link Npi.Isdn}. */
    sourceNpi?: number;
    /** Destination address (the recipient MSISDN). */
    destination: string;
    /** Destination address Type-of-Number; defaults to {@link Ton.International}. */
    destTon?: number;
    /** Destination address Numbering-Plan-Indicator; defaults to {@link Npi.Isdn}. */
    destNpi?: number;
    /**
     * The message body. A string is encoded per `dataCoding` (ASCII/Latin-1 for the default
     * coding, UTF-16BE for {@link DataCoding.Ucs2}); pass a `Uint8Array` for full control.
     */
    message: string | Uint8Array;
    /** The `data_coding` byte; defaults to {@link DataCoding.Default}. */
    dataCoding?: number;
    /** The `esm_class` byte; defaults to 0. */
    esmClass?: number;
    /**
     * Request an SMSC delivery receipt. `true` sets `registered_delivery` to 1; pass a number
     * for finer control over the flag bits.
     */
    registeredDelivery?: boolean | number;
    /** The `service_type`; usually empty. */
    serviceType?: string;
    /** The `priority_flag`; defaults to 0. */
    priorityFlag?: number;
    /** The `validity_period` (empty for the SMSC default). */
    validityPeriod?: string;
    /** The `schedule_delivery_time` (empty for immediate). */
    scheduleDeliveryTime?: string;
    /** Extra optional parameters (TLVs) appended to the PDU. */
    tlvs?: Tlv[];
}
/**
 * An inbound message from the SMSC, yielded by {@link SmppSession.messages}.
 *
 * A `deliver_sm` carries either a mobile-originated message (`esm_class` 0) or an SMSC
 * delivery receipt (`esm_class` has the {@link ESM_DELIVERY_RECEIPT} bit). Check
 * {@link isDeliveryReceipt} and use {@link receipt} to parse the receipt fields.
 *
 * @since 1.0.3
 */
export interface SmppDeliverMessage {
    /** Source address of the inbound message. */
    source: string;
    /** Destination address of the inbound message. */
    destination: string;
    /** The `data_coding` the message was delivered with. */
    dataCoding: number;
    /** The raw `esm_class` byte. */
    esmClass: number;
    /** The raw message body octets. */
    payload: Uint8Array;
    /** Whether the `esm_class` flags this as an SMSC delivery receipt. */
    isDeliveryReceipt: boolean;
    /** The `sequence_number` of the `deliver_sm` (already acknowledged by the session). */
    sequence: number;
    /** Any optional parameters (TLVs) carried on the PDU. */
    tlvs: Tlv[];
    /**
     * Decodes the payload as text (UTF-16BE for UCS2, otherwise UTF-8/Latin-1).
     *
     * @returns The decoded message body.
     */
    text(): string;
    /**
     * Parses the payload as an SMSC delivery receipt.
     *
     * Only meaningful when {@link isDeliveryReceipt} is true, but it runs the tolerant parser
     * regardless, so a non-receipt body simply yields an object of undefined fields.
     *
     * @returns The parsed delivery-receipt fields.
     */
    receipt(): DeliveryReceipt;
}
/**
 * A live SMPP session over a single bound transport.
 *
 * Obtain one from {@link connect}. A background pump reads PDUs and routes them, so a
 * submission's response, inbound deliveries, and the keep-alive exchange can all be in flight
 * at once. It is an `AsyncDisposable`, so `await using` unbinds and closes it cleanly.
 *
 * @since 1.0.3
 */
export interface SmppSession extends AsyncDisposable {
    /** The SMSC's system id, as returned in the bind response. */
    readonly systemId: string;
    /** The mode this session bound with. */
    readonly bindMode: BindMode;
    /**
     * Submits a short message and resolves with the SMSC-assigned message id.
     *
     * Sends `submit_sm` and awaits its `submit_sm_resp`. A message body larger than 254 octets
     * is carried in a `message_payload` TLV automatically. Only valid on a transmitter or
     * transceiver bind.
     *
     * @param opts - Source/destination addresses, the body, and delivery options.
     * @returns The `message_id` assigned by the SMSC.
     * @throws {ProtocolError} If the bind is receive-only, or the SMSC rejects the submission.
     * @throws {TimeoutError} If no response arrives within the configured deadline.
     * @throws {ConnectionError} If the session is closed.
     */
    submit(opts: SubmitOptions): Promise<string>;
    /**
     * Returns an async iterable of inbound {@link SmppDeliverMessage}s (MO messages and delivery
     * receipts). Iterate it with `for await`; it ends when the session closes or the SMSC
     * unbinds. Intended for a single consumer.
     *
     * @returns The delivery stream.
     */
    messages(): AsyncIterable<SmppDeliverMessage>;
    /**
     * Sends an `enquire_link` and awaits its response (an explicit liveness check on top of the
     * automatic keep-alive).
     *
     * @returns Resolves once the `enquire_link_resp` arrives.
     * @throws {TimeoutError} If no response arrives within the configured deadline.
     * @throws {ConnectionError} If the session is closed.
     */
    enquireLink(): Promise<void>;
    /**
     * Sends `unbind` and awaits `unbind_resp` (best-effort), without closing the socket.
     *
     * @returns Resolves once the unbind round-trip completes or fails.
     */
    unbind(): Promise<void>;
    /** Sends a best-effort `unbind` and closes the underlying socket. */
    close(): Promise<void>;
}
/**
 * Connects to an SMSC over TCP, binds as an ESME, and returns a live session.
 *
 * Dials the core transport (implicit TLS when `tls: 'implicit'`, otherwise plaintext), binds in
 * the requested mode, and waits for the bind response so an auth failure surfaces here. A
 * background pump then correlates responses and routes inbound `deliver_sm`s to
 * {@link SmppSession.messages}.
 *
 * @param opts - Connection and bind options.
 * @returns The live session.
 * @throws {AuthError} If the SMSC rejects the credentials.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If the SMSC speaks the protocol incorrectly.
 * @since 1.0.3
 *
 * @example
 * ```typescript
 * import { connect, DataCoding } from 'edgeport/smpp';
 *
 * await using smpp = await connect({
 * 	hostname: 'smsc.example.com',
 * 	systemId: 'esme',
 * 	password: env.SMPP_PW,
 * 	bindMode: 'transceiver'
 * });
 *
 * const id = await smpp.submit({
 * 	source: 'EDGEPORT',
 * 	destination: '12065550111',
 * 	message: 'hello from a Worker',
 * 	registeredDelivery: true
 * });
 *
 * for await (const inbound of smpp.messages()) {
 * 	if (inbound.isDeliveryReceipt) {
 * 		const r = inbound.receipt();
 * 		if (r.id === id && r.stat === 'DELIVRD') break;
 * 	}
 * }
 * ```
 */
export declare function connect(opts: SmppConnectOptions): Promise<SmppSession>;
/**
 * Sends a single message in one call: bind, submit, unbind.
 *
 * A convenience wrapper over {@link connect} + {@link SmppSession.submit} for the fire-once
 * case; it binds as a transmitter by default (override with `bindMode`). The session is always
 * closed, even if the submission throws.
 *
 * @param opts - Connection/bind options merged with the submission fields.
 * @returns The SMSC-assigned `message_id`.
 * @throws {AuthError} If the SMSC rejects the credentials.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If the SMSC rejects the submission.
 * @since 1.0.3
 *
 * @example
 * ```typescript
 * import { sendMessage } from 'edgeport/smpp';
 *
 * const id = await sendMessage({
 * 	hostname: 'smsc.example.com',
 * 	systemId: 'esme',
 * 	password: env.SMPP_PW,
 * 	source: 'EDGEPORT',
 * 	destination: '12065550111',
 * 	message: 'one-shot SMS from the edge'
 * });
 * ```
 */
export declare function sendMessage(opts: SmppConnectOptions & SubmitOptions): Promise<string>;
//# sourceMappingURL=index.d.ts.map