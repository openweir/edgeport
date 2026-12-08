import {
  randomHex2
} from "./chunk-9b4ra4tv.js";
import {
  toHex2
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

// src/sip/index.ts
var exports_sip = {};
__export(exports_sip, {
  BRANCH_MAGIC: () => BRANCH_MAGIC2,
  SipHeaders: () => SipHeaders2,
  _msrpSessionFromSocket: () => _msrpSessionFromSocket2,
  _sessionFromSocket: () => _sessionFromSocket3,
  buildMsrpOffer: () => buildMsrpOffer2,
  computeDigestResponse: () => computeDigestResponse2,
  connect: () => connect13,
  connectMsrp: () => connectMsrp2,
  decodeMsrp: () => decodeMsrp2,
  encodeMsrp: () => encodeMsrp2,
  formatUri: () => formatUri2,
  getParam: () => getParam2,
  isRequest: () => isRequest2,
  isResponse: () => isResponse2,
  md5: () => md52,
  newBranch: () => newBranch2,
  newCallId: () => newCallId2,
  newTag: () => newTag2,
  parseChallenge: () => parseChallenge2,
  parseMessage: () => parseMessage3,
  parseParams: () => parseParams2,
  parseSdp: () => parseSdp2,
  parseUri: () => parseUri2,
  readMessage: () => readMessage2,
  sendMessage: () => sendMessage3,
  serializeMessage: () => serializeMessage2,
  writeMessage: () => writeMessage2,
  writePing: () => writePing2,
  writePong: () => writePong2
});

// src/sip/digest.ts
var PROTO = "sip";
var encoder = new TextEncoder;
var S = [
  7,
  12,
  17,
  22,
  7,
  12,
  17,
  22,
  7,
  12,
  17,
  22,
  7,
  12,
  17,
  22,
  5,
  9,
  14,
  20,
  5,
  9,
  14,
  20,
  5,
  9,
  14,
  20,
  5,
  9,
  14,
  20,
  4,
  11,
  16,
  23,
  4,
  11,
  16,
  23,
  4,
  11,
  16,
  23,
  4,
  11,
  16,
  23,
  6,
  10,
  15,
  21,
  6,
  10,
  15,
  21,
  6,
  10,
  15,
  21,
  6,
  10,
  15,
  21
];
var K = [
  3614090360,
  3905402710,
  606105819,
  3250441966,
  4118548399,
  1200080426,
  2821735955,
  4249261313,
  1770035416,
  2336552879,
  4294925233,
  2304563134,
  1804603682,
  4254626195,
  2792965006,
  1236535329,
  4129170786,
  3225465664,
  643717713,
  3921069994,
  3593408605,
  38016083,
  3634488961,
  3889429448,
  568446438,
  3275163606,
  4107603335,
  1163531501,
  2850285829,
  4243563512,
  1735328473,
  2368359562,
  4294588738,
  2272392833,
  1839030562,
  4259657740,
  2763975236,
  1272893353,
  4139469664,
  3200236656,
  681279174,
  3936430074,
  3572445317,
  76029189,
  3654602809,
  3873151461,
  530742520,
  3299628645,
  4096336452,
  1126891415,
  2878612391,
  4237533241,
  1700485571,
  2399980690,
  4293915773,
  2240044497,
  1873313359,
  4264355552,
  2734768916,
  1309151649,
  4149444226,
  3174756917,
  718787259,
  3951481745
];
function rotl(x, c) {
  return (x << c | x >>> 32 - c) >>> 0;
}
function md52(input) {
  const origLenBits = input.length * 8;
  const withOne = input.length + 1;
  const padded = new Uint8Array(Math.floor((withOne + 8 + 63) / 64) * 64);
  padded.set(input, 0);
  padded[input.length] = 128;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padded.length - 8, origLenBits >>> 0, true);
  dv.setUint32(padded.length - 4, Math.floor(origLenBits / 4294967296) >>> 0, true);
  let a0 = 1732584193;
  let b0 = 4023233417;
  let c0 = 2562383102;
  let d0 = 271733878;
  const M = new Uint32Array(16);
  for (let chunk = 0;chunk < padded.length; chunk += 64) {
    for (let i = 0;i < 16; i++)
      M[i] = dv.getUint32(chunk + i * 4, true);
    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;
    for (let i = 0;i < 64; i++) {
      let F;
      let g;
      if (i < 16) {
        F = B & C | ~B & D;
        g = i;
      } else if (i < 32) {
        F = D & B | ~D & C;
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = 7 * i % 16;
      }
      F = F + A + K[i] + M[g] >>> 0;
      A = D;
      D = C;
      C = B;
      B = B + rotl(F, S[i]) >>> 0;
    }
    a0 = a0 + A >>> 0;
    b0 = b0 + B >>> 0;
    c0 = c0 + C >>> 0;
    d0 = d0 + D >>> 0;
  }
  const out = new Uint8Array(16);
  const odv = new DataView(out.buffer);
  odv.setUint32(0, a0, true);
  odv.setUint32(4, b0, true);
  odv.setUint32(8, c0, true);
  odv.setUint32(12, d0, true);
  return out;
}
function md5Hex(data) {
  return toHex2(md52(encoder.encode(data)));
}
async function sha256Hex(data) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(data));
  return toHex2(new Uint8Array(digest));
}
function hashHex(algorithm, data) {
  const alg = algorithm.toLowerCase();
  if (alg.startsWith("md5"))
    return Promise.resolve(md5Hex(data));
  if (alg.startsWith("sha-256"))
    return sha256Hex(data);
  return Promise.reject(new ProtocolError2(`unsupported SIP digest algorithm: ${algorithm}`, { protocol: PROTO }));
}
function splitAuthParams(s) {
  const out = {};
  let i = 0;
  const n = s.length;
  while (i < n) {
    while (i < n && (s[i] === " " || s[i] === ","))
      i++;
    const eq = s.indexOf("=", i);
    if (eq < 0)
      break;
    const key = s.slice(i, eq).trim().toLowerCase();
    let j = eq + 1;
    let value;
    if (s[j] === '"') {
      j++;
      let v = "";
      while (j < n && s[j] !== '"') {
        if (s[j] === "\\" && j + 1 < n)
          j++;
        v += s[j];
        j++;
      }
      value = v;
      j++;
    } else {
      const end = s.indexOf(",", j);
      value = (end < 0 ? s.slice(j) : s.slice(j, end)).trim();
      j = end < 0 ? n : end;
    }
    out[key] = value;
    i = j;
  }
  return out;
}
function parseChallenge2(headerValue) {
  const trimmed = headerValue.trim();
  if (!/^digest\b/i.test(trimmed)) {
    throw new ProtocolError2("not a Digest authentication challenge", { protocol: PROTO });
  }
  const params = splitAuthParams(trimmed.slice(trimmed.indexOf(" ") + 1));
  if (!params.realm || !params.nonce) {
    throw new ProtocolError2("Digest challenge missing realm or nonce", { protocol: PROTO });
  }
  return {
    realm: params.realm,
    nonce: params.nonce,
    qop: params.qop,
    algorithm: params.algorithm,
    opaque: params.opaque
  };
}
function pickQop(qop) {
  if (!qop)
    return;
  return qop.split(",").map((q) => q.trim().toLowerCase()).includes("auth") ? "auth" : undefined;
}
async function computeDigestResponse2(params) {
  const algorithm = params.challenge.algorithm ?? "MD5";
  const alg = algorithm.toLowerCase();
  const sess = alg.endsWith("-sess");
  const qop = pickQop(params.challenge.qop);
  const cnonce = params.cnonce ?? randomHex2(8);
  const nc = params.nc ?? "00000001";
  const nonce = params.challenge.nonce;
  let ha1 = await hashHex(alg, `${params.username}:${params.challenge.realm}:${params.password}`);
  if (sess)
    ha1 = await hashHex(alg, `${ha1}:${nonce}:${cnonce}`);
  const ha2 = await hashHex(alg, `${params.method}:${params.uri}`);
  const response = qop ? await hashHex(alg, `${ha1}:${nonce}:${nc}:${cnonce}:${qop}:${ha2}`) : await hashHex(alg, `${ha1}:${nonce}:${ha2}`);
  const parts = [
    `username="${params.username}"`,
    `realm="${params.challenge.realm}"`,
    `nonce="${nonce}"`,
    `uri="${params.uri}"`,
    `response="${response}"`
  ];
  if (params.challenge.algorithm)
    parts.push(`algorithm=${params.challenge.algorithm}`);
  if (qop)
    parts.push(`qop=${qop}`, `nc=${nc}`, `cnonce="${cnonce}"`);
  if (params.challenge.opaque !== undefined)
    parts.push(`opaque="${params.challenge.opaque}"`);
  return `Digest ${parts.join(", ")}`;
}

// src/sip/message.ts
var PROTO2 = "sip";
var encoder2 = new TextEncoder;
var decoder = new TextDecoder;
var BRANCH_MAGIC2 = "z9hG4bK";
var COMPACT = {
  i: "Call-ID",
  m: "Contact",
  e: "Content-Encoding",
  l: "Content-Length",
  c: "Content-Type",
  f: "From",
  s: "Subject",
  k: "Supported",
  t: "To",
  v: "Via",
  o: "Event",
  r: "Refer-To",
  b: "Referred-By",
  u: "Allow-Events"
};
var CANONICAL = {};
for (const name of [
  "Via",
  "From",
  "To",
  "Call-ID",
  "CSeq",
  "Max-Forwards",
  "Contact",
  "Content-Type",
  "Content-Length",
  "Expires",
  "Route",
  "Record-Route",
  "Path",
  "Supported",
  "Require",
  "Allow",
  "Allow-Events",
  "Event",
  "Subscription-State",
  "Accept",
  "User-Agent",
  "WWW-Authenticate",
  "Authorization",
  "Proxy-Authenticate",
  "Proxy-Authorization",
  "Refer-To",
  "Referred-By",
  "Content-Disposition",
  "Date",
  "Reason"
]) {
  CANONICAL[name.toLowerCase()] = name;
}
function canonicalName(name) {
  const lower = name.trim().toLowerCase();
  const expanded = lower.length === 1 && COMPACT[lower] ? COMPACT[lower] : name.trim();
  return CANONICAL[expanded.toLowerCase()] ?? expanded;
}

class SipHeaders2 {
  #entries = [];
  add(name, value) {
    this.#entries.push({ name: canonicalName(name), value: value.trim() });
    return this;
  }
  set(name, value) {
    this.delete(name);
    return this.add(name, value);
  }
  get(name) {
    const c = canonicalName(name);
    return this.#entries.find((e) => e.name === c)?.value;
  }
  getAll(name) {
    const c = canonicalName(name);
    return this.#entries.filter((e) => e.name === c).map((e) => e.value);
  }
  has(name) {
    const c = canonicalName(name);
    return this.#entries.some((e) => e.name === c);
  }
  delete(name) {
    const c = canonicalName(name);
    for (let i = this.#entries.length - 1;i >= 0; i--) {
      if (this.#entries[i].name === c)
        this.#entries.splice(i, 1);
    }
    return this;
  }
  entries() {
    return this.#entries.map((e) => [e.name, e.value]);
  }
  clone() {
    const h = new SipHeaders2;
    for (const e of this.#entries)
      h.add(e.name, e.value);
    return h;
  }
}
function isRequest2(msg) {
  return msg.kind === "request";
}
function isResponse2(msg) {
  return msg.kind === "response";
}
function parseUri2(input) {
  let s = input.trim();
  const angle = s.match(/<([^>]*)>/);
  if (angle)
    s = angle[1].trim();
  const schemeIdx = s.indexOf(":");
  const scheme = s.slice(0, schemeIdx).toLowerCase();
  if (scheme !== "sip" && scheme !== "sips") {
    throw new ProtocolError2(`unsupported SIP uri scheme: ${JSON.stringify(scheme)}`, {
      protocol: PROTO2
    });
  }
  let rest = s.slice(schemeIdx + 1);
  const semi = rest.indexOf(";");
  const params = {};
  if (semi >= 0) {
    for (const p of rest.slice(semi + 1).split(";")) {
      if (!p)
        continue;
      const eq = p.indexOf("=");
      if (eq >= 0)
        params[p.slice(0, eq).toLowerCase()] = p.slice(eq + 1);
      else
        params[p.toLowerCase()] = "";
    }
    rest = rest.slice(0, semi);
  }
  let user;
  const at = rest.indexOf("@");
  if (at >= 0) {
    user = rest.slice(0, at);
    rest = rest.slice(at + 1);
  }
  let host = rest;
  let port;
  const colon = rest.lastIndexOf(":");
  if (colon >= 0 && !rest.includes("]")) {
    host = rest.slice(0, colon);
    port = Number(rest.slice(colon + 1));
  }
  if (!host)
    throw new ProtocolError2("SIP uri is missing a host", { protocol: PROTO2 });
  return { scheme, user, host, port, params };
}
function formatUri2(uri) {
  let s = `${uri.scheme}:`;
  if (uri.user)
    s += `${uri.user}@`;
  s += uri.host;
  if (uri.port !== undefined)
    s += `:${uri.port}`;
  for (const [name, value] of Object.entries(uri.params)) {
    s += value === "" ? `;${name}` : `;${name}=${value}`;
  }
  return s;
}
function parseParams2(value) {
  const params = {};
  const parts = value.split(";");
  for (let i = 1;i < parts.length; i++) {
    const p = parts[i].trim();
    if (!p)
      continue;
    const eq = p.indexOf("=");
    if (eq >= 0)
      params[p.slice(0, eq).trim().toLowerCase()] = p.slice(eq + 1).trim();
    else
      params[p.toLowerCase()] = "";
  }
  return params;
}
function getParam2(value, name) {
  return parseParams2(value)[name.toLowerCase()];
}
function headerEnd(bytes) {
  for (let i = 0;i + 1 < bytes.length; i++) {
    if (bytes[i] === 13 && bytes[i + 1] === 10 && bytes[i + 2] === 13 && bytes[i + 3] === 10) {
      return i + 4;
    }
    if (bytes[i] === 10 && bytes[i + 1] === 10)
      return i + 2;
  }
  return -1;
}
function parseMessage3(bytes) {
  const end = headerEnd(bytes);
  const headerBytes = end < 0 ? bytes : bytes.subarray(0, end);
  const body = end < 0 ? new Uint8Array(0) : bytes.subarray(end);
  const text = decoder.decode(headerBytes);
  const unfolded = text.replace(/\r\n[ \t]+/g, " ").replace(/\n[ \t]+/g, " ");
  const lines = unfolded.split(/\r\n|\n/).filter((l, i) => !(i > 0 && l === ""));
  const startLine = lines.shift();
  if (!startLine)
    throw new ProtocolError2("empty SIP message", { protocol: PROTO2 });
  const headers = new SipHeaders2;
  for (const line of lines) {
    if (line === "")
      continue;
    const colon = line.indexOf(":");
    if (colon < 0)
      throw new ProtocolError2(`malformed SIP header line: ${JSON.stringify(line)}`, {
        protocol: PROTO2
      });
    headers.add(line.slice(0, colon), line.slice(colon + 1));
  }
  if (startLine.startsWith("SIP/2.0")) {
    const m = startLine.match(/^SIP\/2\.0\s+(\d{3})\s*(.*)$/);
    if (!m)
      throw new ProtocolError2(`malformed SIP status line: ${JSON.stringify(startLine)}`, {
        protocol: PROTO2
      });
    return { kind: "response", status: Number(m[1]), reason: m[2] ?? "", headers, body };
  }
  const m = startLine.match(/^(\S+)\s+(\S+)\s+SIP\/2\.0$/);
  if (!m)
    throw new ProtocolError2(`malformed SIP request line: ${JSON.stringify(startLine)}`, {
      protocol: PROTO2
    });
  return { kind: "request", method: m[1], uri: m[2], headers, body };
}
function serializeMessage2(msg) {
  const startLine = msg.kind === "request" ? `${msg.method} ${msg.uri} SIP/2.0` : `SIP/2.0 ${msg.status} ${msg.reason}`;
  const headers = msg.headers.clone();
  headers.set("Content-Length", String(msg.body.length));
  let head = startLine + `\r
`;
  for (const [name, value] of headers.entries())
    head += `${name}: ${value}\r
`;
  head += `\r
`;
  const headBytes = encoder2.encode(head);
  const out = new Uint8Array(headBytes.length + msg.body.length);
  out.set(headBytes, 0);
  out.set(msg.body, headBytes.length);
  return out;
}
function newBranch2() {
  return BRANCH_MAGIC2 + randomHex2(8);
}
function newTag2() {
  return randomHex2(6);
}
function newCallId2(host) {
  const id = randomHex2(12);
  return host ? `${id}@${host}` : id;
}

// src/sip/msrp.ts
var PROTO3 = "msrp";
var encoder3 = new TextEncoder;
var decoder2 = new TextDecoder;
var DEFAULT_MSRP_PORT = 2855;
var DEFAULT_CHUNK = 2048;
var END_DASHES = "-------";
function header(frame, name) {
  const lower = name.toLowerCase();
  for (const [k, v] of Object.entries(frame.headers))
    if (k.toLowerCase() === lower)
      return v;
  return;
}
function encodeMsrp2(frame) {
  const firstLine = frame.kind === "request" ? `MSRP ${frame.transactionId} ${frame.method}` : `MSRP ${frame.transactionId} ${frame.code} ${frame.reason}`;
  let head = firstLine + `\r
`;
  for (const [name, value] of Object.entries(frame.headers))
    head += `${name}: ${value}\r
`;
  const body = frame.kind === "request" ? frame.body : new Uint8Array(0);
  const bodyPrefix = body.length > 0 ? `\r
` : "";
  const endLine = `${bodyPrefix ? `\r
` : ""}${END_DASHES}${frame.transactionId}${frame.continuation}\r
`;
  const headBytes = encoder3.encode(head + bodyPrefix);
  const endBytes = encoder3.encode(endLine);
  const out = new Uint8Array(headBytes.length + body.length + endBytes.length);
  out.set(headBytes, 0);
  out.set(body, headBytes.length);
  out.set(endBytes, headBytes.length + body.length);
  return out;
}
function decodeMsrp2(bytes) {
  const text = decoder2.decode(bytes);
  const firstEnd = text.indexOf(`\r
`);
  if (firstEnd < 0)
    throw new ProtocolError2("malformed MSRP frame (no first line)", { protocol: PROTO3 });
  const first = text.slice(0, firstEnd);
  const m = first.match(/^MSRP\s+(\S+)\s+(.+)$/);
  if (!m)
    throw new ProtocolError2(`malformed MSRP first line: ${JSON.stringify(first)}`, {
      protocol: PROTO3
    });
  const transactionId = m[1];
  const rest = m[2];
  const endMarker = `${END_DASHES}${transactionId}`;
  const endIdx = text.lastIndexOf(endMarker);
  if (endIdx < 0)
    throw new ProtocolError2("MSRP frame missing end-line", { protocol: PROTO3 });
  const continuation = text[endIdx + endMarker.length] ?? "$";
  const afterFirst = firstEnd + 2;
  const headerText = text.slice(afterFirst, endIdx);
  const blank = headerText.indexOf(`\r
\r
`);
  const headersRaw = blank >= 0 ? headerText.slice(0, blank) : headerText.replace(/\r\n$/, "");
  const headers = {};
  for (const line of headersRaw.split(`\r
`)) {
    if (!line)
      continue;
    const colon = line.indexOf(":");
    if (colon >= 0)
      headers[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  let body = new Uint8Array(0);
  if (blank >= 0) {
    const bodyStartChar = afterFirst + blank + 4;
    const bodyText = text.slice(bodyStartChar, endIdx).replace(/\r\n$/, "");
    body = encoder3.encode(bodyText);
  }
  const status = rest.match(/^(\d{3})\s*(.*)$/);
  if (status) {
    return {
      kind: "response",
      transactionId,
      code: Number(status[1]),
      reason: status[2] ?? "",
      headers,
      continuation
    };
  }
  return { kind: "request", transactionId, method: rest.trim(), headers, body, continuation };
}
async function readMsrpFrame(reader, timeoutMs) {
  let firstLine;
  try {
    firstLine = await reader.readUntil(new Uint8Array([13, 10]), 8192, timeoutMs);
  } catch (err) {
    if (err instanceof ConnectionError2)
      return null;
    throw err;
  }
  const first = decoder2.decode(firstLine).replace(/\r\n$/, "");
  const m = first.match(/^MSRP\s+(\S+)\s+/);
  if (!m)
    throw new ProtocolError2(`malformed MSRP first line: ${JSON.stringify(first)}`, {
      protocol: PROTO3
    });
  const tid = m[1];
  const endMarker = encoder3.encode(`\r
${END_DASHES}${tid}`);
  const rest = await reader.readUntil(endMarker, undefined, timeoutMs);
  const tail = await reader.readUntil(new Uint8Array([13, 10]), 8, timeoutMs);
  const full = new Uint8Array(firstLine.length + rest.length + tail.length);
  full.set(firstLine, 0);
  full.set(rest, firstLine.length);
  full.set(tail, firstLine.length + rest.length);
  return decodeMsrp2(full);
}
function parseMsrpUri(uri) {
  const m = uri.match(/^(msrps?):\/\/([^:/;]+)(?::(\d+))?/i);
  if (!m)
    throw new ProtocolError2(`malformed MSRP uri: ${JSON.stringify(uri)}`, { protocol: PROTO3 });
  return {
    host: m[2],
    port: m[3] ? Number(m[3]) : DEFAULT_MSRP_PORT,
    tls: m[1].toLowerCase() === "msrps"
  };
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

class MsrpQueue {
  #items = [];
  #waiters = [];
  #done = false;
  push(m) {
    if (this.#done)
      return;
    const w = this.#waiters.shift();
    if (w)
      w({ value: m, done: false });
    else
      this.#items.push(m);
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
    const m = this.#items.shift();
    if (m)
      return Promise.resolve({ value: m, done: false });
    if (this.#done)
      return Promise.resolve({ value: undefined, done: true });
    return new Promise((r) => this.#waiters.push(r));
  }
}

class MsrpSessionImpl {
  #socket;
  #reader;
  #writer;
  #localPath;
  #remotePath;
  #chunkSize;
  #timeoutMs;
  #pending = new Map;
  #queue = new MsrpQueue;
  #closed = false;
  #pumpError = null;
  constructor(socket, opts) {
    this.#socket = socket;
    this.#reader = socket.reader;
    this.#writer = socket.writer;
    this.#localPath = opts.localPath;
    this.#remotePath = opts.remotePath;
    this.#chunkSize = opts.chunkSize ?? DEFAULT_CHUNK;
    this.#timeoutMs = opts.timeoutMs;
  }
  start() {
    this.#pump();
  }
  async#pump() {
    try {
      for (;; ) {
        const frame = await readMsrpFrame(this.#reader);
        if (frame === null)
          break;
        if (frame.kind === "response") {
          const w = this.#pending.get(frame.transactionId);
          if (w) {
            this.#pending.delete(frame.transactionId);
            w.resolve(frame);
          }
        } else if (frame.method === "SEND") {
          await this.#ackSend(frame);
          const body = frame.body;
          const ct = header(frame, "Content-Type");
          this.#queue.push({
            body,
            contentType: ct,
            messageId: header(frame, "Message-ID"),
            text: () => decoder2.decode(body)
          });
        }
      }
    } catch (err) {
      if (!this.#closed)
        this.#pumpError = err;
    } finally {
      const reason = this.#pumpError ?? new ConnectionError2("msrp connection closed", { protocol: PROTO3 });
      for (const w of this.#pending.values())
        w.reject(reason);
      this.#pending.clear();
      this.#queue.end();
    }
  }
  async#ackSend(req) {
    if ((header(req, "Success-Report") ?? "no").toLowerCase() === "no" && req.continuation !== "$") {}
    const from = header(req, "From-Path") ?? this.#remotePath;
    const resp = {
      kind: "response",
      transactionId: req.transactionId,
      code: 200,
      reason: "OK",
      headers: { "To-Path": from, "From-Path": this.#localPath },
      continuation: "$"
    };
    await this.#writer.write(encodeMsrp2(resp));
  }
  async send(body, opts) {
    if (this.#closed)
      throw new ConnectionError2("msrp session is closed", { protocol: PROTO3 });
    if (this.#pumpError)
      throw this.#pumpError;
    const bytes = typeof body === "string" ? encoder3.encode(body) : body;
    const messageId = opts?.messageId ?? randomHex2(8);
    const total = bytes.length;
    let offset = 0;
    do {
      const end = Math.min(offset + this.#chunkSize, total);
      const chunk = bytes.subarray(offset, end);
      const last = end >= total;
      const tid = randomHex2(8);
      const req = {
        kind: "request",
        transactionId: tid,
        method: "SEND",
        headers: {
          "To-Path": this.#remotePath,
          "From-Path": this.#localPath,
          "Message-ID": messageId,
          "Byte-Range": `${offset + 1}-${end}/${total}`,
          "Content-Type": opts?.contentType ?? "text/plain"
        },
        body: chunk,
        continuation: last ? "$" : "+"
      };
      const d = deferred();
      this.#pending.set(tid, d);
      await this.#writer.write(encodeMsrp2(req));
      const resp = await this.#withTimeout(d.promise);
      if (resp.code >= 300) {
        throw new ProtocolError2(`msrp SEND rejected: ${resp.code} ${resp.reason}`, {
          protocol: PROTO3
        });
      }
      offset = end;
    } while (offset < total);
  }
  #withTimeout(p) {
    const ms = this.#timeoutMs;
    if (ms === undefined)
      return p;
    let timer;
    const t = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new ConnectionError2("msrp response timed out", { protocol: PROTO3 })), ms);
    });
    return Promise.race([p, t]).finally(() => clearTimeout(timer));
  }
  messages() {
    const queue = this.#queue;
    return {
      [Symbol.asyncIterator]() {
        return { next: () => queue.next() };
      }
    };
  }
  async close() {
    if (this.#closed)
      return;
    this.#closed = true;
    this.#queue.end();
    await this.#socket.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
async function connectMsrp2(opts) {
  const { host, port, tls } = parseMsrpUri(opts.remotePath);
  const socket = await connect21({
    hostname: host,
    port,
    tls: tls ? "on" : "off",
    connectTimeoutMs: opts.timeoutMs
  });
  return _msrpSessionFromSocket2(socket, opts);
}
function _msrpSessionFromSocket2(socket, opts) {
  const session = new MsrpSessionImpl(socket, opts);
  session.start();
  return session;
}

// src/sip/sdp.ts
function parseSdp2(text) {
  const sdp = { media: [] };
  let current;
  for (const raw of text.split(/\r\n|\n/)) {
    if (!raw)
      continue;
    const type = raw[0];
    const value = raw.slice(2);
    if (type === "c" && !current) {
      sdp.connectionAddress = value.split(/\s+/)[2];
    } else if (type === "m") {
      const parts = value.split(/\s+/);
      current = {
        type: parts[0] ?? "",
        port: Number(parts[1] ?? 0),
        protocol: parts[2] ?? "",
        formats: parts.slice(3),
        attributes: {}
      };
      sdp.media.push(current);
    } else if (type === "a" && current) {
      const colon = value.indexOf(":");
      if (colon >= 0)
        current.attributes[value.slice(0, colon)] = value.slice(colon + 1);
      else
        current.attributes[value] = "";
    } else if (type === "c" && current) {
      current.attributes["connection"] = value;
    }
  }
  return sdp;
}
function buildMsrpOffer2(opts) {
  const address = opts.address ?? "client.invalid";
  const port = opts.port ?? 2855;
  const sessId = opts.sessionId ?? "0";
  const accept = opts.acceptTypes ?? "message/cpim text/plain";
  return [
    "v=0",
    `o=- ${sessId} ${sessId} IN IP4 ${address}`,
    "s=-",
    `c=IN IP4 ${address}`,
    "t=0 0",
    `m=message ${port} TCP/MSRP *`,
    `a=accept-types:${accept}`,
    `a=path:${opts.path}`,
    "a=setup:active",
    ""
  ].join(`\r
`);
}

// src/sip/transport.ts
var CRLFCRLF = new Uint8Array([13, 10, 13, 10]);
var MAX_HEADER_BYTES = 65536;
var PING = new Uint8Array([13, 10, 13, 10]);
var PONG = new Uint8Array([13, 10]);
async function readMessage2(reader, timeoutMs) {
  for (;; ) {
    let block;
    try {
      block = await reader.readUntil(CRLFCRLF, MAX_HEADER_BYTES, timeoutMs);
    } catch (err) {
      if (err instanceof ConnectionError2)
        return null;
      throw err;
    }
    let start = 0;
    while (start < block.length && (block[start] === 13 || block[start] === 10))
      start++;
    if (start >= block.length)
      continue;
    const headerBlock = block.subarray(start);
    const msg = parseMessage3(headerBlock);
    const len = Number(msg.headers.get("Content-Length") ?? "0");
    if (Number.isFinite(len) && len > 0) {
      msg.body = await reader.readN(len, timeoutMs);
    }
    return msg;
  }
}
function writeMessage2(writer, msg) {
  return writer.write(serializeMessage2(msg));
}
function writePing2(writer) {
  return writer.write(PING);
}
function writePong2(writer) {
  return writer.write(PONG);
}

// src/sip/index.ts
var PROTO4 = "sip";
var DEFAULT_PORT = 5060;
var DEFAULT_TLS_PORT = 5061;
var DEFAULT_EXPIRES = 3600;
var USER_AGENT = "edgeport/1.0";
var decoder3 = new TextDecoder;
var defaultScheduler = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (handle) => clearTimeout(handle)
};
function deferred2() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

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
}

class SipSessionImpl {
  localUri;
  #socket;
  #reader;
  #writer;
  #opts;
  #domain;
  #transport;
  #contactHost;
  #instanceId;
  #scheduler;
  #timeoutMs;
  #pending = new Map;
  #inbox = new Queue;
  #subscriptions = new Map;
  #authState = null;
  #regCallId;
  #regFromTag;
  #regCseq = 0;
  #regExpires = DEFAULT_EXPIRES;
  #registered = false;
  #refreshHandle = null;
  #pingHandle = null;
  #closed = false;
  #pumpError = null;
  constructor(socket, opts) {
    this.#socket = socket;
    this.#reader = socket.reader;
    this.#writer = socket.writer;
    this.#opts = opts;
    this.#domain = opts.domain ?? opts.hostname;
    this.#transport = opts.tls === "implicit" ? "TLS" : "TCP";
    this.#contactHost = `${randomHex2(4)}.invalid`;
    this.#instanceId = opts.instanceId ?? `urn:uuid:${randomHex2(4)}-${randomHex2(2)}-${randomHex2(2)}-${randomHex2(2)}-${randomHex2(6)}`;
    this.#scheduler = opts.scheduler ?? defaultScheduler;
    this.#timeoutMs = opts.timeoutMs;
    this.localUri = `sip:${opts.username}@${this.#domain}`;
    this.#regCallId = newCallId2(this.#domain);
    this.#regFromTag = newTag2();
  }
  start() {
    this.#pump();
  }
  #viaHost() {
    return this.#contactHost;
  }
  #contactUri(withOutbound) {
    const transport = this.#transport.toLowerCase();
    const uri = withOutbound ? `sip:${this.#opts.username}@${this.#contactHost};transport=${transport};ob` : `sip:${this.#opts.username}@${this.#contactHost};transport=${transport}`;
    let c = `<${uri}>`;
    if (withOutbound)
      c += `;reg-id=1;+sip.instance="${this.#instanceId}"`;
    return c;
  }
  #targetUri(to) {
    if (to.includes(":"))
      return to;
    return `sip:${to}@${this.#domain}`;
  }
  #buildRequest(method, requestUri, p) {
    const headers = new SipHeaders2;
    headers.add("Via", `SIP/2.0/${this.#transport} ${this.#viaHost()};branch=${p.branch};rport`);
    headers.add("Max-Forwards", "70");
    const from = this.#opts.displayName ? `"${this.#opts.displayName}" <${this.localUri}>;tag=${p.fromTag}` : `<${this.localUri}>;tag=${p.fromTag}`;
    headers.add("From", from);
    headers.add("To", p.toTag ? `<${p.toUri}>;tag=${p.toTag}` : `<${p.toUri}>`);
    headers.add("Call-ID", p.callId);
    headers.add("CSeq", `${p.cseq} ${method}`);
    if (p.contact)
      headers.add("Contact", p.contact);
    headers.add("User-Agent", USER_AGENT);
    if (p.extraHeaders)
      for (const [n, v] of Object.entries(p.extraHeaders))
        headers.add(n, v);
    return { kind: "request", method, uri: requestUri, headers, body: p.body ?? new Uint8Array(0) };
  }
  #send(branch, msg) {
    const d = deferred2();
    this.#pending.set(branch, d);
    return writeMessage2(this.#writer, msg).then(() => this.#withTimeout(d.promise)).catch((err) => {
      this.#pending.delete(branch);
      throw err;
    });
  }
  #withTimeout(p) {
    const ms = this.#timeoutMs;
    if (ms === undefined)
      return p;
    let timer;
    const t = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new TimeoutError2("SIP response timed out", { protocol: PROTO4 })), ms);
    });
    return Promise.race([p, t]).finally(() => clearTimeout(timer));
  }
  async#authHeader(method, uri) {
    if (!this.#authState || !this.#opts.password)
      return null;
    this.#authState.nc += 1;
    const nc = this.#authState.nc.toString(16).padStart(8, "0");
    const value = await computeDigestResponse2({
      username: this.#opts.authUsername ?? this.#opts.username,
      password: this.#opts.password,
      method,
      uri,
      challenge: this.#authState.challenge,
      nc
    });
    return { name: this.#authState.headerName, value };
  }
  #cacheChallenge(resp) {
    const www = resp.headers.get("WWW-Authenticate");
    const proxy = resp.headers.get("Proxy-Authenticate");
    try {
      if (resp.status === 401 && www) {
        this.#authState = { headerName: "Authorization", challenge: parseChallenge2(www), nc: 0 };
        return true;
      }
      if (resp.status === 407 && proxy) {
        this.#authState = {
          headerName: "Proxy-Authorization",
          challenge: parseChallenge2(proxy),
          nc: 0
        };
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }
  async#request(method, requestUri, p) {
    this.#assertOpen();
    const attempt = async (cseq) => {
      const branch = newBranch2();
      const msg = this.#buildRequest(method, requestUri, { ...p, cseq, branch });
      const auth = await this.#authHeader(method, requestUri);
      if (auth)
        msg.headers.add(auth.name, auth.value);
      return this.#send(branch, msg);
    };
    let cseq = p.startCseq;
    let response = await attempt(cseq);
    if ((response.status === 401 || response.status === 407) && this.#opts.password) {
      if (this.#cacheChallenge(response)) {
        cseq += 1;
        response = await attempt(cseq);
      }
    }
    return { response, cseq };
  }
  async#pump() {
    try {
      for (;; ) {
        const msg = await readMessage2(this.#reader);
        if (msg === null)
          break;
        if (msg.kind === "response")
          this.#onResponse(msg);
        else
          await this.#onRequest(msg);
      }
    } catch (err) {
      if (!this.#closed)
        this.#pumpError = err;
    } finally {
      const reason = this.#pumpError ?? new ConnectionError2("SIP connection closed", { protocol: PROTO4 });
      for (const w of this.#pending.values())
        w.reject(reason);
      this.#pending.clear();
      this.#inbox.end();
      for (const q of this.#subscriptions.values())
        q.end();
      this.#subscriptions.clear();
    }
  }
  #onResponse(resp) {
    const via = resp.headers.get("Via");
    const branch = via ? getParam2(via, "branch") : undefined;
    if (!branch)
      return;
    if (resp.status < 200)
      return;
    const waiter = this.#pending.get(branch);
    if (waiter) {
      this.#pending.delete(branch);
      waiter.resolve(resp);
    }
  }
  async#onRequest(req) {
    switch (req.method) {
      case "MESSAGE": {
        await this.#respond(req, 200, "OK");
        const body = req.body;
        this.#inbox.push({
          from: req.headers.get("From") ?? "",
          to: req.headers.get("To") ?? "",
          contentType: req.headers.get("Content-Type"),
          body,
          text: () => decoder3.decode(body)
        });
        return;
      }
      case "NOTIFY": {
        await this.#respond(req, 200, "OK");
        const callId = req.headers.get("Call-ID");
        const q = callId ? this.#subscriptions.get(callId) : undefined;
        if (q) {
          const body = req.body;
          q.push({
            state: req.headers.get("Subscription-State") ?? "",
            body,
            text: () => decoder3.decode(body)
          });
          if ((req.headers.get("Subscription-State") ?? "").toLowerCase().startsWith("terminated")) {
            q.end();
            this.#subscriptions.delete(callId);
          }
        }
        return;
      }
      case "OPTIONS":
        await this.#respond(req, 200, "OK", {
          Allow: "INVITE, ACK, BYE, CANCEL, OPTIONS, MESSAGE, NOTIFY"
        });
        return;
      case "BYE":
        await this.#respond(req, 200, "OK");
        return;
      case "INVITE":
        await this.#respond(req, 488, "Not Acceptable Here");
        return;
      default:
        await this.#respond(req, 405, "Method Not Allowed");
        return;
    }
  }
  async#respond(req, status, reason, extraHeaders, body) {
    const headers = new SipHeaders2;
    for (const v of req.headers.getAll("Via"))
      headers.add("Via", v);
    headers.add("From", req.headers.get("From") ?? "");
    let to = req.headers.get("To") ?? "";
    if (!getParam2(to, "tag"))
      to += `;tag=${newTag2()}`;
    headers.add("To", to);
    headers.add("Call-ID", req.headers.get("Call-ID") ?? "");
    headers.add("CSeq", req.headers.get("CSeq") ?? "");
    if (extraHeaders)
      for (const [n, v] of Object.entries(extraHeaders))
        headers.add(n, v);
    const resp = {
      kind: "response",
      status,
      reason,
      headers,
      body: body ?? new Uint8Array(0)
    };
    await writeMessage2(this.#writer, resp).catch(() => {});
  }
  #assertOpen() {
    if (this.#closed)
      throw new ConnectionError2("SIP session is closed", { protocol: PROTO4 });
    if (this.#pumpError)
      throw this.#pumpError;
  }
  async register(opts) {
    const expires = opts?.expiresSeconds ?? this.#opts.expiresSeconds ?? DEFAULT_EXPIRES;
    this.#regCseq += 1;
    const { response, cseq } = await this.#request("REGISTER", `sip:${this.#domain}`, {
      callId: this.#regCallId,
      fromTag: this.#regFromTag,
      toUri: this.localUri,
      startCseq: this.#regCseq,
      contact: this.#contactUri(true),
      extraHeaders: { Expires: String(expires), Supported: "path, outbound" }
    });
    this.#regCseq = cseq;
    if (response.status === 401 || response.status === 407) {
      throw new AuthError2(`SIP registration rejected: ${response.status} ${response.reason}`, {
        protocol: PROTO4
      });
    }
    if (response.status < 200 || response.status >= 300) {
      throw new ProtocolError2(`SIP REGISTER failed: ${response.status} ${response.reason}`, {
        protocol: PROTO4
      });
    }
    const granted = this.#grantedExpires(response) ?? expires;
    this.#regExpires = granted;
    this.#registered = true;
    this.#scheduleRefresh(granted);
    this.#startKeepAlive();
  }
  #stopTimers() {
    if (this.#refreshHandle !== null)
      this.#scheduler.clear(this.#refreshHandle);
    if (this.#pingHandle !== null)
      this.#scheduler.clear(this.#pingHandle);
    this.#refreshHandle = null;
    this.#pingHandle = null;
  }
  async#writeUnregister() {
    this.#regCseq += 1;
    const uri = `sip:${this.#domain}`;
    const msg = this.#buildRequest("REGISTER", uri, {
      callId: this.#regCallId,
      fromTag: this.#regFromTag,
      toUri: this.localUri,
      cseq: this.#regCseq,
      branch: newBranch2(),
      contact: this.#contactUri(true),
      extraHeaders: { Expires: "0" }
    });
    const auth = await this.#authHeader("REGISTER", uri);
    if (auth)
      msg.headers.add(auth.name, auth.value);
    await writeMessage2(this.#writer, msg).catch(() => {});
  }
  #grantedExpires(resp) {
    const contact = resp.headers.get("Contact");
    if (contact) {
      const e = getParam2(contact, "expires");
      if (e && Number.isFinite(Number(e)))
        return Number(e);
    }
    const exp = resp.headers.get("Expires");
    if (exp && Number.isFinite(Number(exp)))
      return Number(exp);
    return;
  }
  #scheduleRefresh(expires) {
    if (this.#refreshHandle !== null)
      this.#scheduler.clear(this.#refreshHandle);
    const ms = Math.max(1, Math.floor(expires * 0.9)) * 1000;
    this.#refreshHandle = this.#scheduler.set(() => {
      if (this.#closed)
        return;
      this.register().catch(() => {});
    }, ms);
  }
  #startKeepAlive() {
    if (this.#pingHandle !== null)
      return;
    this.#pingHandle = this.#scheduler.set(() => {
      if (this.#closed)
        return;
      this.#writer.write(new Uint8Array([13, 10, 13, 10])).catch(() => {});
    }, 25000);
  }
  async unregister() {
    if (!this.#registered)
      return;
    this.#registered = false;
    this.#stopTimers();
    await this.#writeUnregister();
  }
  async message(to, body, opts) {
    const target = this.#targetUri(to);
    const { response } = await this.#request("MESSAGE", target, {
      callId: newCallId2(this.#domain),
      fromTag: newTag2(),
      toUri: target,
      startCseq: 1,
      extraHeaders: { "Content-Type": opts?.contentType ?? "text/plain", ...opts?.headers },
      body: new TextEncoder().encode(body)
    });
    if (response.status === 401 || response.status === 407) {
      throw new AuthError2(`SIP MESSAGE auth rejected: ${response.status}`, { protocol: PROTO4 });
    }
    if (response.status < 200 || response.status >= 300) {
      throw new ProtocolError2(`SIP MESSAGE failed: ${response.status} ${response.reason}`, {
        protocol: PROTO4
      });
    }
    return response;
  }
  async options(target) {
    const uri = target ? this.#targetUri(target) : `sip:${this.#domain}`;
    const { response } = await this.#request("OPTIONS", uri, {
      callId: newCallId2(this.#domain),
      fromTag: newTag2(),
      toUri: uri,
      startCseq: 1,
      extraHeaders: { Accept: "application/sdp" }
    });
    const split = (h) => h ? h.split(",").map((s) => s.trim()).filter(Boolean) : [];
    return {
      status: response.status,
      allow: response.headers.getAll("Allow").flatMap((v) => split(v)),
      accept: response.headers.getAll("Accept").flatMap((v) => split(v))
    };
  }
  async subscribePresence(target, opts) {
    const uri = this.#targetUri(target);
    const callId = newCallId2(this.#domain);
    const fromTag = newTag2();
    const expires = opts?.expiresSeconds ?? 3600;
    const queue = new Queue;
    this.#subscriptions.set(callId, queue);
    const { response } = await this.#request("SUBSCRIBE", uri, {
      callId,
      fromTag,
      toUri: uri,
      startCseq: 1,
      contact: this.#contactUri(false),
      extraHeaders: { Event: "presence", Accept: "application/pidf+xml", Expires: String(expires) }
    });
    if (response.status < 200 || response.status >= 300) {
      this.#subscriptions.delete(callId);
      queue.end();
      throw new ProtocolError2(`SIP SUBSCRIBE failed: ${response.status} ${response.reason}`, {
        protocol: PROTO4
      });
    }
    let cseq = 2;
    const unsubscribe = async () => {
      queue.end();
      this.#subscriptions.delete(callId);
      await this.#request("SUBSCRIBE", uri, {
        callId,
        fromTag,
        toUri: uri,
        startCseq: cseq,
        contact: this.#contactUri(false),
        extraHeaders: { Event: "presence", Expires: "0" }
      }).catch(() => {});
      cseq += 2;
    };
    const sub = {
      [Symbol.asyncIterator]() {
        return { next: () => queue.next() };
      },
      unsubscribe,
      [Symbol.asyncDispose]: () => unsubscribe()
    };
    return sub;
  }
  async invite(target) {
    const uri = this.#targetUri(target);
    const callId = newCallId2(this.#domain);
    const fromTag = newTag2();
    const localPath = `msrp://${this.#contactHost}:2855/${randomHex2(8)};tcp`;
    const offer = buildMsrpOffer2({ address: this.#contactHost, path: localPath, sessionId: "1" });
    const { response, cseq } = await this.#request("INVITE", uri, {
      callId,
      fromTag,
      toUri: uri,
      startCseq: 1,
      contact: this.#contactUri(false),
      extraHeaders: { "Content-Type": "application/sdp" },
      body: new TextEncoder().encode(offer)
    });
    if (response.status < 200 || response.status >= 300) {
      throw new ProtocolError2(`SIP INVITE failed: ${response.status} ${response.reason}`, {
        protocol: PROTO4
      });
    }
    const toTag = getParam2(response.headers.get("To") ?? "", "tag");
    await this.#sendAck(uri, callId, fromTag, toTag, cseq);
    const sdp2 = parseSdp2(decoder3.decode(response.body));
    const remotePath = sdp2.media.find((m) => m.type === "message")?.attributes.path;
    if (!remotePath) {
      await this.#sendBye(uri, callId, fromTag, toTag, cseq + 1);
      throw new ProtocolError2("INVITE answer carried no MSRP path", { protocol: PROTO4 });
    }
    const msrp2 = await connectMsrp2({ remotePath, localPath, timeoutMs: this.#timeoutMs });
    let byeCseq = cseq + 1;
    const bye = async () => {
      await msrp2.close();
      await this.#sendBye(uri, callId, fromTag, toTag, byeCseq).catch(() => {});
      byeCseq += 1;
    };
    const chat = {
      msrp: msrp2,
      send: (b, o) => msrp2.send(b, o),
      messages: () => msrp2.messages(),
      bye,
      [Symbol.asyncDispose]: () => bye()
    };
    return chat;
  }
  async#sendAck(uri, callId, fromTag, toTag, cseq) {
    const branch = newBranch2();
    const msg = this.#buildRequest("ACK", uri, {
      callId,
      fromTag,
      toUri: uri,
      toTag,
      cseq,
      branch
    });
    await writeMessage2(this.#writer, msg).catch(() => {});
  }
  async#sendBye(uri, callId, fromTag, toTag, cseq) {
    const branch = newBranch2();
    const msg = this.#buildRequest("BYE", uri, {
      callId,
      fromTag,
      toUri: uri,
      toTag,
      cseq,
      branch
    });
    await this.#send(branch, msg).catch(() => {});
  }
  messages() {
    const inbox = this.#inbox;
    return {
      [Symbol.asyncIterator]() {
        return { next: () => inbox.next() };
      }
    };
  }
  async close() {
    if (this.#closed)
      return;
    this.#closed = true;
    this.#stopTimers();
    if (this.#registered) {
      this.#registered = false;
      await this.#writeUnregister().catch(() => {});
    }
    this.#inbox.end();
    for (const q of this.#subscriptions.values())
      q.end();
    this.#subscriptions.clear();
    for (const w of this.#pending.values()) {
      w.reject(new ConnectionError2("SIP session closed", { protocol: PROTO4 }));
    }
    this.#pending.clear();
    await this.#socket.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
function _sessionFromSocket3(socket, opts) {
  const session = new SipSessionImpl(socket, opts);
  session.start();
  return session;
}
async function connect13(opts) {
  const port = opts.port ?? (opts.tls === "implicit" ? DEFAULT_TLS_PORT : DEFAULT_PORT);
  const socket = await connect21({
    hostname: opts.hostname,
    port,
    tls: opts.tls === "implicit" ? "on" : "off",
    connectTimeoutMs: opts.timeoutMs
  });
  try {
    return _sessionFromSocket3(socket, opts);
  } catch (err) {
    await socket.close().catch(() => {});
    throw err;
  }
}
async function sendMessage3(opts) {
  const session = await connect13(opts);
  try {
    return await session.message(opts.to, opts.text, { contentType: opts.contentType });
  } finally {
    await session.close();
  }
}

export { md52, parseChallenge2, computeDigestResponse2, BRANCH_MAGIC2, SipHeaders2, isRequest2, isResponse2, parseUri2, formatUri2, parseParams2, getParam2, parseMessage3, serializeMessage2, newBranch2, newTag2, newCallId2, encodeMsrp2, decodeMsrp2, connectMsrp2, _msrpSessionFromSocket2, parseSdp2, buildMsrpOffer2, readMessage2, writeMessage2, writePing2, writePong2, _sessionFromSocket3, connect13, sendMessage3, exports_sip };

//# debugId=5E7B4C7A890C64A764756E2164756E21
//# sourceMappingURL=chunk-wznx7k5h.js.map
