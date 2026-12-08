import { type ScramMechanism } from './sasl.js';
import { type XmlElement, type XmlNode } from './xml.js';
export * from './sasl.js';
export * from './xml.js';
/**
 * A friendly presence state, mapped to XMPP on the wire:
 * `online` = available (no `show`), `away`/`xa` = `show` away/xa, `busy` = `show` dnd,
 * `offline` = `type='unavailable'`, `invisible` = `type='invisible'` (legacy, best-effort).
 *
 * @since 1.0.4
 */
export type PresenceShow = 'online' | 'away' | 'busy' | 'xa' | 'invisible' | 'offline';
/**
 * Timer hooks for the optional keep-alive, matching the global timer API. Injected through the
 * internal entry point so tests can drive it with a fake clock.
 *
 * @since 1.0.4
 */
export interface XmppScheduler {
    /** Schedules `fn` after `ms`; returns a handle for {@link XmppScheduler.clear}. */
    set(fn: () => void, ms: number): unknown;
    /** Cancels a timer created by {@link XmppScheduler.set}. */
    clear(handle: unknown): void;
}
/**
 * Options for {@link connect}.
 *
 * @since 1.0.4
 */
export interface XmppConnectOptions {
    /** Remote host to dial; defaults to the JID domain. */
    hostname?: string;
    /** Remote port; defaults to 5222 (plaintext/STARTTLS) or 5223 (`tls: 'implicit'`). */
    port?: number;
    /** Bare JID `user@domain` to authenticate as. */
    jid: string;
    /** Account password. */
    password: string;
    /** Requested resource; the server may reassign it. A random one is requested when omitted. */
    resource?: string;
    /** XMPP domain (the `to` of the stream); defaults to the JID domain. */
    domain?: string;
    /**
     * Transport security:
     * - `'off'`: plaintext, no STARTTLS.
     * - `'starttls'` (default): plaintext, upgraded via STARTTLS when the server offers it.
     * - `'implicit'`: TLS from the first byte (legacy port 5223).
     */
    tls?: 'off' | 'starttls' | 'implicit';
    /** Forced SASL mechanism order; the first that the server offers is used. */
    mechanisms?: ScramMechanism | 'PLAIN' | (ScramMechanism | 'PLAIN')[];
    /** Per-step read deadline in milliseconds for the connect handshake. */
    timeoutMs?: number;
    /** Whitespace keep-alive interval in seconds; disabled when omitted or `0`. */
    keepAliveSeconds?: number;
    /** Timer override for the keep-alive (mainly for testing). */
    scheduler?: XmppScheduler;
}
/** An inbound chat message delivered to {@link XmppSession.messages}. */
export interface XmppMessage {
    /** The sender's JID (`from`). */
    from: string;
    /** The recipient's JID (`to`). */
    to: string;
    /** The message body text (empty if none). */
    body: string;
    /** The message type (`chat`, `groupchat`, `normal`, `headline`, `error`). */
    type: string;
    /** The message id, if any. */
    id: string;
    /** The subject, when present. */
    subject?: string;
    /** The conversation thread id, when present. */
    thread?: string;
    /** The raw stanza element for anything the concept fields do not cover. */
    element: XmlElement;
}
/** An inbound presence update delivered to {@link XmppSession.presence}. */
export interface XmppPresence {
    /** The sender's JID (`from`). */
    from: string;
    /** The recipient's JID (`to`). */
    to: string;
    /** The presence type (`unavailable`, `subscribe`, `error`, ...); absent = available. */
    type?: string;
    /** The `show` value (`away`, `dnd`, `xa`, `chat`), when present. */
    show?: string;
    /** The free-text status, when present. */
    status?: string;
    /** The numeric priority, when present. */
    priority?: number;
    /** The raw stanza element. */
    element: XmlElement;
}
/** A contact from the roster (RFC 6121 `jabber:iq:roster`). */
export interface RosterItem {
    /** The contact's bare JID. */
    jid: string;
    /** The contact's display name, when set. */
    name?: string;
    /** The subscription state (`none`, `to`, `from`, `both`, `remove`). */
    subscription: string;
    /** The groups the contact belongs to. */
    groups: string[];
}
/** A pubsub/PEP event delivered to {@link XmppSession.pubsub}. */
export interface PubSubEvent {
    /** The publishing entity's JID (`from`). */
    from: string;
    /** The node the item was published to. */
    node: string;
    /** The published item's id, when present. */
    itemId?: string;
    /** The item's payload element, when present. */
    payload?: XmlElement;
    /** The raw `<message>` stanza that carried the event. */
    element: XmlElement;
}
/** Options for {@link XmppSession.send}. */
export interface SendOptions {
    /** The recipient JID. */
    to: string;
    /** The body text. */
    body: string;
    /** The message type; defaults to `chat`. */
    type?: string;
    /** An optional subject. */
    subject?: string;
    /** An optional conversation thread id. */
    thread?: string;
    /** An explicit message id; a random one is generated when omitted. */
    id?: string;
}
/**
 * A live XMPP session bound to one TCP/TLS connection.
 *
 * Obtain one from {@link connect}. A background pump routes inbound stanzas, so sending,
 * receiving, and request-reply can all be in flight at once. It is an `AsyncDisposable`, so
 * `await using` closes it cleanly (sending `</stream:stream>` first).
 *
 * @since 1.0.4
 */
export interface XmppSession extends AsyncDisposable {
    /** The full bound JID (`user@domain/resource`). */
    readonly jid: string;
    /**
     * Sends a chat message.
     *
     * @param opts - Recipient, body, and optional type/subject/thread/id.
     * @returns The message id that was sent.
     * @throws {ConnectionError} If the session is closed.
     */
    send(opts: SendOptions): Promise<string>;
    /**
     * Broadcasts (or directs) a presence update.
     *
     * @param show - The friendly presence state.
     * @param opts - Optional free-text `status`, numeric `priority`, and directed `to`.
     * @returns Resolves once the presence stanza is written.
     * @throws {ConnectionError} If the session is closed.
     */
    setPresence(show: PresenceShow, opts?: {
        status?: string;
        priority?: number;
        to?: string;
    }): Promise<void>;
    /** Async iterable of inbound chat {@link XmppMessage}s (pubsub events are routed to {@link pubsub}). */
    messages(): AsyncIterable<XmppMessage>;
    /** Async iterable of inbound {@link XmppPresence} updates. */
    presence(): AsyncIterable<XmppPresence>;
    /**
     * Fetches the roster (contact list).
     *
     * @returns The roster items.
     * @throws {ProtocolError} If the server returns an error.
     */
    roster(): Promise<RosterItem[]>;
    /**
     * Adds or updates a roster item.
     *
     * @param jid - The contact's bare JID.
     * @param opts - Optional display `name` and `groups`.
     * @returns Resolves once the server acknowledges.
     * @throws {ProtocolError} If the server returns an error.
     */
    addRosterItem(jid: string, opts?: {
        name?: string;
        groups?: string[];
    }): Promise<void>;
    /**
     * Removes a roster item.
     *
     * @param jid - The contact's bare JID.
     * @returns Resolves once the server acknowledges.
     * @throws {ProtocolError} If the server returns an error.
     */
    removeRosterItem(jid: string): Promise<void>;
    /**
     * Publishes an item to a pubsub node (PEP on your own account when no `service` is given).
     *
     * @param node - The node id.
     * @param payload - The item payload: an {@link XmlElement}, a raw-XML string (parsed), or plain
     *   text (wrapped in a carrier element).
     * @param opts - Optional `service` (publish to a pubsub component instead of PEP) and `itemId`.
     * @returns The published item's id.
     * @throws {ProtocolError} If the server returns an error.
     */
    publish(node: string, payload: XmlElement | string, opts?: {
        service?: string;
        itemId?: string;
    }): Promise<string>;
    /**
     * Creates a pubsub node on a service (XEP-0060).
     *
     * @param service - The pubsub service (a component JID such as `pubsub.example.com`).
     * @param node - The node id to create.
     * @returns Resolves once the node is created.
     * @throws {ProtocolError} If creation fails (e.g. the node already exists).
     */
    createNode(service: string, node: string): Promise<void>;
    /**
     * Subscribes to a pubsub node; events arrive via {@link pubsub}.
     *
     * @param service - The pubsub service (a component JID, or your bare JID for PEP).
     * @param node - The node id.
     * @returns The subscription id, when the server assigns one.
     * @throws {ProtocolError} If the server returns an error.
     */
    subscribeNode(service: string, node: string): Promise<string | undefined>;
    /** Async iterable of inbound {@link PubSubEvent}s. */
    pubsub(): AsyncIterable<PubSubEvent>;
    /**
     * Sends an `<iq>` request and waits for the correlated response.
     *
     * @param type - `'get'` or `'set'`.
     * @param child - The request payload element (e.g. a `<query>`).
     * @param opts - Optional `to`, explicit `id`, and per-request `timeoutMs`.
     * @returns The response `<iq>` element.
     * @throws {ProtocolError} If the response is an error, or the peer misbehaves.
     * @throws {TimeoutError} If no response arrives in time.
     * @throws {ConnectionError} If the session is closed.
     */
    iq(type: 'get' | 'set', child: XmlElement, opts?: {
        to?: string;
        id?: string;
        timeoutMs?: number;
    }): Promise<XmlElement>;
    /**
     * Sends a raw stanza element (escape hatch).
     *
     * @param stanza - An {@link XmlElement}, or a plain `{ name, attrs?, children? }` object.
     * @returns Resolves once written.
     * @throws {ConnectionError} If the session is closed.
     */
    sendStanza(stanza: XmlElement | {
        name: string;
        attrs?: Record<string, string>;
        children?: XmlNode[];
    }): Promise<void>;
    /**
     * Writes a raw XML string to the stream (escape hatch; not validated).
     *
     * @param xml - The XML to write verbatim.
     * @returns Resolves once written.
     * @throws {ConnectionError} If the session is closed.
     */
    sendXML(xml: string): Promise<void>;
    /**
     * Closes the stream (`</stream:stream>`) and the socket.
     *
     * @returns Resolves once the socket is closed.
     */
    close(): Promise<void>;
}
/**
 * Connects to an XMPP server, authenticates, binds a resource, and returns a live session.
 *
 * Dials the core transport (implicit TLS for `tls: 'implicit'`, otherwise plaintext that STARTTLS
 * may upgrade), runs the RFC 6120 handshake, and starts a background pump that routes inbound
 * stanzas. Use `await using` (or {@link XmppSession.close}) to release the connection.
 *
 * @param opts - Connection and credential options.
 * @returns The live session, bound and ready.
 * @throws {AuthError} If the server rejects the credentials.
 * @throws {ConnectionError} If the connection cannot be established.
 * @throws {ProtocolError} If the server speaks the protocol incorrectly.
 * @throws {TimeoutError} If the handshake exceeds the deadline.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { connect } from 'edgeport/xmpp';
 *
 * await using xmpp = await connect({
 * 	jid: 'juliet@example.com',
 * 	password: env.XMPP_PW,
 * 	tls: 'starttls'
 * });
 * await xmpp.setPresence('online');
 * await xmpp.send({ to: 'romeo@example.com', body: 'wherefore art thou' });
 * for await (const msg of xmpp.messages()) console.log(msg.from, msg.body);
 * ```
 */
export declare function connect(opts: XmppConnectOptions): Promise<XmppSession>;
/**
 * Sends a single chat message in one call: connect, authenticate, send, close.
 *
 * Convenience for a fire-and-forget notification from a request-scoped Worker where you do not need
 * to stay connected. Presence is announced before sending so servers deliver to available contacts.
 *
 * @param opts - Connection/credential options plus the recipient `to` and message `body`.
 * @returns The sent message id.
 * @throws {AuthError} If the credentials are rejected.
 * @throws {ConnectionError} If the connection cannot be established.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { sendChat } from 'edgeport/xmpp';
 *
 * await sendChat({
 * 	jid: 'bot@example.com',
 * 	password: env.XMPP_PW,
 * 	to: 'ops@example.com',
 * 	body: 'deploy finished'
 * });
 * ```
 */
export declare function sendChat(opts: XmppConnectOptions & {
    to: string;
    body: string;
    type?: string;
    subject?: string;
}): Promise<string>;
//# sourceMappingURL=index.d.ts.map