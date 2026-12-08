/**
 * @fileoverview A minimal, transport-free streaming XML layer for XMPP.
 *
 * XMPP is not "documents": a client and server exchange one never-closing
 * `<stream:stream>` root whose direct children (`<message>`, `<presence>`, `<iq>`,
 * `<stream:features>`, ...) arrive as an open-ended sequence of stanzas. A DOM parser
 * cannot help because the document never ends. This module provides exactly what the
 * protocol needs and nothing more: a tiny {@link XmlElement} tree model, a
 * {@link serialize serializer} and {@link el builder}, an escape-hatch
 * {@link parseFragment} for raw XML strings, and an incremental {@link XmlStreamReader}
 * that pulls one tag at a time off a {@link FramedReader} and emits each completed
 * top-level stanza as it closes.
 *
 * It is deliberately not a general XML processor - no DTDs, no namespaces beyond the
 * `xmlns` attribute already on the wire, no mixed-content coalescing rules. It handles
 * the constructs XMPP servers actually send: start/end/self-closing tags, the special
 * never-closing stream header, the XML declaration, comments, CDATA, and the five named
 * plus numeric entities.
 *
 * @author Gregory Mitchell
 * @since 1.0.4
 */
import { type FramedReader } from '../core/index.js';
/** A parsed XML node: either an {@link XmlElement} or a run of character data. */
export type XmlNode = XmlElement | string;
/**
 * A parsed XML element: its (possibly prefixed) tag name, its attributes, and its ordered
 * children (nested elements and text runs).
 *
 * @since 1.0.4
 */
export interface XmlElement {
    /** The tag name exactly as on the wire, including any prefix (e.g. `stream:features`). */
    name: string;
    /** Attributes as a plain map; values are already entity-decoded. */
    attrs: Record<string, string>;
    /** Child nodes in document order (elements and text). */
    children: XmlNode[];
}
/**
 * A structural event produced by {@link XmlStreamReader.readEvent}.
 *
 * - `open`: the stream root (`<stream:stream ...>`) opened; it never closes normally, so it
 *   is reported on its own rather than as a completed element.
 * - `element`: a complete top-level stanza (a direct child of the stream root) closed.
 * - `close`: the stream root closed (`</stream:stream>`).
 *
 * @since 1.0.4
 */
export type StreamEvent = {
    type: 'open';
    element: XmlElement;
} | {
    type: 'element';
    element: XmlElement;
} | {
    type: 'close';
};
/** Returns the local part of a (possibly prefixed) name: `stream:features` -> `features`. */
export declare function localName(name: string): string;
/**
 * Builds an {@link XmlElement}. Nullish children are dropped and arrays are flattened, so
 * conditional children (`cond ? el(...) : null`) and spread lists compose cleanly.
 *
 * @param name - The tag name (include a prefix if needed, e.g. `stream:features`).
 * @param attrs - Attribute map; omit or pass `{}` for none.
 * @param children - Child elements or text; `null`/`undefined` are skipped, arrays flattened.
 * @returns The constructed element.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { el, serialize } from 'edgeport/xmpp';
 *
 * const iq = el('iq', { type: 'get', id: '1' }, el('query', { xmlns: 'jabber:iq:roster' }));
 * serialize(iq); // <iq type="get" id="1"><query xmlns="jabber:iq:roster"/></iq>
 * ```
 */
export declare function el(name: string, attrs?: Record<string, string>, ...children: (XmlNode | null | undefined | (XmlNode | null | undefined)[])[]): XmlElement;
/**
 * Serializes an {@link XmlNode} back to its on-the-wire form.
 *
 * Attribute values and text are entity-escaped; an element with no children is emitted
 * self-closing (`<x/>`).
 *
 * @param node - The element or text to serialize.
 * @returns The XML string.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { el, serialize } from 'edgeport/xmpp';
 *
 * serialize(el('body', {}, 'hi & bye')); // <body>hi &amp; bye</body>
 * ```
 */
export declare function serialize(node: XmlNode): string;
/**
 * Parses a single complete XML element from a string (the raw-XML escape hatch).
 *
 * Intended for building a stanza payload from hand-written markup. The input must contain
 * exactly one root element (leading declaration/comments are ignored).
 *
 * @param xml - A well-formed XML fragment with a single root element.
 * @returns The parsed root element.
 * @throws {ProtocolError} If the input has no element or is malformed.
 * @since 1.0.4
 * @example
 * ```typescript
 * import { parseFragment } from 'edgeport/xmpp';
 *
 * const geo = parseFragment("<geoloc xmlns='http://jabber.org/protocol/geoloc'><lat>1</lat></geoloc>");
 * ```
 */
export declare function parseFragment(xml: string): XmlElement;
/**
 * Finds the first child element matching a local name (and optionally an `xmlns`).
 *
 * @param parent - The element to search.
 * @param name - The local name to match (prefix-insensitive).
 * @param namespace - If given, require the child's `xmlns` attribute to equal it.
 * @returns The first matching child element, or `undefined`.
 * @since 1.0.4
 */
export declare function findChild(parent: XmlElement, name: string, namespace?: string): XmlElement | undefined;
/**
 * Finds all child elements matching a local name (and optionally an `xmlns`).
 *
 * @param parent - The element to search.
 * @param name - The local name to match (prefix-insensitive).
 * @param namespace - If given, require each child's `xmlns` attribute to equal it.
 * @returns The matching child elements in document order (possibly empty).
 * @since 1.0.4
 */
export declare function findChildren(parent: XmlElement, name: string, namespace?: string): XmlElement[];
/**
 * Returns the concatenated character data directly inside an element.
 *
 * @param element - The element whose text to collect.
 * @returns The joined text of the element's direct string children (empty if none).
 * @since 1.0.4
 */
export declare function text(element: XmlElement): string;
/**
 * Returns the first element child, if any (the payload slot for pubsub items and the like).
 *
 * @param element - The element to inspect.
 * @returns The first child that is an element, or `undefined`.
 * @since 1.0.4
 */
export declare function firstElement(element: XmlElement): XmlElement | undefined;
/**
 * Incrementally parses an XMPP byte stream into structural {@link StreamEvent}s.
 *
 * Wraps a {@link FramedReader} and pulls one tag at a time (reading up to each `>`), tracking
 * element depth. The stream root is reported once as an `open` event and never pushed onto the
 * stack, so each direct child of the root is emitted as a complete `element` event the moment it
 * closes; the root's own close is a `close` event. Text between top-level stanzas (whitespace
 * keep-alives) is ignored. Comments, the XML declaration, and processing instructions are
 * skipped; CDATA sections contribute their literal contents as text.
 *
 * @since 1.0.4
 */
export declare class XmlStreamReader {
    #private;
    /** @param reader - The framed reader to pull bytes from. */
    constructor(reader: FramedReader);
    /**
     * Reads the next structural event, or `null` once the underlying stream ends.
     *
     * @param timeoutMs - Optional per-read deadline.
     * @returns The next {@link StreamEvent}, or `null` at end of stream.
     * @throws {ProtocolError} If a closing tag has no matching open.
     * @throws {TimeoutError} If `timeoutMs` elapses before a full tag arrives.
     */
    readEvent(timeoutMs?: number): Promise<StreamEvent | null>;
}
/**
 * Decodes the five predefined XML entities plus numeric (`&#nn;` / `&#xhh;`) references.
 *
 * @param s - The escaped string.
 * @returns The decoded string.
 * @since 1.0.4
 */
export declare function unescapeXml(s: string): string;
/**
 * Escapes character data for a text node (`&`, `<`, `>`).
 *
 * @param s - The raw text.
 * @returns The escaped text.
 * @since 1.0.4
 */
export declare function escapeText(s: string): string;
/**
 * Escapes an attribute value (`&`, `<`, `>`, `"`).
 *
 * @param s - The raw attribute value.
 * @returns The escaped value, safe inside double quotes.
 * @since 1.0.4
 */
export declare function escapeAttr(s: string): string;
//# sourceMappingURL=xml.d.ts.map