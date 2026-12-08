/** Length of the fixed SMPP PDU header in octets. */
export declare const HEADER_LENGTH = 16;
/** The `interface_version` byte advertised for SMPP v3.4. */
export declare const INTERFACE_VERSION_34 = 52;
/** Largest PDU this codec will accept, guarding against a bogus `command_length`. */
export declare const MAX_PDU_LENGTH = 131072;
/** `short_message` is a single length-prefixed octet string, so it caps at 254 usable octets. */
export declare const MAX_SHORT_MESSAGE = 254;
/**
 * SMPP `command_id` values (v3.4), as carried in bytes 4-7 of the header.
 *
 * Response ids are the request id with the high bit set (`0x80000000 | request`). The codec
 * switches on these to choose an encoder or decoder, so they double as a stable tag for
 * decoded PDUs.
 *
 * @since 1.0.3
 */
export declare enum Command {
    /** Negative acknowledgement to an unparseable or unsupported PDU. */
    GenericNack = 2147483648,
    /** Bind as a receiver (inbound only). */
    BindReceiver = 1,
    /** Response to {@link Command.BindReceiver}. */
    BindReceiverResp = 2147483649,
    /** Bind as a transmitter (outbound only). */
    BindTransmitter = 2,
    /** Response to {@link Command.BindTransmitter}. */
    BindTransmitterResp = 2147483650,
    /** Query the state of a previously submitted message. */
    QuerySm = 3,
    /** Response to {@link Command.QuerySm}. */
    QuerySmResp = 2147483651,
    /** Submit a short message for delivery. */
    SubmitSm = 4,
    /** Response to {@link Command.SubmitSm}, carrying the assigned `message_id`. */
    SubmitSmResp = 2147483652,
    /** An inbound message or delivery receipt from the SMSC. */
    DeliverSm = 5,
    /** Response the ESME must send for each {@link Command.DeliverSm}. */
    DeliverSmResp = 2147483653,
    /** Request to unbind and close the session. */
    Unbind = 6,
    /** Response to {@link Command.Unbind}. */
    UnbindResp = 2147483654,
    /** Bind as a transceiver (inbound and outbound over one session). */
    BindTransceiver = 9,
    /** Response to {@link Command.BindTransceiver}. */
    BindTransceiverResp = 2147483657,
    /** Keep-alive request; either peer may send it. */
    EnquireLink = 21,
    /** Response to {@link Command.EnquireLink}. */
    EnquireLinkResp = 2147483669
}
/**
 * SMPP `command_status` values (v3.4), the subset edgeport surfaces.
 *
 * `ESME_ROK` (0) is success; any other value in a response indicates the SMSC rejected the
 * request. The bind-related password / system-id / bind-failed codes map to an `AuthError`
 * in the session layer; the rest map to a `ProtocolError`.
 *
 * @since 1.0.3
 */
export declare enum CommandStatus {
    /** No error. */
    ESME_ROK = 0,
    /** Message length is invalid. */
    ESME_RINVMSGLEN = 1,
    /** Command length is invalid. */
    ESME_RINVCMDLEN = 2,
    /** Invalid command id. */
    ESME_RINVCMDID = 3,
    /** Incorrect bind status for the given command. */
    ESME_RINVBNDSTS = 4,
    /** ESME is already bound. */
    ESME_RALYBND = 5,
    /** System error. */
    ESME_RSYSERR = 8,
    /** Invalid source address. */
    ESME_RINVSRCADR = 10,
    /** Invalid destination address. */
    ESME_RINVDSTADR = 11,
    /** Bind failed. */
    ESME_RBINDFAIL = 13,
    /** Invalid password. */
    ESME_RINVPASWD = 14,
    /** Invalid system id. */
    ESME_RINVSYSID = 15,
    /** submit_sm or submit_multi failed. */
    ESME_RSUBMITFAIL = 69,
    /** Throttling error (ESME exceeded its allowed message rate). */
    ESME_RTHROTTLED = 88,
    /** Unknown error. */
    ESME_RUNKNOWNERR = 255
}
/**
 * Type-of-Number (`ton`) values for SMPP addresses.
 *
 * @since 1.0.3
 */
export declare enum Ton {
    /** Unknown. */
    Unknown = 0,
    /** International (e.g. a full `+CC...` MSISDN). */
    International = 1,
    /** National. */
    National = 2,
    /** Network-specific. */
    NetworkSpecific = 3,
    /** Subscriber number. */
    Subscriber = 4,
    /** Alphanumeric (an 11-char sender id; requires NPI unknown). */
    Alphanumeric = 5,
    /** Abbreviated. */
    Abbreviated = 6
}
/**
 * Numbering-Plan-Indicator (`npi`) values for SMPP addresses.
 *
 * @since 1.0.3
 */
export declare enum Npi {
    /** Unknown. */
    Unknown = 0,
    /** ISDN (E.163/E.164), the usual choice for phone numbers. */
    Isdn = 1,
    /** Data (X.121). */
    Data = 3,
    /** Telex (F.69). */
    Telex = 4,
    /** Land mobile (E.212). */
    LandMobile = 6,
    /** National. */
    National = 8,
    /** Private. */
    Private = 9
}
/**
 * `data_coding` values for the message body.
 *
 * @since 1.0.3
 */
export declare enum DataCoding {
    /** SMSC default alphabet (usually GSM 03.38 7-bit); ASCII text is safe here. */
    Default = 0,
    /** IA5 (CCITT T.50) / ASCII. */
    Ia5 = 1,
    /** Latin-1 (ISO-8859-1). */
    Latin1 = 3,
    /** JIS. */
    Jis = 5,
    /** Cyrillic (ISO-8859-5). */
    Cyrillic = 6,
    /** Latin/Hebrew (ISO-8859-8). */
    LatinHebrew = 7,
    /** UCS2 (UTF-16 big-endian), for arbitrary Unicode text. */
    Ucs2 = 8
}
/** `esm_class` bit indicating the `short_message` carries an SMSC delivery receipt. */
export declare const ESM_DELIVERY_RECEIPT = 4;
/**
 * Common optional-parameter (TLV) tags used by the session layer.
 *
 * @since 1.0.3
 */
export declare enum Tag {
    /** Full message body, used when it does not fit in `short_message`. */
    MessagePayload = 1060,
    /** The `message_id` a delivery receipt refers to. */
    ReceiptedMessageId = 30,
    /** The final state of a message referenced by a delivery receipt. */
    MessageState = 1063,
    /** The SMSC's supported interface version, returned in a bind response. */
    ScInterfaceVersion = 528
}
/** One SMPP optional parameter (TLV): a 16-bit tag and its raw value bytes. */
export interface Tlv {
    /** The parameter tag (see {@link Tag}). */
    tag: number;
    /** The raw value bytes. */
    value: Uint8Array;
}
/** The decoded 16-byte PDU header. */
export interface PduHeader {
    /** Total PDU length in octets, including the header. */
    commandLength: number;
    /** The `command_id`. */
    command: number;
    /** The `command_status` (0 = success). */
    status: number;
    /** The `sequence_number` correlating a request with its response. */
    sequence: number;
}
/** Shared body shape for `submit_sm` and `deliver_sm` (identical layouts). */
export interface SmBody {
    /** The `service_type` (usually empty). */
    serviceType: string;
    /** Source address Type-of-Number. */
    sourceAddrTon: number;
    /** Source address Numbering-Plan-Indicator. */
    sourceAddrNpi: number;
    /** Source address. */
    sourceAddr: string;
    /** Destination address Type-of-Number. */
    destAddrTon: number;
    /** Destination address Numbering-Plan-Indicator. */
    destAddrNpi: number;
    /** Destination address. */
    destinationAddr: string;
    /** The `esm_class` flags byte. */
    esmClass: number;
    /** The `protocol_id`. */
    protocolId: number;
    /** The `priority_flag`. */
    priorityFlag: number;
    /** The `schedule_delivery_time` (empty for immediate). */
    scheduleDeliveryTime: string;
    /** The `validity_period` (empty for the SMSC default). */
    validityPeriod: string;
    /** The `registered_delivery` flags byte. */
    registeredDelivery: number;
    /** The `replace_if_present_flag`. */
    replaceIfPresentFlag: number;
    /** The `data_coding` byte. */
    dataCoding: number;
    /** The `sm_default_msg_id`. */
    smDefaultMsgId: number;
    /** The message body octets (may be empty when carried in a `message_payload` TLV). */
    shortMessage: Uint8Array;
    /** Any optional parameters that followed the mandatory body. */
    tlvs: Tlv[];
}
/**
 * A decoded SMPP PDU as a tag-on-`command` discriminated union.
 *
 * {@link decodePdu} returns one of these; branch on `command` (a {@link Command}) to read the
 * command-specific fields. The header fields (`commandLength`, `status`, `sequence`) are
 * spread onto every member.
 *
 * @since 1.0.3
 */
export type DecodedPdu = (PduHeader & {
    command: Command.BindTransmitterResp | Command.BindReceiverResp | Command.BindTransceiverResp;
    /** The SMSC's system id echoed back in the bind response. */
    systemId: string;
    /** Optional parameters (e.g. `sc_interface_version`). */
    tlvs: Tlv[];
}) | (PduHeader & {
    command: Command.SubmitSmResp;
    /** The SMSC-assigned message id (empty on a non-zero status). */
    messageId: string;
}) | (PduHeader & {
    command: Command.SubmitSm;
} & SmBody) | (PduHeader & {
    command: Command.DeliverSm;
} & SmBody) | (PduHeader & {
    command: Command.DeliverSmResp;
    /** The message id echoed back (usually empty). */
    messageId: string;
}) | (PduHeader & {
    command: Command.EnquireLink;
}) | (PduHeader & {
    command: Command.EnquireLinkResp;
}) | (PduHeader & {
    command: Command.Unbind;
}) | (PduHeader & {
    command: Command.UnbindResp;
}) | (PduHeader & {
    command: Command.GenericNack;
});
/** A decoded `submit_sm` or `deliver_sm` PDU: the header plus the shared message body. */
export type SmPdu = PduHeader & {
    command: Command.SubmitSm | Command.DeliverSm;
} & SmBody;
/**
 * Encodes one optional parameter (TLV): a big-endian tag, a big-endian length, then the value.
 *
 * @param tlv - The tag and value to encode.
 * @returns The encoded TLV bytes.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { encodeTlv, Tag } from 'edgeport/smpp';
 *
 * const bytes = encodeTlv({ tag: Tag.MessagePayload, value: new TextEncoder().encode('hi') });
 * ```
 */
export declare function encodeTlv(tlv: Tlv): Uint8Array;
/**
 * Wraps a command body in the 16-byte SMPP header.
 *
 * Computes `command_length` from the body, then writes the four big-endian header words
 * followed by the body.
 *
 * @param command - The `command_id`.
 * @param status - The `command_status` (0 for a request).
 * @param sequence - The `sequence_number`.
 * @param body - The already-encoded command body (empty for header-only PDUs).
 * @returns The complete PDU bytes.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { encodePdu, Command } from 'edgeport/smpp';
 *
 * const enquireLink = encodePdu(Command.EnquireLink, 0, 1, new Uint8Array(0));
 * ```
 */
export declare function encodePdu(command: number, status: number, sequence: number, body: Uint8Array): Uint8Array;
/** Parameters for a bind PDU. */
export interface BindParams {
    /** The ESME system id (max 15 chars + NUL). */
    systemId: string;
    /** The bind password (max 8 chars + NUL). */
    password?: string;
    /** The ESME system type (max 12 chars + NUL). */
    systemType?: string;
    /** The advertised interface version; defaults to 0x34 (v3.4). */
    interfaceVersion?: number;
    /** The ESME address Type-of-Number. */
    addrTon?: number;
    /** The ESME address Numbering-Plan-Indicator. */
    addrNpi?: number;
    /** The address range the ESME serves (usually empty). */
    addressRange?: string;
}
/**
 * Encodes a bind PDU (`bind_transmitter`, `bind_receiver`, or `bind_transceiver`).
 *
 * The three bind commands share one body layout, so `command` selects which one is written.
 *
 * @param command - One of {@link Command.BindTransmitter}, {@link Command.BindReceiver}, or
 *   {@link Command.BindTransceiver}.
 * @param sequence - The `sequence_number`.
 * @param params - The system id, password, and address fields.
 * @returns The complete bind PDU bytes.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { encodeBind, Command } from 'edgeport/smpp';
 *
 * const bytes = encodeBind(Command.BindTransceiver, 1, { systemId: 'esme', password: 'secret' });
 * ```
 */
export declare function encodeBind(command: number, sequence: number, params: BindParams): Uint8Array;
/** Parameters for a `submit_sm` PDU. */
export interface SubmitSmParams {
    /** The `service_type` (usually empty). */
    serviceType?: string;
    /** Source address Type-of-Number. */
    sourceAddrTon?: number;
    /** Source address Numbering-Plan-Indicator. */
    sourceAddrNpi?: number;
    /** Source address (the sender). */
    sourceAddr?: string;
    /** Destination address Type-of-Number. */
    destAddrTon?: number;
    /** Destination address Numbering-Plan-Indicator. */
    destAddrNpi?: number;
    /** Destination address (the recipient MSISDN). */
    destinationAddr: string;
    /** The `esm_class` flags byte. */
    esmClass?: number;
    /** The `protocol_id`. */
    protocolId?: number;
    /** The `priority_flag`. */
    priorityFlag?: number;
    /** The `schedule_delivery_time` (empty for immediate). */
    scheduleDeliveryTime?: string;
    /** The `validity_period` (empty for the SMSC default). */
    validityPeriod?: string;
    /** The `registered_delivery` flags byte (1 requests a delivery receipt). */
    registeredDelivery?: number;
    /** The `replace_if_present_flag`. */
    replaceIfPresentFlag?: number;
    /** The `data_coding` byte. */
    dataCoding?: number;
    /** The `sm_default_msg_id`. */
    smDefaultMsgId?: number;
    /** The message body octets (max 254; use a `message_payload` TLV for more). */
    shortMessage?: Uint8Array;
    /** Optional parameters appended after the mandatory body. */
    tlvs?: Tlv[];
}
/**
 * Encodes a `submit_sm` PDU.
 *
 * Writes the full mandatory body in spec order, prefixing `short_message` with its length
 * byte, then appends any TLVs. A body longer than {@link MAX_SHORT_MESSAGE} is rejected; the
 * session layer moves oversized messages into a `message_payload` TLV instead.
 *
 * @param sequence - The `sequence_number`.
 * @param params - The addresses, flags, and message body.
 * @returns The complete `submit_sm` PDU bytes.
 * @throws {ProtocolError} If `shortMessage` exceeds {@link MAX_SHORT_MESSAGE} octets.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { encodeSubmitSm } from 'edgeport/smpp';
 *
 * const bytes = encodeSubmitSm(2, {
 * 	sourceAddr: '12065550100',
 * 	destinationAddr: '12065550111',
 * 	shortMessage: new TextEncoder().encode('hello')
 * });
 * ```
 */
export declare function encodeSubmitSm(sequence: number, params: SubmitSmParams): Uint8Array;
/**
 * Encodes a `deliver_sm_resp` PDU (the ESME's acknowledgement of an inbound `deliver_sm`).
 *
 * @param sequence - The `sequence_number` of the `deliver_sm` being acknowledged.
 * @param status - The `command_status`; defaults to `ESME_ROK`.
 * @returns The complete `deliver_sm_resp` PDU bytes.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { encodeDeliverSmResp } from 'edgeport/smpp';
 *
 * const bytes = encodeDeliverSmResp(7);
 * ```
 */
export declare function encodeDeliverSmResp(sequence: number, status?: CommandStatus): Uint8Array;
/**
 * Encodes a header-only PDU (`enquire_link`, `enquire_link_resp`, `unbind`, `unbind_resp`).
 *
 * @param command - The `command_id` of the empty-body PDU.
 * @param sequence - The `sequence_number`.
 * @param status - The `command_status`; defaults to `ESME_ROK`.
 * @returns The complete PDU bytes.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { encodeEmpty, Command } from 'edgeport/smpp';
 *
 * const enquire = encodeEmpty(Command.EnquireLink, 5);
 * ```
 */
export declare function encodeEmpty(command: number, sequence: number, status?: CommandStatus): Uint8Array;
/**
 * Encodes a `generic_nack` PDU.
 *
 * @param sequence - The `sequence_number` of the offending PDU (or 0 if unknown).
 * @param status - The `command_status` explaining the rejection.
 * @returns The complete `generic_nack` PDU bytes.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { encodeGenericNack, CommandStatus } from 'edgeport/smpp';
 *
 * const bytes = encodeGenericNack(9, CommandStatus.ESME_RINVCMDID);
 * ```
 */
export declare function encodeGenericNack(sequence: number, status: number): Uint8Array;
/**
 * Reads the four header words of a framed PDU without decoding its body.
 *
 * Useful when the body will be discarded (an unsupported command) but the `sequence_number`
 * is still needed to answer with a `generic_nack`.
 *
 * @param bytes - A buffer beginning with a complete PDU at offset 0.
 * @returns The decoded header.
 * @throws {ProtocolError} If the buffer is shorter than the 16-byte header.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { decodeHeader } from 'edgeport/smpp';
 *
 * const header = decodeHeader(pduBytes);
 * console.log(header.command, header.sequence);
 * ```
 */
export declare function decodeHeader(bytes: Uint8Array): PduHeader;
/**
 * Decodes one complete, already-framed SMPP PDU.
 *
 * Reads the header, then dispatches on `command_id` to parse the body, returning a
 * {@link DecodedPdu} discriminated on `command`. The buffer must hold exactly one PDU whose
 * `command_length` matches its size. Commands an ESME never has to parse the body of are
 * rejected with a {@link ProtocolError} so the session can answer them with a `generic_nack`.
 *
 * @param bytes - A buffer beginning with a single complete PDU.
 * @returns The decoded PDU.
 * @throws {ProtocolError} If the header is malformed or the command is unsupported.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { decodePdu, Command } from 'edgeport/smpp';
 *
 * const pdu = decodePdu(respBytes);
 * if (pdu.command === Command.SubmitSmResp) console.log(pdu.messageId);
 * ```
 */
export declare function decodePdu(bytes: Uint8Array): DecodedPdu;
/**
 * A parsed SMSC delivery receipt, extracted from a `deliver_sm` `short_message`.
 *
 * Delivery receipts use a loosely standardized `key:value` text format; every field is
 * optional here because SMSCs vary. See {@link parseDeliveryReceipt}.
 *
 * @since 1.0.3
 */
export interface DeliveryReceipt {
    /** The `message_id` of the original `submit_sm` this receipt is for. */
    id?: string;
    /** Number of messages submitted (`sub`). */
    sub?: string;
    /** Number of messages delivered (`dlvrd`). */
    dlvrd?: string;
    /** The submit date (`submit date`), in the SMSC's `YYMMDDhhmm` format. */
    submitDate?: string;
    /** The done date (`done date`), in the SMSC's `YYMMDDhhmm` format. */
    doneDate?: string;
    /** The final message state (`stat`), e.g. `DELIVRD`, `EXPIRED`, `UNDELIV`. */
    stat?: string;
    /** The network error code (`err`). */
    err?: string;
    /** The leading bytes of the original message (`text` / `Text`). */
    text?: string;
}
/**
 * Parses an SMSC delivery-receipt `short_message` into its fields.
 *
 * Delivery receipts follow the de-facto format
 * `id:IIII sub:SSS dlvrd:DDD submit date:YYMMDDhhmm done date:YYMMDDhhmm stat:DDDDDDD err:E text:....`.
 * Parsing is tolerant: keys are matched case-insensitively, spacing is flexible, and any
 * missing field is simply left undefined. Only meaningful when the `deliver_sm`'s `esm_class`
 * has the {@link ESM_DELIVERY_RECEIPT} bit set.
 *
 * @param text - The decoded `short_message` text of a delivery receipt.
 * @returns The parsed fields.
 * @since 1.0.3
 * @example
 * ```typescript
 * import { parseDeliveryReceipt } from 'edgeport/smpp';
 *
 * const r = parseDeliveryReceipt('id:abc123 sub:001 dlvrd:001 stat:DELIVRD err:000 text:hello');
 * console.log(r.id, r.stat); // "abc123" "DELIVRD"
 * ```
 */
export declare function parseDeliveryReceipt(text: string): DeliveryReceipt;
//# sourceMappingURL=pdu.d.ts.map