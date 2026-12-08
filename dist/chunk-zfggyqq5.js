import {
  randomHex2
} from "./chunk-9b4ra4tv.js";
import {
  toBase642,
  fromBase642
} from "./chunk-8fv8c29h.js";
import {
  connect21
} from "./chunk-29h58yw2.js";
import {
  __export
} from "./chunk-q4b9w8ze.js";
import {
  ConnectionError2,
  ProtocolError2,
  AuthError2,
  TimeoutError2
} from "./chunk-zmfftet9.js";

// src/xmpp/index.ts
var exports_xmpp = {};
__export(exports_xmpp, {
  XmlStreamReader: () => XmlStreamReader2,
  _connectOverSocket: () => _connectOverSocket3,
  connect: () => connect3,
  el: () => el2,
  escapeAttr: () => escapeAttr2,
  escapeText: () => escapeText2,
  findChild: () => findChild2,
  findChildren: () => findChildren2,
  firstElement: () => firstElement2,
  hi: () => hi2,
  localName: () => localName2,
  parseFragment: () => parseFragment2,
  saslPlain: () => saslPlain2,
  scramClient: () => scramClient2,
  sendChat: () => sendChat2,
  serialize: () => serialize2,
  text: () => text2,
  unescapeXml: () => unescapeXml2
});

// src/xmpp/sasl.ts
var PROTO = "xmpp";
var encoder = new TextEncoder;
function saslPlain2(authcid, password, authzid = "") {
  return toBase642(encoder.encode(`${authzid}\x00${authcid}\x00${password}`));
}
function scramClient2(mechanism, username, password, opts) {
  const hash = mechanism === "SCRAM-SHA-256" ? "SHA-256" : "SHA-1";
  const clientNonce = opts?.nonce ?? randomHex2(24);
  const gs2Header = "n,,";
  const clientFirstBare = `n=${saslName(username)},r=${clientNonce}`;
  const clientFirst = gs2Header + clientFirstBare;
  let serverSignatureB64 = "";
  return {
    mechanism,
    clientFirst,
    clientFirstBare,
    clientNonce,
    async handleServerFirst(serverFirst) {
      const attrs = parseScram(serverFirst);
      const combinedNonce = attrs["r"];
      const saltB64 = attrs["s"];
      const iterStr = attrs["i"];
      if (!combinedNonce || !saltB64 || !iterStr) {
        throw new ProtocolError2("scram: malformed server-first message", { protocol: PROTO });
      }
      if (!combinedNonce.startsWith(clientNonce)) {
        throw new ProtocolError2("scram: server nonce does not extend client nonce", {
          protocol: PROTO
        });
      }
      const salt = fromBase642(saltB64);
      const iterations = Number.parseInt(iterStr, 10);
      if (!Number.isInteger(iterations) || iterations <= 0) {
        throw new ProtocolError2("scram: invalid iteration count", { protocol: PROTO });
      }
      const saltedPassword = await hi2(encoder.encode(password), salt, iterations, hash);
      const clientKey = await hmac(saltedPassword, encoder.encode("Client Key"), hash);
      const storedKey = await digest(clientKey, hash);
      const channelBinding = toBase642(encoder.encode(gs2Header));
      const clientFinalNoProof = `c=${channelBinding},r=${combinedNonce}`;
      const authMessage = `${clientFirstBare},${serverFirst},${clientFinalNoProof}`;
      const clientSignature = await hmac(storedKey, encoder.encode(authMessage), hash);
      const clientProof = xor(clientKey, clientSignature);
      const serverKey = await hmac(saltedPassword, encoder.encode("Server Key"), hash);
      const serverSignature = await hmac(serverKey, encoder.encode(authMessage), hash);
      serverSignatureB64 = toBase642(serverSignature);
      return `${clientFinalNoProof},p=${toBase642(clientProof)}`;
    },
    async verifyServerFinal(serverFinal) {
      const attrs = parseScram(serverFinal);
      if (attrs["e"] !== undefined) {
        throw new ProtocolError2(`scram: server error: ${attrs["e"]}`, { protocol: PROTO });
      }
      if (attrs["v"] !== serverSignatureB64) {
        throw new ProtocolError2("scram: server signature mismatch", { protocol: PROTO });
      }
    }
  };
}
async function hi2(password, salt, iterations, hash) {
  const key = await crypto.subtle.importKey("raw", password, { name: "PBKDF2" }, false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash }, key, hash === "SHA-256" ? 256 : 160);
  return new Uint8Array(bits);
}
async function hmac(key, data, hash) {
  const k = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash }, false, ["sign"]);
  const out = await crypto.subtle.sign("HMAC", k, data);
  return new Uint8Array(out);
}
async function digest(data, hash) {
  return new Uint8Array(await crypto.subtle.digest(hash, data));
}
function xor(a, b) {
  const out = new Uint8Array(a.length);
  for (let i = 0;i < a.length; i++)
    out[i] = a[i] ^ b[i];
  return out;
}
function saslName(name) {
  return name.replace(/=/g, "=3D").replace(/,/g, "=2C");
}
function parseScram(msg) {
  const out = {};
  for (const part of msg.split(",")) {
    const eq = part.indexOf("=");
    if (eq === -1)
      continue;
    out[part.slice(0, eq)] = part.slice(eq + 1);
  }
  return out;
}

// src/xmpp/xml.ts
var PROTO2 = "xmpp";
var STREAM_TAG = "stream:stream";
var GT = new Uint8Array([62]);
function localName2(name) {
  const i = name.indexOf(":");
  return i === -1 ? name : name.slice(i + 1);
}
function el2(name, attrs = {}, ...children) {
  const kids = [];
  for (const c of children) {
    if (c === null || c === undefined)
      continue;
    if (Array.isArray(c)) {
      for (const x of c)
        if (x !== null && x !== undefined)
          kids.push(x);
    } else {
      kids.push(c);
    }
  }
  return { name, attrs, children: kids };
}
function serialize2(node) {
  if (typeof node === "string")
    return escapeText2(node);
  let out = "<" + node.name;
  for (const [k, v] of Object.entries(node.attrs))
    out += ` ${k}="${escapeAttr2(v)}"`;
  if (node.children.length === 0)
    return out + "/>";
  out += ">";
  for (const c of node.children)
    out += serialize2(c);
  return out + `</${node.name}>`;
}
function parseFragment2(xml) {
  const stack = [];
  let root;
  let i = 0;
  while (i < xml.length) {
    if (xml[i] !== "<") {
      let j = xml.indexOf("<", i);
      if (j === -1)
        j = xml.length;
      const t = xml.slice(i, j);
      if (stack.length > 0 && t.length > 0)
        stack[stack.length - 1].children.push(unescapeXml2(t));
      i = j;
      continue;
    }
    if (xml.startsWith("<!--", i)) {
      const end = xml.indexOf("-->", i);
      i = end === -1 ? xml.length : end + 3;
      continue;
    }
    if (xml.startsWith("<![CDATA[", i)) {
      const end = xml.indexOf("]]>", i);
      const content = xml.slice(i + 9, end === -1 ? xml.length : end);
      if (stack.length > 0)
        stack[stack.length - 1].children.push(content);
      i = end === -1 ? xml.length : end + 3;
      continue;
    }
    if (xml.startsWith("<?", i)) {
      const end = xml.indexOf("?>", i);
      i = end === -1 ? xml.length : end + 2;
      continue;
    }
    const end = findTagEnd(xml, i);
    if (end === -1)
      throw new ProtocolError2("xml fragment: unterminated tag", { protocol: PROTO2 });
    const tag = parseTag(xml.slice(i, end + 1));
    i = end + 1;
    if (tag.kind === "close") {
      const done = stack.pop();
      if (done && stack.length === 0)
        root = done;
    } else {
      const e = makeElement(tag);
      if (stack.length > 0)
        stack[stack.length - 1].children.push(e);
      if (tag.kind === "empty") {
        if (stack.length === 0)
          root = e;
      } else {
        stack.push(e);
      }
    }
  }
  if (!root)
    throw new ProtocolError2("xml fragment: no root element", { protocol: PROTO2 });
  return root;
}
function findChild2(parent, name, namespace) {
  for (const c of parent.children) {
    if (typeof c === "string")
      continue;
    if (localName2(c.name) !== name)
      continue;
    if (namespace !== undefined && c.attrs["xmlns"] !== namespace)
      continue;
    return c;
  }
  return;
}
function findChildren2(parent, name, namespace) {
  const out = [];
  for (const c of parent.children) {
    if (typeof c === "string")
      continue;
    if (localName2(c.name) !== name)
      continue;
    if (namespace !== undefined && c.attrs["xmlns"] !== namespace)
      continue;
    out.push(c);
  }
  return out;
}
function text2(element) {
  let out = "";
  for (const c of element.children)
    if (typeof c === "string")
      out += c;
  return out;
}
function firstElement2(element) {
  for (const c of element.children)
    if (typeof c !== "string")
      return c;
  return;
}

class XmlStreamReader2 {
  #reader;
  #decoder = new TextDecoder;
  #buf = "";
  #stack = [];
  #ended = false;
  constructor(reader) {
    this.#reader = reader;
  }
  async readEvent(timeoutMs) {
    for (;; ) {
      const tok = await this.#readToken(timeoutMs);
      if (tok === null)
        return null;
      if (tok.kind === "skip")
        continue;
      if (tok.kind === "text") {
        if (this.#stack.length > 0)
          this.#stack[this.#stack.length - 1].children.push(tok.value);
        continue;
      }
      const tag = tok.tag;
      if (tag.kind === "open") {
        if (tag.name === STREAM_TAG)
          return { type: "open", element: makeElement(tag) };
        const e = makeElement(tag);
        if (this.#stack.length > 0)
          this.#stack[this.#stack.length - 1].children.push(e);
        this.#stack.push(e);
        continue;
      }
      if (tag.kind === "empty") {
        const e = makeElement(tag);
        if (this.#stack.length === 0)
          return { type: "element", element: e };
        this.#stack[this.#stack.length - 1].children.push(e);
        continue;
      }
      if (tag.name === STREAM_TAG)
        return { type: "close" };
      const done = this.#stack.pop();
      if (!done)
        throw new ProtocolError2("xml: unbalanced closing tag", { protocol: PROTO2 });
      if (this.#stack.length === 0)
        return { type: "element", element: done };
    }
  }
  async#readToken(timeoutMs) {
    for (;; ) {
      const t = this.#tryToken();
      if (t)
        return t;
      if (!await this.#fill(timeoutMs))
        return null;
    }
  }
  async#fill(timeoutMs) {
    if (this.#ended)
      return false;
    try {
      const chunk = await this.#reader.readUntil(GT, undefined, timeoutMs);
      this.#buf += this.#decoder.decode(chunk);
      return true;
    } catch (err) {
      if (err instanceof ConnectionError2) {
        this.#ended = true;
        return false;
      }
      throw err;
    }
  }
  #tryToken() {
    const buf = this.#buf;
    if (buf.length === 0)
      return null;
    if (buf[0] !== "<") {
      const lt = buf.indexOf("<");
      if (lt === -1)
        return null;
      this.#buf = buf.slice(lt);
      return { kind: "text", value: unescapeXml2(buf.slice(0, lt)) };
    }
    if (buf.startsWith("<!--")) {
      const end = buf.indexOf("-->");
      if (end === -1)
        return null;
      this.#buf = buf.slice(end + 3);
      return { kind: "skip" };
    }
    if (buf.startsWith("<![CDATA[")) {
      const end = buf.indexOf("]]>");
      if (end === -1)
        return null;
      const content = buf.slice(9, end);
      this.#buf = buf.slice(end + 3);
      return { kind: "text", value: content };
    }
    if (buf.startsWith("<?")) {
      const end = buf.indexOf("?>");
      if (end === -1)
        return null;
      this.#buf = buf.slice(end + 2);
      return { kind: "skip" };
    }
    if (buf.startsWith("<!")) {
      const end = buf.indexOf(">");
      if (end === -1)
        return null;
      this.#buf = buf.slice(end + 1);
      return { kind: "skip" };
    }
    const end = findTagEnd(buf, 0);
    if (end === -1)
      return null;
    const raw = buf.slice(0, end + 1);
    this.#buf = buf.slice(end + 1);
    return { kind: "tag", tag: parseTag(raw) };
  }
}
function findTagEnd(s, start) {
  let quote = 0;
  for (let i = start + 1;i < s.length; i++) {
    const c = s[i];
    if (quote === 0) {
      if (c === '"')
        quote = 2;
      else if (c === "'")
        quote = 1;
      else if (c === ">")
        return i;
    } else if (quote === 1 && c === "'")
      quote = 0;
    else if (quote === 2 && c === '"')
      quote = 0;
  }
  return -1;
}
var ATTR_RE = /([^\s=/]+)\s*=\s*("([^"]*)"|'([^']*)')/g;
function parseTag(raw) {
  let inner = raw.slice(1, raw.length - 1).trim();
  let kind = "open";
  if (inner[0] === "/") {
    kind = "close";
    inner = inner.slice(1).trim();
  } else if (inner.endsWith("/")) {
    kind = "empty";
    inner = inner.slice(0, -1).trim();
  }
  let i = 0;
  while (i < inner.length && !isSpace(inner[i]))
    i++;
  const name = inner.slice(0, i);
  const attrs = {};
  if (kind !== "close") {
    const rest = inner.slice(i);
    ATTR_RE.lastIndex = 0;
    let m;
    while ((m = ATTR_RE.exec(rest)) !== null) {
      const val = m[3] !== undefined ? m[3] : m[4] ?? "";
      attrs[m[1]] = unescapeXml2(val);
    }
  }
  return { kind, name, attrs };
}
function makeElement(tag) {
  return { name: tag.name, attrs: tag.attrs, children: [] };
}
function isSpace(c) {
  return c === " " || c === "\t" || c === "\r" || c === `
`;
}
function unescapeXml2(s) {
  if (s.indexOf("&") === -1)
    return s;
  return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|lt|gt|amp|quot|apos);/g, (m, g) => {
    switch (g) {
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "amp":
        return "&";
      case "quot":
        return '"';
      case "apos":
        return "'";
    }
    const code = g[1] === "x" || g[1] === "X" ? Number.parseInt(g.slice(2), 16) : Number.parseInt(g.slice(1), 10);
    return Number.isFinite(code) ? String.fromCodePoint(code) : m;
  });
}
function escapeText2(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeAttr2(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// src/xmpp/index.ts
var PROTO3 = "xmpp";
var DEFAULT_PORT = 5222;
var DEFAULT_TLS_PORT = 5223;
var DEFAULT_TIMEOUT_MS = 1e4;
var NS_STREAM = "http://etherx.jabber.org/streams";
var NS_CLIENT = "jabber:client";
var NS_TLS = "urn:ietf:params:xml:ns:xmpp-tls";
var NS_SASL = "urn:ietf:params:xml:ns:xmpp-sasl";
var NS_BIND = "urn:ietf:params:xml:ns:xmpp-bind";
var NS_SESSION = "urn:ietf:params:xml:ns:xmpp-session";
var NS_ROSTER = "jabber:iq:roster";
var NS_PUBSUB = "http://jabber.org/protocol/pubsub";
var NS_PUBSUB_EVENT = "http://jabber.org/protocol/pubsub#event";
var NS_PING = "urn:xmpp:ping";
var NS_PAYLOAD = "urn:xmpp:edgeport:payload:0";
var encoder2 = new TextEncoder;
var MECH_PREFERENCE = ["SCRAM-SHA-256", "SCRAM-SHA-1", "PLAIN"];
var defaultScheduler = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (h) => clearTimeout(h)
};

class Queue {
  #items = [];
  #waiters = [];
  #done = false;
  push(item) {
    if (this.#done)
      return;
    const w = this.#waiters.shift();
    if (w)
      w({ value: item, done: false });
    else
      this.#items.push(item);
  }
  end() {
    if (this.#done)
      return;
    this.#done = true;
    for (const w of this.#waiters)
      w({ value: undefined, done: true });
    this.#waiters = [];
  }
  next() {
    const item = this.#items.shift();
    if (item !== undefined)
      return Promise.resolve({ value: item, done: false });
    if (this.#done)
      return Promise.resolve({ value: undefined, done: true });
    return new Promise((r) => this.#waiters.push(r));
  }
  iterable() {
    const self = this;
    return {
      [Symbol.asyncIterator]() {
        return { next: () => self.next() };
      }
    };
  }
}
function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
function bareJid(jid) {
  const slash = jid.indexOf("/");
  return slash === -1 ? jid : jid.slice(0, slash);
}
function jidDomain(jid) {
  const at = jid.indexOf("@");
  const rest = at === -1 ? jid : jid.slice(at + 1);
  const slash = rest.indexOf("/");
  return slash === -1 ? rest : rest.slice(0, slash);
}
function jidLocal(jid) {
  const at = jid.indexOf("@");
  return at === -1 ? jid : jid.slice(0, at);
}

class XmppSessionImpl {
  jid = "";
  #socket;
  #writer;
  #xml;
  #opts;
  #domain;
  #bare = "";
  #scheduler;
  #defaultTimeoutMs;
  #messages = new Queue;
  #presence = new Queue;
  #pubsub = new Queue;
  #pending = new Map;
  #iqCounter = 0;
  #msgCounter = 0;
  #keepAliveHandle = null;
  #closed = false;
  #pumpError = null;
  constructor(socket, xml2, opts, domain) {
    this.#socket = socket;
    this.#writer = socket.writer;
    this.#xml = xml2;
    this.#opts = opts;
    this.#domain = domain;
    this.#scheduler = opts.scheduler ?? defaultScheduler;
    this.#defaultTimeoutMs = opts.timeoutMs;
  }
  #write(stanza) {
    return this.#writer.write(encoder2.encode(serialize2(stanza)));
  }
  #assertOpen() {
    if (this.#closed)
      throw new ConnectionError2("xmpp session is closed", { protocol: PROTO3 });
    if (this.#pumpError)
      throw this.#pumpError;
  }
  async#handshakeIq(type, child, timeoutMs) {
    const id = `bind-${++this.#iqCounter}-${randomHex2(3)}`;
    await this.#write(el2("iq", { type, id }, child));
    for (;; ) {
      const ev = await this.#xml.readEvent(timeoutMs);
      if (!ev)
        throw new ConnectionError2("xmpp stream closed during handshake", { protocol: PROTO3 });
      if (ev.type !== "element")
        continue;
      const st = ev.element;
      if (localName2(st.name) === "iq" && st.attrs["id"] === id) {
        if (st.attrs["type"] === "error") {
          throw iqError(st, "xmpp handshake iq rejected");
        }
        return st;
      }
    }
  }
  async _bindResource(resource, timeoutMs) {
    const bind = el2("bind", { xmlns: NS_BIND }, resource ? el2("resource", {}, resource) : undefined);
    const res = await this.#handshakeIq("set", bind, timeoutMs);
    const bindEl = findChild2(res, "bind", NS_BIND);
    const jidEl = bindEl ? findChild2(bindEl, "jid") : undefined;
    if (!jidEl)
      throw new ProtocolError2("xmpp bind response missing jid", { protocol: PROTO3 });
    this.jid = text2(jidEl);
    this.#bare = bareJid(this.jid);
    return this.jid;
  }
  async _establishSession(timeoutMs) {
    await this.#handshakeIq("set", el2("session", { xmlns: NS_SESSION }), timeoutMs);
  }
  _startPump() {
    this.#pump();
    if (this.#opts.keepAliveSeconds && this.#opts.keepAliveSeconds > 0)
      this.#scheduleKeepAlive();
  }
  async#pump() {
    try {
      for (;; ) {
        const ev = await this.#xml.readEvent();
        if (ev === null)
          break;
        if (ev.type === "close")
          break;
        if (ev.type === "open")
          continue;
        await this.#route(ev.element);
      }
    } catch (err) {
      if (!this.#closed)
        this.#pumpError = err;
    } finally {
      const reason = this.#pumpError ?? new ConnectionError2("xmpp connection closed", { protocol: PROTO3 });
      for (const d of this.#pending.values())
        d.reject(reason);
      this.#pending.clear();
      this.#messages.end();
      this.#presence.end();
      this.#pubsub.end();
    }
  }
  async#route(st) {
    switch (localName2(st.name)) {
      case "iq":
        await this.#routeIq(st);
        return;
      case "message": {
        const event = findChild2(st, "event", NS_PUBSUB_EVENT);
        if (event) {
          this.#pubsub.push(makePubSubEvent(st, event));
          return;
        }
        this.#messages.push(makeMessage(st));
        return;
      }
      case "presence":
        this.#presence.push(makePresence(st));
        return;
      default:
        return;
    }
  }
  async#routeIq(st) {
    const id = st.attrs["id"];
    const type = st.attrs["type"];
    const waiter = id !== undefined ? this.#pending.get(id) : undefined;
    if (waiter) {
      this.#pending.delete(id);
      if (type === "error")
        waiter.reject(iqError(st, "xmpp iq error"));
      else
        waiter.resolve(st);
      return;
    }
    if (type === "get" || type === "set") {
      const from = st.attrs["from"];
      const replyAttrs = { type: "result", id: id ?? "" };
      if (from)
        replyAttrs["to"] = from;
      const isPing = type === "get" && findChild2(st, "ping", NS_PING) !== undefined;
      const isRosterPush = type === "set" && findChild2(st, "query", NS_ROSTER) !== undefined;
      if (isPing || isRosterPush) {
        await this.#write(el2("iq", replyAttrs)).catch(() => {});
      } else {
        replyAttrs["type"] = "error";
        await this.#write(el2("iq", replyAttrs, el2("error", { type: "cancel" }, el2("service-unavailable", { xmlns: "urn:ietf:params:xml:ns:xmpp-stanzas" })))).catch(() => {});
      }
    }
  }
  #scheduleKeepAlive() {
    const ms = (this.#opts.keepAliveSeconds ?? 0) * 1000;
    this.#keepAliveHandle = this.#scheduler.set(() => {
      if (this.#closed || this.#pumpError)
        return;
      this.#writer.write(encoder2.encode(" ")).catch(() => {});
      this.#scheduleKeepAlive();
    }, ms);
  }
  #withTimeout(p, timeoutMs, id) {
    let timer;
    const t = new Promise((_, reject) => {
      timer = setTimeout(() => {
        this.#pending.delete(id);
        reject(new TimeoutError2("xmpp iq timed out", { protocol: PROTO3 }));
      }, timeoutMs);
    });
    return Promise.race([p, t]).finally(() => clearTimeout(timer));
  }
  async iq(type, child, opts) {
    this.#assertOpen();
    const id = opts?.id ?? `iq-${++this.#iqCounter}-${randomHex2(3)}`;
    const attrs = { type, id };
    if (opts?.to)
      attrs["to"] = opts.to;
    const d = deferred();
    this.#pending.set(id, d);
    try {
      await this.#write(el2("iq", attrs, child));
    } catch (err) {
      this.#pending.delete(id);
      throw err;
    }
    return this.#withTimeout(d.promise, opts?.timeoutMs ?? this.#defaultTimeoutMs ?? DEFAULT_TIMEOUT_MS, id);
  }
  async send(opts) {
    this.#assertOpen();
    const id = opts.id ?? `msg-${++this.#msgCounter}-${randomHex2(3)}`;
    const children = [];
    if (opts.subject !== undefined)
      children.push(el2("subject", {}, opts.subject));
    children.push(el2("body", {}, opts.body));
    if (opts.thread !== undefined)
      children.push(el2("thread", {}, opts.thread));
    await this.#write(el2("message", { to: opts.to, type: opts.type ?? "chat", id }, children));
    return id;
  }
  async setPresence(show, opts) {
    this.#assertOpen();
    const attrs = {};
    if (opts?.to)
      attrs["to"] = opts.to;
    const children = [];
    switch (show) {
      case "online":
        break;
      case "offline":
        attrs["type"] = "unavailable";
        break;
      case "invisible":
        attrs["type"] = "invisible";
        break;
      case "away":
        children.push(el2("show", {}, "away"));
        break;
      case "busy":
        children.push(el2("show", {}, "dnd"));
        break;
      case "xa":
        children.push(el2("show", {}, "xa"));
        break;
    }
    if (opts?.status !== undefined)
      children.push(el2("status", {}, opts.status));
    if (opts?.priority !== undefined)
      children.push(el2("priority", {}, String(opts.priority)));
    await this.#write(el2("presence", attrs, children));
  }
  messages() {
    return this.#messages.iterable();
  }
  presence() {
    return this.#presence.iterable();
  }
  pubsub() {
    return this.#pubsub.iterable();
  }
  async roster() {
    const res = await this.iq("get", el2("query", { xmlns: NS_ROSTER }));
    const query = findChild2(res, "query", NS_ROSTER);
    if (!query)
      return [];
    return findChildren2(query, "item").map((it) => ({
      jid: it.attrs["jid"] ?? "",
      name: it.attrs["name"],
      subscription: it.attrs["subscription"] ?? "none",
      groups: findChildren2(it, "group").map((g) => text2(g))
    }));
  }
  async addRosterItem(jid, opts) {
    const attrs = { jid };
    if (opts?.name !== undefined)
      attrs["name"] = opts.name;
    const groups = (opts?.groups ?? []).map((g) => el2("group", {}, g));
    await this.iq("set", el2("query", { xmlns: NS_ROSTER }, el2("item", attrs, groups)));
  }
  async removeRosterItem(jid) {
    await this.iq("set", el2("query", { xmlns: NS_ROSTER }, el2("item", { jid, subscription: "remove" })));
  }
  async publish(node, payload, opts) {
    const itemId = opts?.itemId ?? `item-${randomHex2(4)}`;
    const item = el2("item", { id: itemId }, toPayload(payload));
    const pubsub = el2("pubsub", { xmlns: NS_PUBSUB }, el2("publish", { node }, item));
    const res = await this.iq("set", pubsub, opts?.service ? { to: opts.service } : undefined);
    const ps = findChild2(res, "pubsub", NS_PUBSUB);
    const pub = ps ? findChild2(ps, "publish") : undefined;
    const echoed = pub ? findChild2(pub, "item") : undefined;
    return echoed?.attrs["id"] ?? itemId;
  }
  async createNode(service, node) {
    await this.iq("set", el2("pubsub", { xmlns: NS_PUBSUB }, el2("create", { node })), {
      to: service
    });
  }
  async subscribeNode(service, node) {
    const sub = el2("pubsub", { xmlns: NS_PUBSUB }, el2("subscribe", { node, jid: this.#bare }));
    const res = await this.iq("set", sub, { to: service });
    const ps = findChild2(res, "pubsub", NS_PUBSUB);
    const subscription = ps ? findChild2(ps, "subscription") : undefined;
    return subscription?.attrs["subid"];
  }
  async sendStanza(stanza) {
    this.#assertOpen();
    const norm = {
      name: stanza.name,
      attrs: stanza.attrs ?? {},
      children: stanza.children ?? []
    };
    await this.#write(norm);
  }
  async sendXML(xml2) {
    this.#assertOpen();
    await this.#writer.write(encoder2.encode(xml2));
  }
  async close() {
    if (this.#closed)
      return;
    this.#closed = true;
    if (this.#keepAliveHandle !== null)
      this.#scheduler.clear(this.#keepAliveHandle);
    if (!this.#pumpError) {
      await this.#writer.write(encoder2.encode("</stream:stream>")).catch(() => {});
    }
    this.#messages.end();
    this.#presence.end();
    this.#pubsub.end();
    for (const d of this.#pending.values()) {
      d.reject(new ConnectionError2("xmpp session closed", { protocol: PROTO3 }));
    }
    this.#pending.clear();
    await this.#socket.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
function childText(parent, name) {
  const c = findChild2(parent, name);
  return c ? text2(c) : "";
}
function makeMessage(st) {
  const subjectEl = findChild2(st, "subject");
  const threadEl = findChild2(st, "thread");
  return {
    from: st.attrs["from"] ?? "",
    to: st.attrs["to"] ?? "",
    body: childText(st, "body"),
    type: st.attrs["type"] ?? "normal",
    id: st.attrs["id"] ?? "",
    subject: subjectEl ? text2(subjectEl) : undefined,
    thread: threadEl ? text2(threadEl) : undefined,
    element: st
  };
}
function makePresence(st) {
  const showEl = findChild2(st, "show");
  const statusEl = findChild2(st, "status");
  const prioEl = findChild2(st, "priority");
  const prio = prioEl ? Number.parseInt(text2(prioEl), 10) : undefined;
  return {
    from: st.attrs["from"] ?? "",
    to: st.attrs["to"] ?? "",
    type: st.attrs["type"],
    show: showEl ? text2(showEl) : undefined,
    status: statusEl ? text2(statusEl) : undefined,
    priority: prio !== undefined && Number.isFinite(prio) ? prio : undefined,
    element: st
  };
}
function makePubSubEvent(st, event) {
  const items = findChild2(event, "items");
  const node = items?.attrs["node"] ?? event.attrs["node"] ?? "";
  const item = items ? findChild2(items, "item") : undefined;
  return {
    from: st.attrs["from"] ?? "",
    node,
    itemId: item?.attrs["id"],
    payload: item ? firstElement2(item) : undefined,
    element: st
  };
}
function toPayload(payload) {
  if (typeof payload !== "string")
    return payload;
  if (payload.trimStart().startsWith("<"))
    return parseFragment2(payload);
  return el2("payload", { xmlns: NS_PAYLOAD }, payload);
}
function iqError(st, prefix) {
  const err = findChild2(st, "error");
  let condition = "";
  if (err) {
    const c = firstElement2(err);
    if (c)
      condition = localName2(c.name);
  }
  const message = condition ? `${prefix}: ${condition}` : prefix;
  if (condition === "not-authorized" || condition === "forbidden" || condition === "registration-required") {
    return new AuthError2(message, { protocol: PROTO3 });
  }
  return new ProtocolError2(message, { protocol: PROTO3 });
}
function writeStreamOpen(writer, domain) {
  const open = `<?xml version='1.0'?>` + `<stream:stream to='${domain}' xmlns='${NS_CLIENT}' ` + `xmlns:stream='${NS_STREAM}' version='1.0'>`;
  return writer.write(encoder2.encode(open));
}
async function openStream(writer, xml2, domain, timeoutMs) {
  await writeStreamOpen(writer, domain);
  for (;; ) {
    const ev = await xml2.readEvent(timeoutMs);
    if (!ev)
      throw new ConnectionError2("xmpp stream closed before features", { protocol: PROTO3 });
    if (ev.type === "element" && localName2(ev.element.name) === "features")
      return ev.element;
    if (ev.type === "close")
      throw new ConnectionError2("xmpp stream closed by server", { protocol: PROTO3 });
  }
}
function offersStartTls(features) {
  return findChild2(features, "starttls", NS_TLS) !== undefined;
}
function offersSession(features) {
  const session = findChild2(features, "session", NS_SESSION);
  return session !== undefined && findChild2(session, "optional") === undefined;
}
function offeredMechanisms(features) {
  const mechs = findChild2(features, "mechanisms", NS_SASL);
  if (!mechs)
    return [];
  return findChildren2(mechs, "mechanism").map((m) => text2(m).trim());
}
function chooseMechanism(features, opts) {
  const offered = offeredMechanisms(features);
  if (offered.length === 0) {
    throw new AuthError2("xmpp server offered no SASL mechanisms", { protocol: PROTO3 });
  }
  const forced = opts.mechanisms ? Array.isArray(opts.mechanisms) ? opts.mechanisms : [opts.mechanisms] : null;
  const order = forced ?? MECH_PREFERENCE;
  for (const m of order)
    if (offered.includes(m))
      return m;
  throw new AuthError2(`xmpp: no supported SASL mechanism offered (server: ${offered.join(", ")})`, {
    protocol: PROTO3
  });
}
async function doSasl(writer, xml2, mechanism, opts, timeoutMs) {
  const authcid = jidLocal(opts.jid);
  const decode = (e) => new TextDecoder().decode(fromBase642(text2(e)));
  if (mechanism === "PLAIN") {
    await writer.write(encoder2.encode(serialize2(el2("auth", { xmlns: NS_SASL, mechanism: "PLAIN" }, saslPlain2(authcid, opts.password)))));
    const e = await expectElement(xml2, timeoutMs);
    if (localName2(e.name) === "success")
      return;
    if (localName2(e.name) === "failure")
      throw saslFailure(e);
    throw new ProtocolError2(`xmpp SASL: unexpected <${e.name}>`, { protocol: PROTO3 });
  }
  const client = scramClient2(mechanism, authcid, opts.password);
  await writer.write(encoder2.encode(serialize2(el2("auth", { xmlns: NS_SASL, mechanism }, toBase642(encoder2.encode(client.clientFirst))))));
  let e = await expectElement(xml2, timeoutMs);
  if (localName2(e.name) === "failure")
    throw saslFailure(e);
  if (localName2(e.name) !== "challenge") {
    throw new ProtocolError2(`xmpp SASL: expected challenge, got <${e.name}>`, { protocol: PROTO3 });
  }
  const clientFinal = await client.handleServerFirst(decode(e));
  await writer.write(encoder2.encode(serialize2(el2("response", { xmlns: NS_SASL }, toBase642(encoder2.encode(clientFinal))))));
  e = await expectElement(xml2, timeoutMs);
  if (localName2(e.name) === "failure")
    throw saslFailure(e);
  if (localName2(e.name) === "success") {
    if (text2(e).length > 0)
      await client.verifyServerFinal(decode(e));
    return;
  }
  if (localName2(e.name) === "challenge") {
    await client.verifyServerFinal(decode(e));
    await writer.write(encoder2.encode(serialize2(el2("response", { xmlns: NS_SASL }))));
    const done = await expectElement(xml2, timeoutMs);
    if (localName2(done.name) === "success")
      return;
    throw saslFailure(done);
  }
  throw new ProtocolError2(`xmpp SASL: unexpected <${e.name}>`, { protocol: PROTO3 });
}
async function expectElement(xml2, timeoutMs) {
  for (;; ) {
    const ev = await xml2.readEvent(timeoutMs);
    if (!ev)
      throw new ConnectionError2("xmpp stream closed unexpectedly", { protocol: PROTO3 });
    if (ev.type === "element")
      return ev.element;
    if (ev.type === "close")
      throw new ConnectionError2("xmpp stream closed by server", { protocol: PROTO3 });
  }
}
function saslFailure(e) {
  const condition = firstElement2(e);
  const name = condition ? localName2(condition.name) : "not-authorized";
  return new AuthError2(`xmpp SASL failure: ${name}`, { protocol: PROTO3 });
}
async function _connectOverSocket3(socket, opts) {
  const domain = opts.domain ?? jidDomain(opts.jid);
  const hostname = opts.hostname ?? domain;
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  let active = socket;
  let xml2 = new XmlStreamReader2(active.reader);
  let features = await openStream(active.writer, xml2, domain, timeoutMs);
  if (opts.tls === "starttls" && offersStartTls(features)) {
    await active.writer.write(encoder2.encode(serialize2(el2("starttls", { xmlns: NS_TLS }))));
    const proceed = await expectElement(xml2, timeoutMs);
    if (localName2(proceed.name) !== "proceed") {
      throw new ProtocolError2("xmpp STARTTLS not accepted", { protocol: PROTO3 });
    }
    active = active.startTls({ expectedServerHostname: hostname });
    xml2 = new XmlStreamReader2(active.reader);
    features = await openStream(active.writer, xml2, domain, timeoutMs);
  }
  const mechanism = chooseMechanism(features, opts);
  await doSasl(active.writer, xml2, mechanism, opts, timeoutMs);
  features = await openStream(active.writer, xml2, domain, timeoutMs);
  const session = new XmppSessionImpl(active, xml2, opts, domain);
  await session._bindResource(opts.resource, timeoutMs);
  if (offersSession(features))
    await session._establishSession(timeoutMs);
  session._startPump();
  return session;
}
async function connect3(opts) {
  const domain = opts.domain ?? jidDomain(opts.jid);
  const hostname = opts.hostname ?? domain;
  const port = opts.port ?? (opts.tls === "implicit" ? DEFAULT_TLS_PORT : DEFAULT_PORT);
  const implicit = opts.tls === "implicit";
  const socket = await connect21({
    hostname,
    port,
    tls: implicit ? "on" : opts.tls === "off" ? "off" : "starttls",
    connectTimeoutMs: opts.timeoutMs
  });
  try {
    return await _connectOverSocket3(socket, { ...opts, hostname, domain });
  } catch (err) {
    await socket.close().catch(() => {});
    throw err;
  }
}
async function sendChat2(opts) {
  const session = await connect3(opts);
  try {
    await session.setPresence("online");
    return await session.send({
      to: opts.to,
      body: opts.body,
      type: opts.type,
      subject: opts.subject
    });
  } finally {
    await session.close();
  }
}

export { saslPlain2, scramClient2, hi2, localName2, el2, serialize2, parseFragment2, findChild2, findChildren2, text2, firstElement2, XmlStreamReader2, unescapeXml2, escapeText2, escapeAttr2, _connectOverSocket3, connect3, sendChat2, exports_xmpp };

//# debugId=36FFE9A6F18AA05964756E2164756E21
//# sourceMappingURL=chunk-zfggyqq5.js.map
