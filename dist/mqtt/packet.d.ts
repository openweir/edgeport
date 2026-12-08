/** The largest value a four-byte MQTT remaining-length varint can hold (`0xFF,0xFF,0xFF,0x7F`). */
export declare const MAX_REMAINING_LENGTH = 268435455;
/**
 * The MQTT control packet type, as carried in the high nibble of the fixed header.
 *
 * Each member's numeric value is the on-the-wire packet-type code. The codec switches on these
 * to choose an encoder or decoder, so they double as a stable, readable tag for callers.
 *
 * @since 1.0.0
 */
export declare enum PacketType {
    /** Client request to connect to a broker. */
    CONNECT = 1,
    /** Broker acknowledgement of a connect request. */
    CONNACK = 2,
    /** Publish message (either direction). */
    PUBLISH = 3,
    /** QoS 1 publish acknowledgement. */
    PUBACK = 4,
    /** QoS 2 publish received (part 1 of the QoS 2 handshake). */
    PUBREC = 5,
    /** QoS 2 publish release (part 2 of the QoS 2 handshake). */
    PUBREL = 6,
    /** QoS 2 publish complete (part 3 of the QoS 2 handshake). */
    PUBCOMP = 7,
    /** Client subscribe request. */
    SUBSCRIBE = 8,
    /** Broker subscribe acknowledgement. */
    SUBACK = 9,
    /** Client unsubscribe request. */
    UNSUBSCRIBE = 10,
    /** Broker unsubscribe acknowledgement. */
    UNSUBACK = 11,
    /** Keep-alive ping request. */
    PINGREQ = 12,
    /** Keep-alive ping response. */
    PINGRESP = 13,
    /** Graceful disconnect notification. */
    DISCONNECT = 14
}
/** Fields needed to build a CONNECT packet. */
export interface ConnectOptions {
    /** Client identifier; may be empty when the broker assigns one (requires `cleanSession`). */
    clientId: string;
    /** Keep-alive interval in seconds advertised to the broker (0 disables it). */
    keepAliveSeconds: number;
    /** Whether the broker should discard any prior session state for this client. */
    cleanSession: boolean;
    /** Optional username for credential auth. */
    username?: string;
    /** Optional password; encoded as bytes (a string is treated as UTF-8). */
    password?: string | Uint8Array;
    /** Optional Last Will and Testament the broker publishes if the client drops ungracefully. */
    will?: {
        topic: string;
        payload: string | Uint8Array;
        qos?: 0 | 1 | 2;
        retain?: boolean;
    };
}
/** Fields needed to build a PUBLISH packet. */
export interface PublishOptions {
    /** The topic the message is published to. */
    topic: string;
    /** The message body. */
    payload: Uint8Array;
    /** Quality-of-service level (0, 1, or 2). */
    qos: 0 | 1 | 2;
    /** Whether the broker should retain the message as the topic's last-known value. */
    retain?: boolean;
    /** Whether this is a redelivery of an earlier PUBLISH (the DUP flag). */
    dup?: boolean;
    /** Packet identifier; required for QoS 1 and 2, ignored for QoS 0. */
    packetId?: number;
}
/** One topic filter plus its requested maximum QoS, as carried in a SUBSCRIBE. */
export interface Subscription {
    /** The topic filter (may contain `+` / `#` wildcards). */
    topicFilter: string;
    /** The maximum QoS the client wants the broker to deliver at. */
    qos: 0 | 1 | 2;
}
/**
 * A decoded MQTT control packet, as a tag-on-`type` discriminated union.
 *
 * {@link decodePacket} returns one of these; branch on `type` (a {@link PacketType}) to read the
 * packet-specific fields. Packets with no body beyond the fixed header (PINGREQ, PINGRESP,
 * DISCONNECT) carry only their `type`.
 *
 * @since 1.0.0
 */
export type DecodedPacket = {
    type: PacketType.CONNECT;
    protocolName: string;
    protocolLevel: number;
    cleanSession: boolean;
    keepAliveSeconds: number;
    clientId: string;
    username?: string;
    password?: Uint8Array;
} | {
    type: PacketType.CONNACK;
    sessionPresent: boolean;
    returnCode: number;
} | {
    type: PacketType.PUBLISH;
    topic: string;
    payload: Uint8Array;
    qos: 0 | 1 | 2;
    retain: boolean;
    dup: boolean;
    packetId?: number;
} | {
    type: PacketType.PUBACK;
    packetId: number;
} | {
    type: PacketType.PUBREC;
    packetId: number;
} | {
    type: PacketType.PUBREL;
    packetId: number;
} | {
    type: PacketType.PUBCOMP;
    packetId: number;
} | {
    type: PacketType.SUBSCRIBE;
    packetId: number;
    subscriptions: Subscription[];
} | {
    type: PacketType.SUBACK;
    packetId: number;
    returnCodes: number[];
} | {
    type: PacketType.UNSUBSCRIBE;
    packetId: number;
    topicFilters: string[];
} | {
    type: PacketType.UNSUBACK;
    packetId: number;
} | {
    type: PacketType.PINGREQ;
} | {
    type: PacketType.PINGRESP;
} | {
    type: PacketType.DISCONNECT;
};
/**
 * Encodes an MQTT remaining-length value as a 1-4 byte varint.
 *
 * MQTT uses a base-128 varint with the high bit of each byte signalling continuation, capping the
 * value at {@link MAX_REMAINING_LENGTH}. This is the length prefix on every fixed header and is
 * the most error-prone part of the wire format, so it lives in its own well-tested function.
 *
 * @param value - A non-negative integer no larger than {@link MAX_REMAINING_LENGTH}.
 * @returns The encoded bytes (1-4 of them).
 * @throws {ProtocolError} If `value` is negative or exceeds the maximum.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { encodeRemainingLength } from 'edgeport/mqtt';
 *
 * encodeRemainingLength(0); // Uint8Array [0x00]
 * encodeRemainingLength(127); // Uint8Array [0x7f]
 * encodeRemainingLength(128); // Uint8Array [0x80, 0x01]
 * ```
 */
export declare function encodeRemainingLength(value: number): Uint8Array;
/** The result of decoding a remaining-length varint: its value and how many bytes it spanned. */
export interface RemainingLength {
    /** The decoded length value. */
    value: number;
    /** Number of bytes the varint occupied (1-4). */
    bytesUsed: number;
}
/**
 * Decodes an MQTT remaining-length varint starting at `offset`.
 *
 * Reads up to four continuation-flagged bytes and reconstructs the base-128 value, returning both
 * the value and how many bytes it consumed so the caller can advance its cursor. Rejects a varint
 * longer than four bytes, which would exceed {@link MAX_REMAINING_LENGTH}.
 *
 * @param bytes - The buffer to read from.
 * @param offset - Index of the first varint byte; defaults to 0.
 * @returns The decoded value and its byte length.
 * @throws {ProtocolError} If the varint runs past the buffer or exceeds four bytes.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { decodeRemainingLength } from 'edgeport/mqtt';
 *
 * decodeRemainingLength(new Uint8Array([0x80, 0x01])); // { value: 128, bytesUsed: 2 }
 * ```
 */
export declare function decodeRemainingLength(bytes: Uint8Array, offset?: number): RemainingLength;
/**
 * Encodes a CONNECT packet for MQTT v3.1.1.
 *
 * Writes the fixed protocol name `MQTT`, protocol level 4, the connect-flags byte (clean session,
 * and the username/password presence bits), the keep-alive, and the payload (client id, then any
 * username and password). Lean on TLS for confidentiality; the credentials travel in cleartext
 * inside this packet.
 *
 * @param opts - The client id, keep-alive, clean-session flag, and optional credentials.
 * @returns The complete CONNECT packet bytes.
 * @throws {ProtocolError} If a field exceeds the wire size limits.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { encodeConnect } from 'edgeport/mqtt';
 *
 * const bytes = encodeConnect({ clientId: 'edge-1', keepAliveSeconds: 60, cleanSession: true });
 * ```
 */
export declare function encodeConnect(opts: ConnectOptions): Uint8Array;
/**
 * Encodes a PUBLISH packet.
 *
 * Places the topic in the variable header, then a packet identifier when `qos >= 1`, then the raw
 * payload. The QoS, retain, and DUP bits go into the fixed-header flags nibble. A QoS 1 or 2
 * publish must supply `packetId`; QoS 0 must not include one.
 *
 * @param opts - Topic, payload, QoS, and optional retain/dup/packetId.
 * @returns The complete PUBLISH packet bytes.
 * @throws {ProtocolError} If `qos >= 1` without a `packetId`.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { encodePublish } from 'edgeport/mqtt';
 *
 * const enc = new TextEncoder();
 * const qos0 = encodePublish({ topic: 'a/b', payload: enc.encode('hi'), qos: 0 });
 * const qos1 = encodePublish({ topic: 'a/b', payload: enc.encode('hi'), qos: 1, packetId: 7 });
 * ```
 */
export declare function encodePublish(opts: PublishOptions): Uint8Array;
/**
 * Encodes a PUBACK packet (the QoS 1 acknowledgement).
 *
 * @param packetId - The packet identifier of the PUBLISH being acknowledged.
 * @returns The PUBACK bytes.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { encodePubAck } from 'edgeport/mqtt';
 *
 * const bytes = encodePubAck(7);
 * ```
 */
export declare function encodePubAck(packetId: number): Uint8Array;
/**
 * Encodes a PUBREC packet (QoS 2, part 1: publish received).
 *
 * @param packetId - The packet identifier of the PUBLISH being received.
 * @returns The PUBREC bytes.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { encodePubRec } from 'edgeport/mqtt';
 *
 * const bytes = encodePubRec(7);
 * ```
 */
export declare function encodePubRec(packetId: number): Uint8Array;
/**
 * Encodes a PUBREL packet (QoS 2, part 2: publish release).
 *
 * PUBREL carries a reserved flags nibble of `0x2` per the spec, unlike the other id-only acks.
 *
 * @param packetId - The packet identifier being released.
 * @returns The PUBREL bytes.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { encodePubRel } from 'edgeport/mqtt';
 *
 * const bytes = encodePubRel(7);
 * ```
 */
export declare function encodePubRel(packetId: number): Uint8Array;
/**
 * Encodes a PUBCOMP packet (QoS 2, part 3: publish complete).
 *
 * @param packetId - The packet identifier being completed.
 * @returns The PUBCOMP bytes.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { encodePubComp } from 'edgeport/mqtt';
 *
 * const bytes = encodePubComp(7);
 * ```
 */
export declare function encodePubComp(packetId: number): Uint8Array;
/**
 * Encodes a SUBSCRIBE packet.
 *
 * Begins with the packet identifier, then a list of (topic filter, requested-QoS) pairs. The
 * fixed-header flags nibble is the spec-mandated `0x2`.
 *
 * @param packetId - A non-zero packet identifier the matching SUBACK will echo.
 * @param subscriptions - One or more topic filters with their requested maximum QoS.
 * @returns The SUBSCRIBE bytes.
 * @throws {ProtocolError} If no subscriptions are supplied.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { encodeSubscribe } from 'edgeport/mqtt';
 *
 * const bytes = encodeSubscribe(1, [{ topicFilter: 'sensors/+/temp', qos: 1 }]);
 * ```
 */
export declare function encodeSubscribe(packetId: number, subscriptions: Subscription[]): Uint8Array;
/**
 * Encodes an UNSUBSCRIBE packet.
 *
 * Begins with the packet identifier, then a list of topic filters to remove. The fixed-header
 * flags nibble is the spec-mandated `0x2`.
 *
 * @param packetId - A non-zero packet identifier the matching UNSUBACK will echo.
 * @param topicFilters - One or more topic filters to unsubscribe from.
 * @returns The UNSUBSCRIBE bytes.
 * @throws {ProtocolError} If no topic filters are supplied.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { encodeUnsubscribe } from 'edgeport/mqtt';
 *
 * const bytes = encodeUnsubscribe(2, ['sensors/+/temp']);
 * ```
 */
export declare function encodeUnsubscribe(packetId: number, topicFilters: string[]): Uint8Array;
/**
 * Encodes a PINGREQ packet (keep-alive request).
 *
 * @returns The two-byte PINGREQ packet.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { encodePingReq } from 'edgeport/mqtt';
 *
 * const bytes = encodePingReq(); // Uint8Array [0xc0, 0x00]
 * ```
 */
export declare function encodePingReq(): Uint8Array;
/**
 * Encodes a DISCONNECT packet (graceful close notification).
 *
 * @returns The two-byte DISCONNECT packet.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { encodeDisconnect } from 'edgeport/mqtt';
 *
 * const bytes = encodeDisconnect(); // Uint8Array [0xe0, 0x00]
 * ```
 */
export declare function encodeDisconnect(): Uint8Array;
/**
 * Decodes one complete MQTT control packet from a buffer.
 *
 * Reads the fixed header, then dispatches on the packet type to parse the variable header and
 * payload, returning a {@link DecodedPacket} discriminated on `type`. The buffer must hold exactly
 * one full packet starting at offset 0; callers framing a stream should use
 * {@link decodeRemainingLength} to size each packet before slicing it out. A CONNACK is decoded
 * loosely so a v5 broker's extra trailing bytes (properties) are ignored rather than rejected.
 *
 * @param bytes - A buffer beginning with a single complete packet.
 * @returns The decoded packet.
 * @throws {ProtocolError} If the header is malformed or the type is unsupported.
 * @since 1.0.0
 * @example
 * ```typescript
 * import { decodePacket, PacketType } from 'edgeport/mqtt';
 *
 * const pkt = decodePacket(new Uint8Array([0x20, 0x02, 0x00, 0x00]));
 * if (pkt.type === PacketType.CONNACK) console.log(pkt.returnCode); // 0
 * ```
 */
export declare function decodePacket(bytes: Uint8Array): DecodedPacket;
//# sourceMappingURL=packet.d.ts.map