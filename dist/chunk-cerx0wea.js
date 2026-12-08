import {
  connect21
} from "./chunk-29h58yw2.js";
import {
  __export
} from "./chunk-q4b9w8ze.js";
import {
  ProtocolError2,
  AuthError2
} from "./chunk-zmfftet9.js";

// src/ldap/index.ts
var exports_ldap = {};
__export(exports_ldap, {
  _sessionOverSocket: () => _sessionOverSocket3,
  and: () => and2,
  approx: () => approx2,
  authenticate: () => authenticate2,
  connect: () => connect10,
  contains: () => contains2,
  encodeFilter: () => encodeFilter2,
  eq: () => eq2,
  escapeDN: () => escapeDN2,
  escapeFilterValue: () => escapeFilterValue2,
  filters: () => filters2,
  gte: () => gte2,
  lte: () => lte2,
  not: () => not2,
  or: () => or2,
  parseFilter: () => parseFilter2,
  present: () => present2,
  search: () => search3,
  substring: () => substring2
});

// src/ldap/ber.ts
var TAG_INTEGER = 2;
var TAG_OCTET_STRING = 4;
var TAG_BOOLEAN = 1;
var TAG_ENUMERATED = 10;
var TAG_SEQUENCE = 48;
var TAG_SET = 49;
var encoder = new TextEncoder;
var decoder = new TextDecoder;
function applicationTag(n, constructed) {
  return 64 | (constructed ? 32 : 0) | n & 31;
}
function contextTag(n, constructed) {
  return 128 | (constructed ? 32 : 0) | n & 31;
}
function encodeLength(len) {
  if (len < 128)
    return new Uint8Array([len]);
  const bytes = [];
  let n = len;
  while (n > 0) {
    bytes.unshift(n & 255);
    n >>= 8;
  }
  return new Uint8Array([128 | bytes.length, ...bytes]);
}
function encodeIntContent(value) {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`BER integer out of safe range: ${value}`);
  }
  const bytes = [];
  let n = value;
  if (n === 0)
    return new Uint8Array([0]);
  const negative = n < 0;
  do {
    bytes.unshift(n & 255);
    n = Math.floor(n / 256);
  } while (n !== 0 && n !== -1);
  if (negative) {
    if ((bytes[0] & 128) === 0)
      bytes.unshift(255);
  } else if ((bytes[0] & 128) !== 0) {
    bytes.unshift(0);
  }
  return new Uint8Array(bytes);
}

class BerWriter {
  tagged(tag, content) {
    const len = encodeLength(content.length);
    const out = new Uint8Array(1 + len.length + content.length);
    out[0] = tag;
    out.set(len, 1);
    out.set(content, 1 + len.length);
    return out;
  }
  integer(value) {
    return this.tagged(TAG_INTEGER, encodeIntContent(value));
  }
  enumerated(value) {
    return this.tagged(TAG_ENUMERATED, encodeIntContent(value));
  }
  octetString(value) {
    const bytes = typeof value === "string" ? encoder.encode(value) : value;
    return this.tagged(TAG_OCTET_STRING, bytes);
  }
  boolean(value) {
    return this.tagged(TAG_BOOLEAN, new Uint8Array([value ? 255 : 0]));
  }
  sequence(children) {
    return this.tagged(TAG_SEQUENCE, concat(children));
  }
  set(children) {
    return this.tagged(TAG_SET, concat(children));
  }
}
function concat(parts) {
  let total = 0;
  for (const p of parts)
    total += p.length;
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

class BerReader {
  #buf;
  #pos;
  #end;
  constructor(buf, start = 0, end = buf.length) {
    this.#buf = buf;
    this.#pos = start;
    this.#end = end;
  }
  hasMore() {
    return this.#pos < this.#end;
  }
  peekTag() {
    if (this.#pos >= this.#end)
      throw new RangeError("BER: peek past end of buffer");
    return this.#buf[this.#pos];
  }
  readElement() {
    const start = this.#pos;
    if (this.#pos >= this.#end)
      throw new RangeError("BER: read past end of buffer");
    const tag = this.#buf[this.#pos++];
    const len = this.#readLength();
    const contentStart = this.#pos;
    const contentEnd = contentStart + len;
    if (contentEnd > this.#end) {
      throw new RangeError(`BER: element length ${len} exceeds available bytes`);
    }
    this.#pos = contentEnd;
    const content = this.#buf.subarray(contentStart, contentEnd);
    return {
      tag,
      content,
      reader: new BerReader(this.#buf, contentStart, contentEnd),
      raw: this.#buf.subarray(start, contentEnd)
    };
  }
  #readLength() {
    if (this.#pos >= this.#end)
      throw new RangeError("BER: truncated length");
    const first = this.#buf[this.#pos++];
    if (first < 128)
      return first;
    const count = first & 127;
    if (count === 0)
      throw new RangeError("BER: indefinite length not supported");
    if (count > 4)
      throw new RangeError("BER: length too large");
    let len = 0;
    for (let i = 0;i < count; i++) {
      if (this.#pos >= this.#end)
        throw new RangeError("BER: truncated long-form length");
      len = len * 256 + this.#buf[this.#pos++];
    }
    return len;
  }
  sequence() {
    const el = this.readElement();
    if (el.tag !== TAG_SEQUENCE) {
      throw new RangeError(`BER: expected SEQUENCE (0x30), got 0x${el.tag.toString(16)}`);
    }
    return el.reader;
  }
  integer() {
    const el = this.readElement();
    if (el.tag !== TAG_INTEGER && el.tag !== TAG_ENUMERATED) {
      throw new RangeError(`BER: expected INTEGER/ENUMERATED, got 0x${el.tag.toString(16)}`);
    }
    return decodeIntContent(el.content);
  }
  enumerated() {
    return this.integer();
  }
  octetString() {
    return this.readElement().content;
  }
  octetStringText() {
    return decoder.decode(this.octetString());
  }
}
function decodeIntContent(bytes) {
  if (bytes.length === 0)
    return 0;
  let value = bytes[0] & 128 ? -1 : 0;
  for (const b of bytes)
    value = value * 256 + b;
  return value;
}

// src/ldap/filter.ts
var encoder2 = new TextEncoder;
var writer = new BerWriter;
var TAG_AND = 0;
var TAG_OR = 1;
var TAG_NOT = 2;
var TAG_EQUALITY = 3;
var TAG_SUBSTRINGS = 4;
var TAG_GREATER_OR_EQUAL = 5;
var TAG_LESS_OR_EQUAL = 6;
var TAG_PRESENT = 7;
var TAG_APPROX = 8;
var SUB_INITIAL = 0;
var SUB_ANY = 1;
var SUB_FINAL = 2;
function encodeFilter2(f) {
  switch (f.type) {
    case "and":
    case "or": {
      if (f.filters.length === 0)
        throw new RangeError(`${f.type} filter needs >= 1 member`);
      const tag = contextTag(f.type === "and" ? TAG_AND : TAG_OR, true);
      return writer.tagged(tag, concat2(f.filters.map(encodeFilter2)));
    }
    case "not":
      return writer.tagged(contextTag(TAG_NOT, true), encodeFilter2(f.filter));
    case "present":
      return writer.tagged(contextTag(TAG_PRESENT, false), encoder2.encode(f.attribute));
    case "substrings":
      return encodeSubstrings(f);
    case "equalityMatch":
      return encodeAva(TAG_EQUALITY, f);
    case "greaterOrEqual":
      return encodeAva(TAG_GREATER_OR_EQUAL, f);
    case "lessOrEqual":
      return encodeAva(TAG_LESS_OR_EQUAL, f);
    case "approxMatch":
      return encodeAva(TAG_APPROX, f);
  }
}
function encodeAva(tagNum, f) {
  const content = concat2([writer.octetString(f.attribute), writer.octetString(f.value)]);
  return writer.tagged(contextTag(tagNum, true), content);
}
function encodeSubstrings(f) {
  const pieces = [];
  if (f.initial !== undefined) {
    pieces.push(writer.tagged(contextTag(SUB_INITIAL, false), encoder2.encode(f.initial)));
  }
  for (const a of f.any ?? []) {
    pieces.push(writer.tagged(contextTag(SUB_ANY, false), encoder2.encode(a)));
  }
  if (f.final !== undefined) {
    pieces.push(writer.tagged(contextTag(SUB_FINAL, false), encoder2.encode(f.final)));
  }
  if (pieces.length === 0)
    throw new RangeError("substrings filter needs >= 1 piece");
  const content = concat2([writer.octetString(f.attribute), writer.sequence(pieces)]);
  return writer.tagged(contextTag(TAG_SUBSTRINGS, true), content);
}
function concat2(parts) {
  let total = 0;
  for (const p of parts)
    total += p.length;
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}
function parseFilter2(input) {
  const p = new FilterParser(input);
  const f = p.parseFilter();
  p.expectEnd();
  return f;
}

class FilterParser {
  #s;
  #i = 0;
  constructor(s) {
    this.#s = s;
  }
  parseFilter() {
    this.#expect("(");
    const f = this.#parseFilterComp();
    this.#expect(")");
    return f;
  }
  #parseFilterComp() {
    const c = this.#peek();
    if (c === "&" || c === "|") {
      this.#i++;
      const filters = this.#parseFilterList();
      return { type: c === "&" ? "and" : "or", filters };
    }
    if (c === "!") {
      this.#i++;
      const filter = this.parseFilter();
      return { type: "not", filter };
    }
    return this.#parseItem();
  }
  #parseFilterList() {
    const list = [];
    while (this.#peek() === "(")
      list.push(this.parseFilter());
    if (list.length === 0)
      throw new SyntaxError("filter: empty &/| list");
    return list;
  }
  #parseItem() {
    const attr = this.#readAttribute();
    const op = this.#readOp();
    const value = this.#readValue();
    if (op === ">=")
      return { type: "greaterOrEqual", attribute: attr, value };
    if (op === "<=")
      return { type: "lessOrEqual", attribute: attr, value };
    if (op === "~=")
      return { type: "approxMatch", attribute: attr, value };
    if (value === "*")
      return { type: "present", attribute: attr };
    if (value.includes("*"))
      return this.#substrings(attr, value);
    return { type: "equalityMatch", attribute: attr, value };
  }
  #substrings(attr, value) {
    const parts = value.split("*");
    const initial = parts[0] !== "" ? parts[0] : undefined;
    const final = parts[parts.length - 1] !== "" ? parts[parts.length - 1] : undefined;
    const any = parts.slice(1, -1).filter((s) => s !== "");
    const out = { type: "substrings", attribute: attr };
    if (initial !== undefined)
      out.initial = initial;
    if (any.length > 0)
      out.any = any;
    if (final !== undefined)
      out.final = final;
    return out;
  }
  #readAttribute() {
    const start = this.#i;
    while (this.#i < this.#s.length && !"=<>~()".includes(this.#s[this.#i]))
      this.#i++;
    const attr = this.#s.slice(start, this.#i).trim();
    if (attr === "")
      throw new SyntaxError("filter: missing attribute");
    return attr;
  }
  #readOp() {
    const c = this.#peek();
    if (c === "=") {
      this.#i++;
      return "=";
    }
    if (c === ">" || c === "<" || c === "~") {
      if (this.#s[this.#i + 1] !== "=")
        throw new SyntaxError(`filter: expected '=' after '${c}'`);
      this.#i += 2;
      return c + "=";
    }
    throw new SyntaxError(`filter: expected comparison operator, got '${c}'`);
  }
  #readValue() {
    const start = this.#i;
    while (this.#i < this.#s.length && this.#s[this.#i] !== ")")
      this.#i++;
    return this.#s.slice(start, this.#i);
  }
  #peek() {
    if (this.#i >= this.#s.length)
      throw new SyntaxError("filter: unexpected end of input");
    return this.#s[this.#i];
  }
  #expect(ch) {
    if (this.#peek() !== ch)
      throw new SyntaxError(`filter: expected '${ch}' at ${this.#i}`);
    this.#i++;
  }
  expectEnd() {
    if (this.#i !== this.#s.length)
      throw new SyntaxError("filter: trailing characters");
  }
}
// src/ldap/builders.ts
function escapeFilterValue2(value) {
  let out = "";
  for (const ch of value) {
    switch (ch) {
      case "\\":
        out += "\\5c";
        break;
      case "*":
        out += "\\2a";
        break;
      case "(":
        out += "\\28";
        break;
      case ")":
        out += "\\29";
        break;
      case "\x00":
        out += "\\00";
        break;
      default:
        out += ch;
    }
  }
  return out;
}
function escapeDN2(value) {
  let out = "";
  for (let i = 0;i < value.length; i++) {
    const ch = value[i];
    const edgeSpace = ch === " " && (i === 0 || i === value.length - 1);
    const leadingHash = ch === "#" && i === 0;
    if (edgeSpace || leadingHash || ',+"\\<>;='.includes(ch)) {
      out += "\\" + ch;
    } else {
      out += ch;
    }
  }
  return out;
}
function and2(...f) {
  return { type: "and", filters: f };
}
function or2(...f) {
  return { type: "or", filters: f };
}
function not2(f) {
  return { type: "not", filter: f };
}
function eq2(attr, value) {
  return { type: "equalityMatch", attribute: attr, value };
}
function present2(attr) {
  return { type: "present", attribute: attr };
}
function gte2(attr, value) {
  return { type: "greaterOrEqual", attribute: attr, value };
}
function lte2(attr, value) {
  return { type: "lessOrEqual", attribute: attr, value };
}
function approx2(attr, value) {
  return { type: "approxMatch", attribute: attr, value };
}
function substring2(attr, parts) {
  const any = (parts.any ?? []).filter((s) => s !== "");
  const hasInitial = parts.initial !== undefined && parts.initial !== "";
  const hasFinal = parts.final !== undefined && parts.final !== "";
  if (!hasInitial && !hasFinal && any.length === 0) {
    throw new RangeError("substring filter needs at least one of initial/any/final");
  }
  const out = { type: "substrings", attribute: attr };
  if (hasInitial)
    out.initial = parts.initial;
  if (any.length > 0)
    out.any = any;
  if (hasFinal)
    out.final = parts.final;
  return out;
}
function contains2(attr, text) {
  return { type: "substrings", attribute: attr, any: [text] };
}
var filters2 = {
  and: and2,
  or: or2,
  not: not2,
  eq: eq2,
  present: present2,
  gte: gte2,
  lte: lte2,
  approx: approx2,
  substring: substring2,
  contains: contains2,
  escapeFilterValue: escapeFilterValue2,
  escapeDN: escapeDN2
};

// src/ldap/index.ts
var DEFAULT_LDAP_PORT = 389;
var PROTO = "ldap";
var STARTTLS_OID = "1.3.6.1.4.1.1466.20037";
var decoder2 = new TextDecoder;
var writer2 = new BerWriter;
var OP_BIND_REQUEST = 0;
var OP_BIND_RESPONSE = 1;
var OP_UNBIND_REQUEST = 2;
var OP_SEARCH_REQUEST = 3;
var OP_SEARCH_RESULT_ENTRY = 4;
var OP_SEARCH_RESULT_DONE = 5;
var OP_EXTENDED_REQUEST = 23;
var OP_EXTENDED_RESPONSE = 24;
var AUTH_SIMPLE = 0;
var EXT_REQUEST_NAME = 0;
var SCOPE_CODE = { base: 0, one: 1, sub: 2 };
var RESULT_SUCCESS = 0;
var RESULT_SIZE_LIMIT_EXCEEDED = 4;
var RESULT_INVALID_CREDENTIALS = 49;
async function connect10(opts) {
  const tls = opts.tls ?? "off";
  const port = opts.port ?? DEFAULT_LDAP_PORT;
  let socket = await connect21({
    hostname: opts.hostname,
    port,
    tls: tls === "implicit" ? "on" : tls === "starttls" ? "starttls" : "off",
    connectTimeoutMs: opts.timeoutMs
  });
  if (tls === "starttls") {
    socket = await runStartTls(socket, opts);
  }
  return _sessionOverSocket3(socket, opts);
}
async function search3(opts) {
  const session = await connect10(opts);
  try {
    return await session.search(opts);
  } finally {
    await session.close();
  }
}
async function authenticate2(opts) {
  const session = await connect10({
    hostname: opts.hostname,
    port: opts.port,
    tls: opts.tls,
    expectedServerHostname: opts.expectedServerHostname,
    bindDN: opts.bindDN,
    password: opts.bindDN !== undefined ? opts.bindPassword ?? "" : undefined,
    timeoutMs: opts.timeoutMs
  });
  try {
    const entry = await session.findOne({
      base: opts.base,
      scope: opts.scope ?? "sub",
      filter: opts.userFilter,
      attributes: opts.attributes
    });
    if (entry === null)
      return null;
    try {
      await session.bind(entry.dn, opts.password);
      return entry;
    } catch (err) {
      if (err instanceof AuthError2)
        return null;
      throw err;
    }
  } finally {
    await session.close();
  }
}
async function runStartTls(socket, opts) {
  const msgId = 1;
  const body = writer2.tagged(contextTag(EXT_REQUEST_NAME, false), new TextEncoder().encode(STARTTLS_OID));
  const req = writer2.sequence([
    writer2.integer(msgId),
    writer2.tagged(applicationTag(OP_EXTENDED_REQUEST, true), body)
  ]);
  await socket.writer.write(req);
  const { op, body: respBody } = await readMessage(socket.reader, msgId, opts.timeoutMs);
  if (op !== OP_EXTENDED_RESPONSE) {
    throw new ProtocolError2(`StartTLS: expected ExtendedResponse, got op ${op}`, {
      protocol: PROTO
    });
  }
  const code = respBody.enumerated();
  if (code !== RESULT_SUCCESS) {
    const matched = respBody.octetStringText();
    const diag = respBody.octetStringText();
    throw new ProtocolError2(`StartTLS rejected (code ${code}): ${diag || matched}`, {
      protocol: PROTO
    });
  }
  return socket.startTls({ expectedServerHostname: opts.expectedServerHostname ?? opts.hostname });
}
async function _sessionOverSocket3(socket, opts) {
  const session = new LdapSessionImpl(socket, opts.timeoutMs);
  if (opts.bindDN !== undefined) {
    await session.bind(opts.bindDN, opts.password ?? "");
  }
  return session;
}

class LdapSessionImpl {
  #socket;
  #timeoutMs;
  #nextId = 1;
  constructor(socket, timeoutMs) {
    this.#socket = socket;
    this.#timeoutMs = timeoutMs;
  }
  get #reader() {
    return this.#socket.reader;
  }
  get #writer() {
    return this.#socket.writer;
  }
  async bind(dn, password) {
    const id = this.#nextId++;
    const body = concat3([
      writer2.integer(3),
      writer2.octetString(dn),
      writer2.tagged(contextTag(AUTH_SIMPLE, false), new TextEncoder().encode(password))
    ]);
    const req = writer2.sequence([
      writer2.integer(id),
      writer2.tagged(applicationTag(OP_BIND_REQUEST, true), body)
    ]);
    await this.#writer.write(req);
    const { op, body: resp } = await readMessage(this.#reader, id, this.#timeoutMs);
    if (op !== OP_BIND_RESPONSE) {
      throw new ProtocolError2(`bind: expected BindResponse, got op ${op}`, { protocol: PROTO });
    }
    const code = resp.enumerated();
    if (code === RESULT_SUCCESS)
      return;
    const matched = resp.octetStringText();
    const diag = resp.octetStringText();
    const message = diag || matched || `result code ${code}`;
    if (code === RESULT_INVALID_CREDENTIALS) {
      throw new AuthError2(`bind rejected: ${message}`, { protocol: PROTO });
    }
    throw new ProtocolError2(`bind failed (code ${code}): ${message}`, { protocol: PROTO });
  }
  async search(opts) {
    return this.#runSearch(opts);
  }
  async findOne(opts) {
    const entries = await this.#runSearch({ ...opts, sizeLimit: 1 });
    return entries[0] ?? null;
  }
  async#runSearch(opts) {
    const id = this.#nextId++;
    await this.#writer.write(this.#encodeSearchRequest(id, opts));
    const entries = [];
    for (;; ) {
      const { op, body } = await readMessage(this.#reader, id, this.#timeoutMs);
      if (op === OP_SEARCH_RESULT_ENTRY) {
        entries.push(parseSearchEntry(body));
        continue;
      }
      if (op === OP_SEARCH_RESULT_DONE) {
        const code = body.enumerated();
        if (code === RESULT_SUCCESS || code === RESULT_SIZE_LIMIT_EXCEEDED)
          return entries;
        const matched = body.octetStringText();
        const diag = body.octetStringText();
        throw new ProtocolError2(`search failed (code ${code}): ${diag || matched}`, {
          protocol: PROTO
        });
      }
    }
  }
  #encodeSearchRequest(id, opts) {
    const scope = SCOPE_CODE[opts.scope ?? "sub"];
    const filterSrc = opts.filter ?? "(objectClass=*)";
    const filter = typeof filterSrc === "string" ? parseFilter2(filterSrc) : filterSrc;
    const attrElems = (opts.attributes ?? []).map((a) => writer2.octetString(a));
    const body = concat3([
      writer2.octetString(opts.base),
      writer2.enumerated(scope),
      writer2.enumerated(0),
      writer2.integer(opts.sizeLimit ?? 0),
      writer2.integer(0),
      writer2.boolean(false),
      encodeFilter2(filter),
      writer2.sequence(attrElems)
    ]);
    return writer2.sequence([
      writer2.integer(id),
      writer2.tagged(applicationTag(OP_SEARCH_REQUEST, true), body)
    ]);
  }
  async close() {
    try {
      const id = this.#nextId++;
      const req = writer2.sequence([
        writer2.integer(id),
        writer2.tagged(applicationTag(OP_UNBIND_REQUEST, false), new Uint8Array(0))
      ]);
      await this.#writer.write(req).catch(() => {});
    } finally {
      await this.#socket.close();
    }
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
async function readMessage(reader, expectedId, timeoutMs) {
  const header = await readElementHeader(reader, timeoutMs);
  if (header.tag !== 48) {
    throw new ProtocolError2(`expected LDAPMessage SEQUENCE, got tag 0x${header.tag.toString(16)}`, {
      protocol: PROTO
    });
  }
  const content = await reader.readN(header.length, timeoutMs);
  const seq = new BerReader(content);
  const id = seq.integer();
  if (id !== expectedId) {
    throw new ProtocolError2(`message ID mismatch: expected ${expectedId}, got ${id}`, {
      protocol: PROTO
    });
  }
  const opElem = seq.readElement();
  const op = opElem.tag & 31;
  return { op, body: opElem.reader };
}
async function readElementHeader(reader, timeoutMs) {
  const tag = (await reader.readN(1, timeoutMs))[0];
  const first = (await reader.readN(1, timeoutMs))[0];
  if (first < 128)
    return { tag, length: first };
  const count = first & 127;
  if (count === 0) {
    throw new ProtocolError2("indefinite-length LDAPMessage not supported", { protocol: PROTO });
  }
  if (count > 4)
    throw new ProtocolError2("LDAPMessage length too large", { protocol: PROTO });
  const lenBytes = await reader.readN(count, timeoutMs);
  let length = 0;
  for (const b of lenBytes)
    length = length * 256 + b;
  return { tag, length };
}
function parseSearchEntry(body) {
  const dn = body.octetStringText();
  const attributes = {};
  const attrSeq = body.sequence();
  while (attrSeq.hasMore()) {
    const attr = attrSeq.readElement().reader;
    const type = attr.octetStringText();
    const vals = [];
    const valSet = attr.readElement().reader;
    while (valSet.hasMore())
      vals.push(decoder2.decode(valSet.octetString()));
    attributes[type] = vals;
  }
  return { dn, attributes };
}
function concat3(parts) {
  let total = 0;
  for (const p of parts)
    total += p.length;
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

export { encodeFilter2, parseFilter2, escapeFilterValue2, escapeDN2, and2, or2, not2, eq2, present2, gte2, lte2, approx2, substring2, contains2, filters2, connect10, search3, authenticate2, _sessionOverSocket3, exports_ldap };

//# debugId=D45A42F1F79F0AD764756E2164756E21
//# sourceMappingURL=chunk-cerx0wea.js.map
