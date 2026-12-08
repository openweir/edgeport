import {
  randomHex2
} from "./chunk-9b4ra4tv.js";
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

// src/nats/index.ts
var exports_nats = {};
__export(exports_nats, {
  _connectOverSocket: () => _connectOverSocket9,
  connect: () => connect20,
  crc16: () => crc162,
  decodeSeed: () => decodeSeed2,
  fromBase32: () => fromBase322,
  isDeliveredMessage: () => isDeliveredMessage2,
  jetstream: () => jetstream2,
  parseApiResponse: () => parseApiResponse2,
  parseCreds: () => parseCreds2,
  parsePubAck: () => parsePubAck2,
  signNonce: () => signNonce2,
  toBase32: () => toBase322
});

// src/nats/jetstream.ts
var PROTO = "nats";
var encoder = new TextEncoder;
var decoder = new TextDecoder;
var ERR_STREAM_NAME_IN_USE = 10058;
var ERR_CONSUMER_NAME_EXISTS = 10148;
function msToNs(ms) {
  return ms * 1e6;
}
function parseApiResponse2(raw, ignoreCodes = []) {
  let parsed;
  try {
    parsed = JSON.parse(decoder.decode(raw));
  } catch (cause) {
    throw new ProtocolError2("could not parse $JS.API json response", { protocol: PROTO, cause });
  }
  const err = parsed.error;
  if (err && !(err.err_code !== undefined && ignoreCodes.includes(err.err_code))) {
    const detail = err.description ?? `code ${err.err_code ?? err.code ?? "?"}`;
    throw new ProtocolError2(`$JS.API error: ${detail}`, { protocol: PROTO });
  }
  return parsed;
}
function parsePubAck2(raw) {
  const parsed = parseApiResponse2(raw);
  if (typeof parsed.stream !== "string" || typeof parsed.seq !== "number" || parsed.seq < 0) {
    throw new ProtocolError2(`malformed JetStream PubAck: ${decoder.decode(raw)}`, {
      protocol: PROTO
    });
  }
  return { stream: parsed.stream, seq: parsed.seq, duplicate: parsed.duplicate };
}
function isDeliveredMessage2(reply) {
  return typeof reply.reply === "string" && reply.reply.length > 0;
}

class PullConsumerImpl {
  stream;
  durable;
  #nc;
  constructor(nc, stream, durable) {
    this.#nc = nc;
    this.stream = stream;
    this.durable = durable;
  }
  async fetch(batch, opts) {
    const expiresMs = opts?.expiresMs ?? 1000;
    const nextSubject = `$JS.API.CONSUMER.MSG.NEXT.${this.stream}.${this.durable}`;
    const inbox = `_INBOX.${randomHex2()}`;
    const sub = this.#nc.subscribe(inbox);
    const iter = sub[Symbol.asyncIterator]();
    const out = [];
    try {
      await this.#nc.publish(nextSubject, JSON.stringify({ batch, expires: msToNs(expiresMs), no_wait: false }), { reply: inbox });
      const deadline = Date.now() + expiresMs + 1000;
      while (out.length < batch) {
        const remaining = deadline - Date.now();
        if (remaining <= 0)
          break;
        const result = await this.#raceNext(iter, remaining);
        if (result === null || result.done)
          break;
        const msg = result.value;
        if (!isDeliveredMessage2(msg))
          break;
        out.push(this.#wrap(msg.subject, msg.data, msg.reply));
      }
    } finally {
      await sub.unsubscribe().catch(() => {});
    }
    return out;
  }
  #raceNext(iter, timeoutMs) {
    let timer;
    const timeout = new Promise((resolve) => {
      timer = setTimeout(() => resolve(null), timeoutMs);
    });
    return Promise.race([iter.next(), timeout]).finally(() => clearTimeout(timer));
  }
  #wrap(subject, data, replyTo) {
    const nc = this.#nc;
    let acked = false;
    return {
      subject,
      data,
      replyTo,
      async ack() {
        if (acked)
          return;
        acked = true;
        await nc.request(replyTo, "+ACK", { timeoutMs: 5000 });
      }
    };
  }
}

class JetStreamManagerImpl {
  #nc;
  constructor(nc) {
    this.#nc = nc;
  }
  async#api(subject, body, ignoreCodes, timeoutMs) {
    const payload = body === undefined ? "" : JSON.stringify(body);
    const reply = await this.#nc.request(subject, payload, { timeoutMs });
    return parseApiResponse2(reply.data, ignoreCodes);
  }
  async ensureStream(name, opts) {
    const config = {
      name,
      subjects: opts.subjects,
      storage: opts.storage ?? "memory",
      retention: "limits"
    };
    const res = await this.#api(`$JS.API.STREAM.CREATE.${name}`, config, [ERR_STREAM_NAME_IN_USE], 5000);
    if (res.config?.name === undefined) {
      const info = await this.#api(`$JS.API.STREAM.INFO.${name}`, undefined, [], 5000);
      return {
        name: info.config?.name ?? name,
        subjects: info.config?.subjects ?? opts.subjects,
        messages: info.state?.messages
      };
    }
    return {
      name: res.config.name,
      subjects: res.config.subjects ?? opts.subjects,
      messages: res.state?.messages
    };
  }
  async publish(subject, data, opts) {
    const timeoutMs = opts?.timeoutMs ?? 5000;
    const payload = typeof data === "string" ? encoder.encode(data) : data ?? new Uint8Array(0);
    const reply = await this.#nc.request(subject, payload, { timeoutMs });
    return parsePubAck2(reply.data);
  }
  async pullSubscribe(stream, durable, opts) {
    const config = {
      durable_name: durable,
      ack_policy: opts?.ackPolicy ?? "explicit",
      deliver_policy: opts?.deliverPolicy ?? "all",
      ack_wait: msToNs(opts?.ackWaitMs ?? 30000)
    };
    await this.#api(`$JS.API.CONSUMER.DURABLE.CREATE.${stream}.${durable}`, { stream_name: stream, config }, [ERR_CONSUMER_NAME_EXISTS], 5000);
    return new PullConsumerImpl(this.#nc, stream, durable);
  }
}
function jetstream2(nc) {
  return new JetStreamManagerImpl(nc);
}

// src/nats/nkey.ts
var PROTO2 = "nats";
var B32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
var B32_LOOKUP = {};
for (let i = 0;i < B32_ALPHABET.length; i++)
  B32_LOOKUP[B32_ALPHABET[i]] = i;
var PREFIX_BYTE_SEED = 18 << 3;
var PKCS8_ED25519_HEADER = new Uint8Array([
  48,
  46,
  2,
  1,
  0,
  48,
  5,
  6,
  3,
  43,
  101,
  112,
  4,
  34,
  4,
  32
]);
function toBase322(bytes) {
  let out = "";
  let bits = 0;
  let value = 0;
  for (const b of bytes) {
    value = value << 8 | b;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += B32_ALPHABET[value >>> bits & 31];
    }
  }
  if (bits > 0)
    out += B32_ALPHABET[value << 5 - bits & 31];
  return out;
}
function fromBase322(s) {
  const clean = s.replace(/=+$/, "");
  const out = [];
  let bits = 0;
  let value = 0;
  for (const ch of clean) {
    const idx = B32_LOOKUP[ch];
    if (idx === undefined) {
      throw new AuthError2(`invalid base32 character in nkey: ${ch}`, { protocol: PROTO2 });
    }
    value = value << 5 | idx;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      out.push(value >>> bits & 255);
    }
  }
  return new Uint8Array(out);
}
function crc162(data) {
  let crc = 0;
  for (const b of data) {
    crc ^= b << 8;
    for (let i = 0;i < 8; i++) {
      crc = crc & 32768 ? crc << 1 ^ 4129 : crc << 1;
      crc &= 65535;
    }
  }
  return crc & 65535;
}
function decodeChecked(s) {
  const raw = fromBase322(s);
  if (raw.length < 3)
    throw new AuthError2("nkey too short", { protocol: PROTO2 });
  const body = raw.subarray(0, raw.length - 2);
  const got = raw[raw.length - 2] | raw[raw.length - 1] << 8;
  if (crc162(body) !== got)
    throw new AuthError2("nkey checksum mismatch", { protocol: PROTO2 });
  return body;
}
function decodeSeed2(seed) {
  const body = decodeChecked(seed);
  if (body.length !== 34)
    throw new AuthError2("nkey seed has wrong length", { protocol: PROTO2 });
  const b0 = body[0];
  const b1 = body[1];
  if ((b0 & 248) !== PREFIX_BYTE_SEED) {
    throw new AuthError2("nkey is not a seed (bad prefix)", { protocol: PROTO2 });
  }
  const roleByte = (b0 & 7) << 5 | b1 >> 3;
  return { seed: body.subarray(2, 34), roleByte };
}
async function importSeed(seed32) {
  const der = new Uint8Array(PKCS8_ED25519_HEADER.length + 32);
  der.set(PKCS8_ED25519_HEADER, 0);
  der.set(seed32, PKCS8_ED25519_HEADER.length);
  return crypto.subtle.importKey("pkcs8", der, { name: "Ed25519" }, true, ["sign"]);
}
async function rawPublicKey(key) {
  const jwk = await crypto.subtle.exportKey("jwk", key);
  const x = jwk.x;
  const bin = atob(x.replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(bin.length);
  for (let i = 0;i < bin.length; i++)
    out[i] = bin.charCodeAt(i);
  return out;
}
function encodePublic(roleByte, pub32) {
  const body = new Uint8Array(1 + pub32.length);
  body[0] = roleByte & 255;
  body.set(pub32, 1);
  const sum = crc162(body);
  const full = new Uint8Array(body.length + 2);
  full.set(body, 0);
  full[body.length] = sum & 255;
  full[body.length + 1] = sum >> 8 & 255;
  return toBase322(full);
}
function base64url(bytes) {
  let bin = "";
  for (const b of bytes)
    bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function signNonce2(seed, nonce) {
  const { seed: seed32, roleByte } = decodeSeed2(seed);
  const key = await importSeed(seed32);
  const pub32 = await rawPublicKey(key);
  const nkey = encodePublic(roleByte, pub32);
  const sigBytes = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, key, nonce));
  return { nkey, sig: base64url(sigBytes) };
}
function parseCreds2(creds) {
  const jwt = creds.match(/-{3,}BEGIN NATS USER JWT-{3,}\r?\n([\s\S]*?)\r?\n-{3,}END NATS USER JWT-{3,}/);
  const seed = creds.match(/-{3,}BEGIN USER NKEY SEED-{3,}\r?\n([\s\S]*?)\r?\n-{3,}END USER NKEY SEED-{3,}/);
  if (!jwt || !seed)
    throw new AuthError2("invalid NATS credentials file (missing JWT or NKEY SEED block)", {
      protocol: PROTO2
    });
  return { jwt: jwt[1].trim(), seed: seed[1].trim() };
}

// src/nats/index.ts
var DEFAULT_NATS_PORT = 4222;
var DEFAULT_REQUEST_TIMEOUT_MS = 2000;
var PROTO3 = "nats";
var encoder2 = new TextEncoder;
var decoder2 = new TextDecoder;
var CRLF = encoder2.encode(`\r
`);
function makeMessage(conn, subject, sid, reply, data) {
  const msg = {
    subject,
    sid,
    reply,
    data,
    text: () => decodeText(data),
    json: () => decodeJson(data)
  };
  if (reply !== undefined) {
    msg.respond = (value) => conn.publish(reply, encoder2.encode(JSON.stringify(value)));
  }
  return msg;
}
function decodeText(data) {
  return decoder2.decode(data);
}
function decodeJson(data) {
  try {
    return JSON.parse(decoder2.decode(data));
  } catch (cause) {
    throw new ProtocolError2("nats message payload is not valid json", { protocol: PROTO3, cause });
  }
}

class MessageQueue {
  #queue = [];
  #waiters = [];
  #done = false;
  push(msg) {
    if (this.#done)
      return;
    const waiter = this.#waiters.shift();
    if (waiter)
      waiter({ value: msg, done: false });
    else
      this.#queue.push(msg);
  }
  end() {
    if (this.#done)
      return;
    this.#done = true;
    for (const waiter of this.#waiters)
      waiter({ value: undefined, done: true });
    this.#waiters = [];
  }
  next() {
    const msg = this.#queue.shift();
    if (msg)
      return Promise.resolve({ value: msg, done: false });
    if (this.#done)
      return Promise.resolve({ value: undefined, done: true });
    return new Promise((resolve) => this.#waiters.push(resolve));
  }
}

class Subscription {
  subject;
  #queue = new MessageQueue;
  #onUnsub;
  sid;
  constructor(sid, subject, onUnsub) {
    this.sid = sid;
    this.subject = subject;
    this.#onUnsub = onUnsub;
  }
  deliver(msg) {
    this.#queue.push(msg);
  }
  stop() {
    this.#queue.end();
  }
  async unsubscribe() {
    this.#queue.end();
    await this.#onUnsub(this.sid);
  }
  [Symbol.asyncIterator]() {
    return { next: () => this.#queue.next() };
  }
  [Symbol.asyncDispose]() {
    return this.unsubscribe();
  }
}

class NatsConnectionImpl {
  #socket;
  #reader;
  #writer;
  #subs = new Map;
  #sidCounter = 0;
  #closed = false;
  #pongWaiters = [];
  #pumpError = null;
  constructor(socket, _info) {
    this.#socket = socket;
    this.#reader = socket.reader;
    this.#writer = socket.writer;
  }
  rebind(socket) {
    this.#socket = socket;
    this.#reader = socket.reader;
    this.#writer = socket.writer;
  }
  waitPong() {
    if (this.#pumpError)
      return Promise.reject(this.#pumpError);
    return new Promise((resolve, reject) => this.#pongWaiters.push({ resolve, reject }));
  }
  startPump() {
    this.#pump();
  }
  async#pump() {
    try {
      for (;; ) {
        const line = await this.#reader.readLine();
        await this.#dispatch(line);
      }
    } catch (err) {
      if (!this.#closed)
        this.#pumpError = err;
    } finally {
      const pending = this.#pongWaiters;
      this.#pongWaiters = [];
      const reason = this.#pumpError ?? new ConnectionError2("nats connection closed", { protocol: PROTO3 });
      for (const w of pending)
        w.reject(reason);
      this.#endAll();
    }
  }
  async#dispatch(line) {
    const sp = line.indexOf(" ");
    const verb = (sp === -1 ? line : line.slice(0, sp)).toUpperCase();
    const rest = sp === -1 ? "" : line.slice(sp + 1);
    switch (verb) {
      case "MSG":
        await this.#handleMsg(rest);
        return;
      case "PING":
        await this.#writer.write(encoder2.encode(`PONG\r
`));
        return;
      case "PONG": {
        const waiter = this.#pongWaiters.shift();
        if (waiter)
          waiter.resolve();
        return;
      }
      case "+OK":
      case "INFO":
        return;
      case "-ERR": {
        const msg = rest.replace(/^'|'$/g, "");
        const lower = msg.toLowerCase();
        const err = lower.includes("authorization") || lower.includes("authentication") ? new AuthError2(`nats -ERR: ${msg}`, { protocol: PROTO3 }) : new ProtocolError2(`nats -ERR: ${msg}`, { protocol: PROTO3 });
        this.#pumpError = err;
        throw err;
      }
      default:
        throw new ProtocolError2(`unexpected nats verb: ${verb}`, { protocol: PROTO3 });
    }
  }
  async#handleMsg(rest) {
    const parts = rest.split(/\s+/);
    if (parts.length < 3 || parts.length > 4) {
      throw new ProtocolError2(`malformed MSG header: ${rest}`, { protocol: PROTO3 });
    }
    const subject = parts[0];
    const sid = parts[1];
    const reply = parts.length === 4 ? parts[2] : undefined;
    const nBytes = Number(parts[parts.length - 1]);
    if (!Number.isInteger(nBytes) || nBytes < 0) {
      throw new ProtocolError2(`malformed MSG byte count: ${rest}`, { protocol: PROTO3 });
    }
    const data = await this.#reader.readN(nBytes);
    await this.#reader.readN(2);
    const sub = this.#subs.get(sid);
    if (sub)
      sub.deliver(makeMessage(this, subject, sid, reply, data));
  }
  #endAll() {
    for (const sub of this.#subs.values())
      sub.stop();
    this.#subs.clear();
  }
  #assertOpen() {
    if (this.#closed)
      throw new ConnectionError2("nats connection is closed", { protocol: PROTO3 });
    if (this.#pumpError)
      throw this.#pumpError;
  }
  async publish(subject, data, opts) {
    this.#assertOpen();
    const payload = typeof data === "string" ? encoder2.encode(data) : data ?? new Uint8Array(0);
    const head = opts?.reply !== undefined ? `PUB ${subject} ${opts.reply} ${payload.length}\r
` : `PUB ${subject} ${payload.length}\r
`;
    const frame = new Uint8Array(head.length + payload.length + 2);
    frame.set(encoder2.encode(head), 0);
    frame.set(payload, head.length);
    frame.set(CRLF, head.length + payload.length);
    await this.#writer.write(frame);
  }
  publishJson(subject, value, opts) {
    return this.publish(subject, encoder2.encode(JSON.stringify(value)), opts);
  }
  subscribe(subject, opts) {
    this.#assertOpen();
    const sid = String(++this.#sidCounter);
    const sub = new Subscription(sid, subject, (s) => this.#sendUnsub(s));
    this.#subs.set(sid, sub);
    const line = opts?.queue !== undefined ? `SUB ${subject} ${opts.queue} ${sid}\r
` : `SUB ${subject} ${sid}\r
`;
    this.#writer.write(encoder2.encode(line));
    return sub;
  }
  subscribeJson(subject, opts) {
    const sub = this.subscribe(subject, opts);
    return {
      async* [Symbol.asyncIterator]() {
        for await (const msg of sub) {
          yield { subject: msg.subject, reply: msg.reply, value: decodeJson(msg.data) };
        }
      },
      [Symbol.asyncDispose]: () => sub.unsubscribe()
    };
  }
  async#sendUnsub(sid) {
    this.#subs.delete(sid);
    if (this.#closed)
      return;
    await this.#writer.write(encoder2.encode(`UNSUB ${sid}\r
`));
  }
  async request(subject, data, opts) {
    this.#assertOpen();
    const timeoutMs = opts?.timeoutMs ?? DEFAULT_REQUEST_TIMEOUT_MS;
    const inbox = `_INBOX.${randomHex2()}`;
    const sub = this.subscribe(inbox);
    try {
      await this.publish(subject, data, { reply: inbox });
      const iter = sub[Symbol.asyncIterator]();
      let timer;
      const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new TimeoutError2(`nats request to ${subject} timed out`, { protocol: PROTO3 })), timeoutMs);
      });
      try {
        const result = await Promise.race([iter.next(), timeout]);
        if (result.done) {
          throw new ConnectionError2("nats connection closed before reply", { protocol: PROTO3 });
        }
        return result.value;
      } finally {
        clearTimeout(timer);
      }
    } finally {
      await sub.unsubscribe().catch(() => {});
    }
  }
  async requestJson(subject, value, opts) {
    const reply = await this.request(subject, encoder2.encode(JSON.stringify(value)), opts);
    return decodeJson(reply.data);
  }
  jetstream() {
    this.#assertOpen();
    return jetstream2(this);
  }
  async close() {
    if (this.#closed)
      return;
    this.#closed = true;
    this.#endAll();
    await this.#socket.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
async function readInfo(reader, timeoutMs) {
  const line = await reader.readLine(timeoutMs);
  if (!line.toUpperCase().startsWith("INFO ")) {
    throw new ProtocolError2(`expected INFO greeting, got: ${line}`, { protocol: PROTO3 });
  }
  try {
    return JSON.parse(line.slice(5));
  } catch (cause) {
    throw new ProtocolError2("could not parse nats INFO json", { protocol: PROTO3, cause });
  }
}
async function buildConnect(opts, info, tlsRequired) {
  const connect = {
    verbose: false,
    pedantic: false,
    tls_required: tlsRequired,
    name: opts.name ?? "edgeport",
    lang: "edgeport",
    version: "1.0.0",
    protocol: 1,
    headers: false
  };
  const jwtAuth = opts.creds ? parseCreds2(opts.creds) : opts.jwt && opts.nkeySeed ? { jwt: opts.jwt, seed: opts.nkeySeed } : null;
  if (jwtAuth) {
    if (!info.nonce)
      throw new AuthError2("jwt auth requires a server nonce", { protocol: PROTO3 });
    const { sig } = await signNonce2(jwtAuth.seed, encoder2.encode(info.nonce));
    connect.jwt = jwtAuth.jwt;
    connect.sig = sig;
  } else if (opts.token !== undefined) {
    connect.auth_token = opts.token;
  } else if (opts.username !== undefined || opts.password !== undefined) {
    connect.user = opts.username ?? "";
    connect.pass = opts.password ?? "";
  } else if (opts.nkeySeed !== undefined) {
    if (!info.nonce) {
      throw new AuthError2("nkey auth requires a server nonce", { protocol: PROTO3 });
    }
    const { nkey: nkey2, sig } = await signNonce2(opts.nkeySeed, encoder2.encode(info.nonce));
    connect.nkey = nkey2;
    connect.sig = sig;
  }
  return JSON.stringify(connect);
}
async function connect20(opts) {
  const port = opts.port ?? DEFAULT_NATS_PORT;
  const implicit = opts.tls === "implicit";
  const socket = await connect21({
    hostname: opts.hostname,
    port,
    tls: implicit ? "on" : "starttls",
    connectTimeoutMs: opts.timeoutMs
  });
  try {
    return await _connectOverSocket9(socket, opts);
  } catch (err) {
    await socket.close().catch(() => {});
    throw err;
  }
}
async function _connectOverSocket9(socket, opts) {
  const info = await readInfo(socket.reader, opts.timeoutMs);
  const upgrade = opts.tls === "starttls" || opts.tls === undefined && info.tls_required === true;
  if (upgrade && opts.tls !== "implicit") {
    socket = socket.startTls({ expectedServerHostname: opts.hostname });
  }
  const tlsRequired = upgrade || opts.tls === "implicit" || info.tls_required === true;
  const conn = new NatsConnectionImpl(socket, info);
  if (upgrade && opts.tls !== "implicit")
    conn.rebind(socket);
  const connectJson = await buildConnect(opts, info, tlsRequired);
  await socket.writer.write(encoder2.encode(`CONNECT ${connectJson}\r
`));
  await socket.writer.write(encoder2.encode(`PING\r
`));
  conn.startPump();
  await conn.waitPong();
  return conn;
}

export { parseApiResponse2, parsePubAck2, isDeliveredMessage2, jetstream2, toBase322, fromBase322, crc162, decodeSeed2, signNonce2, parseCreds2, connect20, _connectOverSocket9, exports_nats };

//# debugId=932A0E98271544DE64756E2164756E21
//# sourceMappingURL=chunk-0qzk6wv1.js.map
