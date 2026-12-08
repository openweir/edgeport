import {
  toHex2,
  fromHex2,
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
  TimeoutError2
} from "./chunk-zmfftet9.js";

// src/dns/index.ts
var exports_dns = {};
__export(exports_dns, {
  DEFAULT_RESOLVER: () => DEFAULT_RESOLVER2,
  DEFAULT_UDP_PAYLOAD_SIZE: () => DEFAULT_UDP_PAYLOAD_SIZE2,
  HEADER_LENGTH: () => HEADER_LENGTH2,
  MAX_LABEL_LENGTH: () => MAX_LABEL_LENGTH2,
  MAX_MESSAGE_LENGTH: () => MAX_MESSAGE_LENGTH2,
  MAX_NAME_LENGTH: () => MAX_NAME_LENGTH2,
  Opcode: () => Opcode2,
  RESOLVERS: () => RESOLVERS2,
  RecordClass: () => RecordClass2,
  RecordType: () => RecordType2,
  ResponseCode: () => ResponseCode2,
  _connectOverSocket: () => _connectOverSocket2,
  connect: () => connect2,
  decodeFlags: () => decodeFlags2,
  decodeMessage: () => decodeMessage2,
  decodeName: () => decodeName2,
  decodeOpt: () => decodeOpt2,
  encodeFlags: () => encodeFlags2,
  encodeMessage: () => encodeMessage2,
  encodeName: () => encodeName2,
  encodeOptRecord: () => encodeOptRecord2,
  encodeQuestion: () => encodeQuestion2,
  encodeRdata: () => encodeRdata2,
  formatIpv6: () => formatIpv62,
  lookup: () => lookup2,
  parseIpv4: () => parseIpv42,
  parseIpv6: () => parseIpv62,
  query: () => query2,
  record: () => record2,
  recordTypeName: () => recordTypeName2,
  recordTypeNumber: () => recordTypeNumber2,
  resolve: () => resolve2,
  resolve4: () => resolve42,
  resolve6: () => resolve62,
  resolveCaa: () => resolveCaa2,
  resolveCname: () => resolveCname2,
  resolveDnskey: () => resolveDnskey2,
  resolveDs: () => resolveDs2,
  resolveHttps: () => resolveHttps2,
  resolveMx: () => resolveMx2,
  resolveNaptr: () => resolveNaptr2,
  resolveNs: () => resolveNs2,
  resolvePtr: () => resolvePtr2,
  resolveSoa: () => resolveSoa2,
  resolveSrv: () => resolveSrv2,
  resolveSshfp: () => resolveSshfp2,
  resolveTlsa: () => resolveTlsa2,
  resolveTxt: () => resolveTxt2,
  reverse: () => reverse2,
  reverseName: () => reverseName2
});

// src/dns/message.ts
var PROTO = "dns";
var encoder = new TextEncoder;
var HEADER_LENGTH2 = 12;
var MAX_MESSAGE_LENGTH2 = 65535;
var DEFAULT_UDP_PAYLOAD_SIZE2 = 4096;
var MAX_LABEL_LENGTH2 = 63;
var MAX_NAME_LENGTH2 = 255;
var RecordType2;
((RecordType) => {
  RecordType[RecordType["A"] = 1] = "A";
  RecordType[RecordType["NS"] = 2] = "NS";
  RecordType[RecordType["CNAME"] = 5] = "CNAME";
  RecordType[RecordType["SOA"] = 6] = "SOA";
  RecordType[RecordType["PTR"] = 12] = "PTR";
  RecordType[RecordType["MX"] = 15] = "MX";
  RecordType[RecordType["TXT"] = 16] = "TXT";
  RecordType[RecordType["AAAA"] = 28] = "AAAA";
  RecordType[RecordType["SRV"] = 33] = "SRV";
  RecordType[RecordType["NAPTR"] = 35] = "NAPTR";
  RecordType[RecordType["OPT"] = 41] = "OPT";
  RecordType[RecordType["DS"] = 43] = "DS";
  RecordType[RecordType["SSHFP"] = 44] = "SSHFP";
  RecordType[RecordType["RRSIG"] = 46] = "RRSIG";
  RecordType[RecordType["NSEC"] = 47] = "NSEC";
  RecordType[RecordType["DNSKEY"] = 48] = "DNSKEY";
  RecordType[RecordType["TLSA"] = 52] = "TLSA";
  RecordType[RecordType["SVCB"] = 64] = "SVCB";
  RecordType[RecordType["HTTPS"] = 65] = "HTTPS";
  RecordType[RecordType["CAA"] = 257] = "CAA";
  RecordType[RecordType["ANY"] = 255] = "ANY";
})(RecordType2 ||= {});
var RecordClass2;
((RecordClass) => {
  RecordClass[RecordClass["IN"] = 1] = "IN";
  RecordClass[RecordClass["CH"] = 3] = "CH";
  RecordClass[RecordClass["HS"] = 4] = "HS";
  RecordClass[RecordClass["NONE"] = 254] = "NONE";
  RecordClass[RecordClass["ANY"] = 255] = "ANY";
})(RecordClass2 ||= {});
var Opcode2;
((Opcode) => {
  Opcode[Opcode["QUERY"] = 0] = "QUERY";
  Opcode[Opcode["IQUERY"] = 1] = "IQUERY";
  Opcode[Opcode["STATUS"] = 2] = "STATUS";
  Opcode[Opcode["NOTIFY"] = 4] = "NOTIFY";
  Opcode[Opcode["UPDATE"] = 5] = "UPDATE";
})(Opcode2 ||= {});
var ResponseCode2;
((ResponseCode) => {
  ResponseCode[ResponseCode["NOERROR"] = 0] = "NOERROR";
  ResponseCode[ResponseCode["FORMERR"] = 1] = "FORMERR";
  ResponseCode[ResponseCode["SERVFAIL"] = 2] = "SERVFAIL";
  ResponseCode[ResponseCode["NXDOMAIN"] = 3] = "NXDOMAIN";
  ResponseCode[ResponseCode["NOTIMP"] = 4] = "NOTIMP";
  ResponseCode[ResponseCode["REFUSED"] = 5] = "REFUSED";
  ResponseCode[ResponseCode["YXDOMAIN"] = 6] = "YXDOMAIN";
  ResponseCode[ResponseCode["YXRRSET"] = 7] = "YXRRSET";
  ResponseCode[ResponseCode["NXRRSET"] = 8] = "NXRRSET";
  ResponseCode[ResponseCode["NOTAUTH"] = 9] = "NOTAUTH";
  ResponseCode[ResponseCode["NOTZONE"] = 10] = "NOTZONE";
})(ResponseCode2 ||= {});
function packFlags(f) {
  let w = 0;
  if (f.qr)
    w |= 32768;
  w |= (f.opcode & 15) << 11;
  if (f.aa)
    w |= 1024;
  if (f.tc)
    w |= 512;
  if (f.rd)
    w |= 256;
  if (f.ra)
    w |= 128;
  if (f.z)
    w |= 64;
  if (f.ad)
    w |= 32;
  if (f.cd)
    w |= 16;
  w |= f.rcode & 15;
  return w & 65535;
}
function unpackFlags(w) {
  return {
    qr: (w & 32768) !== 0,
    opcode: w >> 11 & 15,
    aa: (w & 1024) !== 0,
    tc: (w & 512) !== 0,
    rd: (w & 256) !== 0,
    ra: (w & 128) !== 0,
    z: (w & 64) !== 0,
    ad: (w & 32) !== 0,
    cd: (w & 16) !== 0,
    rcode: w & 15
  };
}
function encodeFlags2(flags) {
  return packFlags(flags);
}
function decodeFlags2(word) {
  return unpackFlags(word);
}
function typeNumber(t) {
  return typeof t === "number" ? t : RecordType2[t];
}
function encodeName2(name) {
  const trimmed = name.endsWith(".") ? name.slice(0, -1) : name;
  const labels = trimmed.length === 0 ? [] : trimmed.split(".");
  const parts = [];
  let total = 1;
  for (const label of labels) {
    const bytes = encoder.encode(label);
    if (bytes.length === 0) {
      throw new ProtocolError2(`empty label in name "${name}"`, { protocol: PROTO });
    }
    if (bytes.length > MAX_LABEL_LENGTH2) {
      throw new ProtocolError2(`label exceeds ${MAX_LABEL_LENGTH2} octets in "${name}"`, {
        protocol: PROTO
      });
    }
    const chunk = new Uint8Array(bytes.length + 1);
    chunk[0] = bytes.length;
    chunk.set(bytes, 1);
    parts.push(chunk);
    total += chunk.length;
  }
  if (total > MAX_NAME_LENGTH2) {
    throw new ProtocolError2(`name "${name}" exceeds ${MAX_NAME_LENGTH2} octets`, {
      protocol: PROTO
    });
  }
  const out = new Uint8Array(total);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  out[at] = 0;
  return out;
}
function decodeLabel(bytes) {
  let out = "";
  for (const b of bytes) {
    if (b === 46)
      out += "\\.";
    else if (b === 92)
      out += "\\\\";
    else if (b < 32 || b > 126)
      out += "\\" + b.toString().padStart(3, "0");
    else
      out += String.fromCharCode(b);
  }
  return out;
}
function decodeName2(msg, offset) {
  const labels = [];
  let at = offset;
  let next = -1;
  const seen = new Set;
  for (;; ) {
    if (at >= msg.length) {
      throw new ProtocolError2("name runs past the end of the message", { protocol: PROTO });
    }
    const len = msg[at];
    const kind = len & 192;
    if (kind === 0) {
      if (len === 0) {
        at += 1;
        if (next === -1)
          next = at;
        break;
      }
      const start = at + 1;
      const end = start + len;
      if (end > msg.length) {
        throw new ProtocolError2("label runs past the end of the message", { protocol: PROTO });
      }
      labels.push(decodeLabel(msg.subarray(start, end)));
      at = end;
    } else if (kind === 192) {
      if (at + 1 >= msg.length) {
        throw new ProtocolError2("truncated compression pointer", { protocol: PROTO });
      }
      const ptr = (len & 63) << 8 | msg[at + 1];
      if (next === -1)
        next = at + 2;
      if (seen.has(at)) {
        throw new ProtocolError2("compression pointer loop", { protocol: PROTO });
      }
      seen.add(at);
      at = ptr;
    } else {
      throw new ProtocolError2(`reserved label length bits 0x${kind.toString(16)}`, {
        protocol: PROTO
      });
    }
  }
  return { name: labels.join("."), next };
}

class MessageReader {
  msg;
  #view;
  off;
  end;
  constructor(msg, off, end) {
    this.msg = msg;
    this.#view = new DataView(msg.buffer, msg.byteOffset, msg.byteLength);
    this.off = off;
    this.end = end;
  }
  get remaining() {
    return this.end - this.off;
  }
  u8() {
    if (this.off + 1 > this.end) {
      throw new ProtocolError2("message truncated reading a byte", { protocol: PROTO });
    }
    return this.#view.getUint8(this.off++);
  }
  u16() {
    if (this.off + 2 > this.end) {
      throw new ProtocolError2("message truncated reading a uint16", { protocol: PROTO });
    }
    const v = this.#view.getUint16(this.off, false);
    this.off += 2;
    return v;
  }
  u32() {
    if (this.off + 4 > this.end) {
      throw new ProtocolError2("message truncated reading a uint32", { protocol: PROTO });
    }
    const v = this.#view.getUint32(this.off, false);
    this.off += 4;
    return v;
  }
  bytes(n) {
    if (this.off + n > this.end) {
      throw new ProtocolError2("message truncated reading octets", { protocol: PROTO });
    }
    const out = this.msg.slice(this.off, this.off + n);
    this.off += n;
    return out;
  }
  charString() {
    const n = this.u8();
    return this.bytes(n);
  }
  name() {
    const { name, next } = decodeName2(this.msg, this.off);
    this.off = next;
    return name;
  }
}
function formatIpv4(bytes) {
  return `${bytes[0]}.${bytes[1]}.${bytes[2]}.${bytes[3]}`;
}
function formatIpv62(bytes) {
  if (bytes.length !== 16) {
    throw new ProtocolError2("ipv6 address must be 16 octets", { protocol: PROTO });
  }
  const groups = [];
  for (let i = 0;i < 16; i += 2)
    groups.push((bytes[i] << 8 | bytes[i + 1]) >>> 0);
  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;
  for (let i = 0;i < 8; i++) {
    if (groups[i] === 0) {
      if (curStart < 0)
        curStart = i;
      curLen++;
      if (curLen > bestLen) {
        bestLen = curLen;
        bestStart = curStart;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }
  if (bestLen < 2)
    return groups.map((g) => g.toString(16)).join(":");
  const head = groups.slice(0, bestStart).map((g) => g.toString(16)).join(":");
  const tail = groups.slice(bestStart + bestLen).map((g) => g.toString(16)).join(":");
  return `${head}::${tail}`;
}
function parseIpv42(ip) {
  const parts = ip.split(".");
  if (parts.length !== 4) {
    throw new ProtocolError2(`invalid ipv4 address "${ip}"`, { protocol: PROTO });
  }
  const out = new Uint8Array(4);
  for (let i = 0;i < 4; i++) {
    const n = Number(parts[i]);
    if (!Number.isInteger(n) || n < 0 || n > 255 || !/^\d+$/.test(parts[i])) {
      throw new ProtocolError2(`invalid ipv4 octet in "${ip}"`, { protocol: PROTO });
    }
    out[i] = n;
  }
  return out;
}
function parseIpv62(ip) {
  const halves = ip.split("::");
  if (halves.length > 2) {
    throw new ProtocolError2(`invalid ipv6 address "${ip}" (multiple "::")`, { protocol: PROTO });
  }
  const expand = (part) => {
    if (part === "")
      return [];
    const out = [];
    const tokens = part.split(":");
    for (let i = 0;i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.includes(".")) {
        const v4 = parseIpv42(tok);
        out.push(v4[0] << 8 | v4[1], v4[2] << 8 | v4[3]);
      } else {
        if (!/^[0-9a-fA-F]{1,4}$/.test(tok)) {
          throw new ProtocolError2(`invalid ipv6 group "${tok}" in "${ip}"`, { protocol: PROTO });
        }
        out.push(Number.parseInt(tok, 16));
      }
    }
    return out;
  };
  const head = expand(halves[0]);
  const tail = halves.length === 2 ? expand(halves[1]) : null;
  let groups;
  if (tail === null) {
    groups = head;
  } else {
    const gap = 8 - head.length - tail.length;
    if (gap < 1) {
      throw new ProtocolError2(`invalid ipv6 address "${ip}"`, { protocol: PROTO });
    }
    groups = [...head, ...new Array(gap).fill(0), ...tail];
  }
  if (groups.length !== 8) {
    throw new ProtocolError2(`invalid ipv6 address "${ip}" (expected 8 groups)`, {
      protocol: PROTO
    });
  }
  const out = new Uint8Array(16);
  for (let i = 0;i < 8; i++) {
    out[i * 2] = groups[i] >> 8 & 255;
    out[i * 2 + 1] = groups[i] & 255;
  }
  return out;
}
function parseRdata(type, msg, start, length) {
  const end = start + length;
  const r = new MessageReader(msg, start, end);
  switch (type) {
    case 1 /* A */:
      return formatIpv4(r.bytes(4));
    case 28 /* AAAA */:
      return formatIpv62(r.bytes(16));
    case 2 /* NS */:
    case 5 /* CNAME */:
    case 12 /* PTR */:
      return r.name();
    case 15 /* MX */: {
      const preference = r.u16();
      const exchange = r.name();
      return { preference, exchange };
    }
    case 16 /* TXT */: {
      const strings = [];
      while (r.remaining > 0)
        strings.push(new TextDecoder().decode(r.charString()));
      return strings;
    }
    case 6 /* SOA */:
      return {
        mname: r.name(),
        rname: r.name(),
        serial: r.u32(),
        refresh: r.u32(),
        retry: r.u32(),
        expire: r.u32(),
        minimum: r.u32()
      };
    case 33 /* SRV */: {
      const priority = r.u16();
      const weight = r.u16();
      const port = r.u16();
      const target = r.name();
      return { priority, weight, port, target };
    }
    case 257 /* CAA */: {
      const flags = r.u8();
      const tag = new TextDecoder().decode(r.charString());
      const value = new TextDecoder().decode(r.bytes(r.remaining));
      return { flags, tag, value };
    }
    case 35 /* NAPTR */: {
      const order = r.u16();
      const preference = r.u16();
      const flags = new TextDecoder().decode(r.charString());
      const service = new TextDecoder().decode(r.charString());
      const regexp = new TextDecoder().decode(r.charString());
      const replacement = r.name();
      return { order, preference, flags, service, regexp, replacement };
    }
    case 44 /* SSHFP */: {
      const algorithm = r.u8();
      const fpType = r.u8();
      return { algorithm, fpType, fingerprint: toHex2(r.bytes(r.remaining)) };
    }
    case 43 /* DS */: {
      const keyTag = r.u16();
      const algorithm = r.u8();
      const digestType = r.u8();
      return {
        keyTag,
        algorithm,
        digestType,
        digest: toHex2(r.bytes(r.remaining))
      };
    }
    case 48 /* DNSKEY */: {
      const flags = r.u16();
      const protocol = r.u8();
      const algorithm = r.u8();
      return {
        flags,
        protocol,
        algorithm,
        publicKey: toBase642(r.bytes(r.remaining))
      };
    }
    case 52 /* TLSA */: {
      const usage = r.u8();
      const selector = r.u8();
      const matchingType = r.u8();
      return {
        usage,
        selector,
        matchingType,
        cert: toHex2(r.bytes(r.remaining))
      };
    }
    case 46 /* RRSIG */: {
      const typeCovered = r.u16();
      const algorithm = r.u8();
      const labels = r.u8();
      const originalTtl = r.u32();
      const expiration = r.u32();
      const inception = r.u32();
      const keyTag = r.u16();
      const signerName = r.name();
      return {
        typeCovered,
        algorithm,
        labels,
        originalTtl,
        expiration,
        inception,
        keyTag,
        signerName,
        signature: toBase642(r.bytes(r.remaining))
      };
    }
    case 64 /* SVCB */:
    case 65 /* HTTPS */: {
      const priority = r.u16();
      const target = r.name();
      const params = [];
      while (r.remaining >= 4) {
        const key = r.u16();
        const len = r.u16();
        params.push({ key, value: r.bytes(len) });
      }
      return { priority, target, params };
    }
    case 41 /* OPT */: {
      const options = [];
      while (r.remaining >= 4) {
        const code = r.u16();
        const len = r.u16();
        options.push({ code, value: r.bytes(len) });
      }
      return { udpPayloadSize: 0, dnssecOk: false, extendedRcode: 0, version: 0, options };
    }
    default:
      return msg.slice(start, end);
  }
}
function concat(chunks) {
  let total = 0;
  for (const c of chunks)
    total += c.length;
  const out = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}
function charStringBytes(value) {
  const bytes = typeof value === "string" ? encoder.encode(value) : value;
  if (bytes.length > 255) {
    throw new ProtocolError2("character-string exceeds 255 octets", { protocol: PROTO });
  }
  const out = new Uint8Array(bytes.length + 1);
  out[0] = bytes.length;
  out.set(bytes, 1);
  return out;
}
function u16(n) {
  const out = new Uint8Array(2);
  new DataView(out.buffer).setUint16(0, n & 65535, false);
  return out;
}
function u32(n) {
  const out = new Uint8Array(4);
  new DataView(out.buffer).setUint32(0, n >>> 0, false);
  return out;
}
function encodeRdata2(type, data) {
  if (data instanceof Uint8Array)
    return data;
  switch (type) {
    case 1 /* A */:
      return parseIpv42(data);
    case 28 /* AAAA */:
      return parseIpv62(data);
    case 2 /* NS */:
    case 5 /* CNAME */:
    case 12 /* PTR */:
      return encodeName2(data);
    case 15 /* MX */: {
      const mx = data;
      return concat([u16(mx.preference), encodeName2(mx.exchange)]);
    }
    case 16 /* TXT */: {
      const arr = Array.isArray(data) ? data : [String(data)];
      return concat(arr.map((s) => charStringBytes(s)));
    }
    case 6 /* SOA */: {
      const s = data;
      return concat([
        encodeName2(s.mname),
        encodeName2(s.rname),
        u32(s.serial),
        u32(s.refresh),
        u32(s.retry),
        u32(s.expire),
        u32(s.minimum)
      ]);
    }
    case 33 /* SRV */: {
      const s = data;
      return concat([u16(s.priority), u16(s.weight), u16(s.port), encodeName2(s.target)]);
    }
    case 257 /* CAA */: {
      const c = data;
      return concat([
        new Uint8Array([c.flags & 255]),
        charStringBytes(c.tag),
        encoder.encode(c.value)
      ]);
    }
    case 35 /* NAPTR */: {
      const n = data;
      return concat([
        u16(n.order),
        u16(n.preference),
        charStringBytes(n.flags),
        charStringBytes(n.service),
        charStringBytes(n.regexp),
        encodeName2(n.replacement)
      ]);
    }
    case 44 /* SSHFP */: {
      const s = data;
      return concat([
        new Uint8Array([s.algorithm & 255, s.fpType & 255]),
        fromHex2(s.fingerprint)
      ]);
    }
    case 43 /* DS */: {
      const d = data;
      return concat([
        u16(d.keyTag),
        new Uint8Array([d.algorithm & 255, d.digestType & 255]),
        fromHex2(d.digest)
      ]);
    }
    case 48 /* DNSKEY */: {
      const k = data;
      return concat([
        u16(k.flags),
        new Uint8Array([k.protocol & 255, k.algorithm & 255]),
        fromBase642(k.publicKey)
      ]);
    }
    case 52 /* TLSA */: {
      const t = data;
      return concat([
        new Uint8Array([t.usage & 255, t.selector & 255, t.matchingType & 255]),
        fromHex2(t.cert)
      ]);
    }
    case 46 /* RRSIG */: {
      const s = data;
      return concat([
        u16(s.typeCovered),
        new Uint8Array([s.algorithm & 255, s.labels & 255]),
        u32(s.originalTtl),
        u32(s.expiration),
        u32(s.inception),
        u16(s.keyTag),
        encodeName2(s.signerName),
        fromBase642(s.signature)
      ]);
    }
    case 64 /* SVCB */:
    case 65 /* HTTPS */: {
      const s = data;
      const chunks = [u16(s.priority), encodeName2(s.target)];
      for (const p of s.params)
        chunks.push(u16(p.key), u16(p.value.length), p.value);
      return concat(chunks);
    }
    default:
      throw new ProtocolError2(`cannot encode structured rdata for type ${type}`, {
        protocol: PROTO
      });
  }
}
function record2(name, type, ttl, data, cls = 1 /* IN */) {
  const rdata = encodeRdata2(type, data);
  return { name, type, class: cls, ttl, rdata, data };
}
function encodeRecord(rr) {
  return concat([
    encodeName2(rr.name),
    u16(rr.type),
    u16(rr.class),
    u32(rr.ttl),
    u16(rr.rdata.length),
    rr.rdata
  ]);
}
function encodeQuestion2(q) {
  return concat([encodeName2(q.name), u16(q.type), u16(q.class)]);
}
function encodeMessage2(msg) {
  const header = new Uint8Array(HEADER_LENGTH2);
  const dv = new DataView(header.buffer);
  dv.setUint16(0, msg.id & 65535, false);
  dv.setUint16(2, packFlags(msg.flags), false);
  dv.setUint16(4, msg.question.length, false);
  dv.setUint16(6, msg.answer.length, false);
  dv.setUint16(8, msg.authority.length, false);
  dv.setUint16(10, msg.additional.length, false);
  const chunks = [header];
  for (const q of msg.question)
    chunks.push(encodeQuestion2(q));
  for (const rr of msg.answer)
    chunks.push(encodeRecord(rr));
  for (const rr of msg.authority)
    chunks.push(encodeRecord(rr));
  for (const rr of msg.additional)
    chunks.push(encodeRecord(rr));
  return concat(chunks);
}
function decodeRecord(r) {
  const name = r.name();
  const type = r.u16();
  const cls = r.u16();
  const ttl = r.u32();
  const rdlength = r.u16();
  const rdataStart = r.off;
  if (rdataStart + rdlength > r.end) {
    throw new ProtocolError2("resource record rdata runs past the message", { protocol: PROTO });
  }
  const rdata = r.msg.slice(rdataStart, rdataStart + rdlength);
  const data = parseRdata(type, r.msg, rdataStart, rdlength);
  r.off = rdataStart + rdlength;
  return { name, type, class: cls, ttl, rdata, data };
}
function decodeMessage2(bytes) {
  if (bytes.length < HEADER_LENGTH2) {
    throw new ProtocolError2("dns message shorter than the 12-byte header", { protocol: PROTO });
  }
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const id = dv.getUint16(0, false);
  const flags = unpackFlags(dv.getUint16(2, false));
  const qdcount = dv.getUint16(4, false);
  const ancount = dv.getUint16(6, false);
  const nscount = dv.getUint16(8, false);
  const arcount = dv.getUint16(10, false);
  const r = new MessageReader(bytes, HEADER_LENGTH2, bytes.length);
  const question = [];
  for (let i = 0;i < qdcount; i++) {
    const name = r.name();
    const type = r.u16();
    const cls = r.u16();
    question.push({ name, type, class: cls });
  }
  const readN = (n) => {
    const out = [];
    for (let i = 0;i < n; i++)
      out.push(decodeRecord(r));
    return out;
  };
  const answer = readN(ancount);
  const authority = readN(nscount);
  const additional = readN(arcount);
  return { id, flags, question, answer, authority, additional };
}
function encodeOptRecord2(opts = {}) {
  const udpPayloadSize = opts.udpPayloadSize ?? DEFAULT_UDP_PAYLOAD_SIZE2;
  const ttl = ((opts.extendedRcode ?? 0) & 255) << 24 | ((opts.version ?? 0) & 255) << 16 | (opts.dnssecOk ? 32768 : 0);
  const options = opts.options ?? [];
  const rdataChunks = [];
  for (const o of options)
    rdataChunks.push(u16(o.code), u16(o.value.length), o.value);
  const rdata = concat(rdataChunks);
  const data = {
    udpPayloadSize,
    dnssecOk: opts.dnssecOk ?? false,
    extendedRcode: opts.extendedRcode ?? 0,
    version: opts.version ?? 0,
    options
  };
  return { name: "", type: 41 /* OPT */, class: udpPayloadSize, ttl: ttl >>> 0, rdata, data };
}
function decodeOpt2(rr) {
  if (rr.type !== 41 /* OPT */) {
    throw new ProtocolError2("record is not an OPT record", { protocol: PROTO });
  }
  const options = Array.isArray(rr.data.options) ? rr.data.options : [];
  return {
    udpPayloadSize: rr.class,
    dnssecOk: (rr.ttl & 32768) !== 0,
    extendedRcode: rr.ttl >>> 24 & 255,
    version: rr.ttl >>> 16 & 255,
    options
  };
}
function reverseName2(ip) {
  if (ip.includes(":")) {
    const bytes = parseIpv62(ip);
    const nibbles = [];
    for (let i = bytes.length - 1;i >= 0; i--) {
      nibbles.push((bytes[i] & 15).toString(16), (bytes[i] >> 4).toString(16));
    }
    return `${nibbles.join(".")}.ip6.arpa`;
  }
  const octets = parseIpv42(ip);
  return `${octets[3]}.${octets[2]}.${octets[1]}.${octets[0]}.in-addr.arpa`;
}
function recordTypeName2(type) {
  return RecordType2[type] ?? String(type);
}
function recordTypeNumber2(type) {
  return typeNumber(type);
}

// src/dns/index.ts
var PROTO2 = "dns";
var DEFAULT_DNS_PORT = 53;
var DEFAULT_DOT_PORT = 853;
var DEFAULT_TIMEOUT_MS = 5000;
var DEFAULT_RESOLVER2 = "1.1.1.1";
var RESOLVERS2 = {
  cloudflare: "1.1.1.1",
  google: "8.8.8.8",
  quad9: "9.9.9.9",
  opendns: "208.67.222.222"
};
function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
function withTimeout(promise, ms) {
  if (ms === undefined)
    return promise;
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new TimeoutError2("dns query timed out", { protocol: PROTO2 })), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
function frame(message2) {
  if (message2.length > 65535) {
    throw new ProtocolError2("dns message exceeds the 65535-byte tcp frame limit", {
      protocol: PROTO2
    });
  }
  const out = new Uint8Array(message2.length + 2);
  out[0] = message2.length >> 8 & 255;
  out[1] = message2.length & 255;
  out.set(message2, 2);
  return out;
}
async function readMessage(reader) {
  try {
    const lenBytes = await reader.readN(2);
    const len = lenBytes[0] << 8 | lenBytes[1];
    if (len === 0)
      return new Uint8Array(0);
    return await reader.readN(len);
  } catch (err) {
    if (err instanceof ConnectionError2)
      return null;
    throw err;
  }
}
function rcodeError(rcode) {
  if (rcode === 0 /* NOERROR */ || rcode === 3 /* NXDOMAIN */)
    return null;
  const name = ResponseCode2[rcode] ?? String(rcode);
  return new ProtocolError2(`dns server returned ${name}`, { protocol: PROTO2 });
}
function extract(type, answers) {
  if (type === 255 /* ANY */)
    return answers;
  const matched = answers.filter((rr) => rr.type === type);
  if (type === 6 /* SOA */)
    return matched[0]?.data;
  switch (type) {
    case 1 /* A */:
    case 28 /* AAAA */:
    case 2 /* NS */:
    case 5 /* CNAME */:
    case 12 /* PTR */:
    case 16 /* TXT */:
    case 15 /* MX */:
    case 33 /* SRV */:
    case 257 /* CAA */:
    case 35 /* NAPTR */:
    case 44 /* SSHFP */:
    case 43 /* DS */:
    case 48 /* DNSKEY */:
    case 52 /* TLSA */:
    case 46 /* RRSIG */:
    case 64 /* SVCB */:
    case 65 /* HTTPS */:
      return matched.map((rr) => rr.data);
    default:
      return matched;
  }
}

class DnsSessionImpl {
  hostname;
  #socket;
  #reader;
  #writer;
  #timeoutMs;
  #pending = new Map;
  #closed = false;
  #pumpError = null;
  constructor(socket, hostname, timeoutMs) {
    this.#socket = socket;
    this.#reader = socket.reader;
    this.#writer = socket.writer;
    this.hostname = hostname;
    this.#timeoutMs = timeoutMs;
  }
  _start() {
    this.#pump();
  }
  async#pump() {
    try {
      for (;; ) {
        const raw = await readMessage(this.#reader);
        if (raw === null)
          break;
        let msg;
        try {
          msg = decodeMessage2(raw);
        } catch (err) {
          if (raw.length >= 2) {
            const id = raw[0] << 8 | raw[1];
            this.#reject(id, err);
          }
          continue;
        }
        this.#resolve(msg.id, msg);
      }
    } catch (err) {
      if (!this.#closed)
        this.#pumpError = err;
    } finally {
      const reason = this.#pumpError ?? new ConnectionError2("dns connection closed", { protocol: PROTO2 });
      for (const waiter of this.#pending.values())
        waiter.reject(reason);
      this.#pending.clear();
    }
  }
  #resolve(id, msg) {
    const waiter = this.#pending.get(id);
    if (waiter) {
      this.#pending.delete(id);
      waiter.resolve(msg);
    }
  }
  #reject(id, err) {
    const waiter = this.#pending.get(id);
    if (waiter) {
      this.#pending.delete(id);
      waiter.reject(err);
    }
  }
  #assertOpen() {
    if (this.#closed)
      throw new ConnectionError2("dns session is closed", { protocol: PROTO2 });
    if (this.#pumpError)
      throw this.#pumpError;
  }
  #nextId() {
    const buf = new Uint16Array(1);
    for (let i = 0;i < 131072; i++) {
      crypto.getRandomValues(buf);
      if (!this.#pending.has(buf[0]))
        return buf[0];
    }
    throw new ProtocolError2("exhausted dns query ids", { protocol: PROTO2 });
  }
  #buildQuery(questions, opts) {
    const flags = {
      qr: false,
      opcode: opts.opcode ?? 0 /* QUERY */,
      aa: false,
      tc: false,
      rd: opts.recursionDesired ?? true,
      ra: false,
      z: false,
      ad: false,
      cd: false,
      rcode: 0 /* NOERROR */
    };
    const question = questions.map((q) => ({
      name: q.name,
      type: recordTypeNumber2(q.type),
      class: q.class ?? 1 /* IN */
    }));
    const additional = opts.dnssec ? [encodeOptRecord2({ dnssecOk: true })] : [];
    return {
      id: opts.id ?? this.#nextId(),
      flags,
      question,
      answer: [],
      authority: [],
      additional
    };
  }
  async#exchange(message2, timeoutMs) {
    this.#assertOpen();
    const d = deferred();
    this.#pending.set(message2.id, d);
    try {
      await this.#writer.write(frame(encodeMessage2(message2)));
      return await withTimeout(d.promise, timeoutMs ?? this.#timeoutMs);
    } finally {
      this.#pending.delete(message2.id);
    }
  }
  async#queryTyped(name, opts) {
    const type = recordTypeNumber2(opts.type ?? "A");
    const message2 = this.#buildQuery([{ name, type }], { dnssec: opts.dnssec });
    const response = await this.#exchange(message2, opts.timeoutMs);
    const err = rcodeError(response.flags.rcode);
    if (err)
      throw err;
    return extract(type, response.answer);
  }
  async#queryRaw(raw) {
    const message2 = this.#buildQuery(raw.questions, {
      id: raw.id,
      recursionDesired: raw.recursionDesired,
      opcode: raw.opcode,
      dnssec: raw.dnssec
    });
    const response = await this.#exchange(message2, undefined);
    return {
      id: response.id,
      flags: response.flags,
      rcode: response.flags.rcode,
      question: response.question,
      answers: response.answer,
      authority: response.authority,
      additional: response.additional
    };
  }
  query(arg1, arg2) {
    if (typeof arg1 === "string") {
      const opts = typeof arg2 === "object" && arg2 !== null ? arg2 : { type: arg2 };
      return this.#queryTyped(arg1, opts);
    }
    return this.#queryRaw(arg1);
  }
  async close() {
    if (this.#closed)
      return;
    this.#closed = true;
    await this.#socket.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
function _connectOverSocket2(socket, opts = {}) {
  const session = new DnsSessionImpl(socket, opts.hostname ?? DEFAULT_RESOLVER2, opts.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  session._start();
  return session;
}
async function connect2(opts = {}) {
  if (opts.transport !== undefined && opts.transport !== "tcp") {
    throw new ProtocolError2(`unsupported dns transport "${opts.transport}" (the Workers runtime supports tcp only)`, { protocol: PROTO2 });
  }
  const tls = opts.tls ?? "off";
  const hostname = opts.hostname ?? DEFAULT_RESOLVER2;
  const port = opts.port ?? (tls === "implicit" ? DEFAULT_DOT_PORT : DEFAULT_DNS_PORT);
  const socket = await connect21({
    hostname,
    port,
    tls: tls === "implicit" ? "on" : "off",
    connectTimeoutMs: opts.timeoutMs
  });
  try {
    return _connectOverSocket2(socket, { ...opts, hostname });
  } catch (err) {
    await socket.close().catch(() => {});
    throw err;
  }
}
function toConnectOptions(opts) {
  return {
    hostname: opts.server,
    port: opts.port,
    transport: opts.transport,
    tls: opts.tls,
    timeoutMs: opts.timeoutMs
  };
}
async function withSession(opts, fn) {
  const session = await connect2(opts);
  try {
    return await fn(session);
  } finally {
    await session.close();
  }
}
function oneShot(name, opts) {
  return withSession(toConnectOptions(opts), (session) => session.query(name, {
    type: opts.type,
    dnssec: opts.dnssec,
    timeoutMs: opts.timeoutMs
  }));
}
function resolve2(name, typeOrOpts) {
  const opts = typeof typeOrOpts === "object" && typeOrOpts !== null ? typeOrOpts : { type: typeOrOpts };
  return oneShot(name, opts);
}
function resolve42(name, opts = {}) {
  return oneShot(name, { ...opts, type: "A" });
}
function resolve62(name, opts = {}) {
  return oneShot(name, { ...opts, type: "AAAA" });
}
function resolveMx2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "MX" });
}
function resolveTxt2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "TXT" });
}
function resolveNs2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "NS" });
}
function resolveCname2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "CNAME" });
}
function resolveSoa2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "SOA" });
}
function resolveSrv2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "SRV" });
}
function resolveCaa2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "CAA" });
}
function resolvePtr2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "PTR" });
}
function resolveNaptr2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "NAPTR" });
}
function resolveTlsa2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "TLSA" });
}
function resolveSshfp2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "SSHFP" });
}
function resolveDs2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "DS" });
}
function resolveDnskey2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "DNSKEY" });
}
function resolveHttps2(name, opts = {}) {
  return oneShot(name, { ...opts, type: "HTTPS" });
}
function reverse2(ip, opts = {}) {
  return oneShot(reverseName2(ip), { ...opts, type: "PTR" });
}
async function lookup2(name, opts = {}) {
  const family = opts.family ?? 0;
  if (family === 6)
    return (await resolve62(name, opts))[0];
  const a = await resolve42(name, opts);
  if (a.length > 0)
    return a[0];
  if (family === 4)
    return;
  return (await resolve62(name, opts))[0];
}
function query2(raw, opts = {}) {
  return withSession(opts, (session) => session.query(raw));
}

export { HEADER_LENGTH2, MAX_MESSAGE_LENGTH2, DEFAULT_UDP_PAYLOAD_SIZE2, MAX_LABEL_LENGTH2, MAX_NAME_LENGTH2, RecordType2, RecordClass2, Opcode2, ResponseCode2, encodeFlags2, decodeFlags2, encodeName2, decodeName2, formatIpv62, parseIpv42, parseIpv62, encodeRdata2, record2, encodeQuestion2, encodeMessage2, decodeMessage2, encodeOptRecord2, decodeOpt2, reverseName2, recordTypeName2, recordTypeNumber2, DEFAULT_RESOLVER2, RESOLVERS2, _connectOverSocket2, connect2, resolve2, resolve42, resolve62, resolveMx2, resolveTxt2, resolveNs2, resolveCname2, resolveSoa2, resolveSrv2, resolveCaa2, resolvePtr2, resolveNaptr2, resolveTlsa2, resolveSshfp2, resolveDs2, resolveDnskey2, resolveHttps2, reverse2, lookup2, query2, exports_dns };

//# debugId=B2F96963D920F79264756E2164756E21
//# sourceMappingURL=chunk-j2383r73.js.map
