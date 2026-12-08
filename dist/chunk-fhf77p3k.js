import {
  connect21
} from "./chunk-29h58yw2.js";
import {
  __export
} from "./chunk-q4b9w8ze.js";
import {
  ConnectionError2,
  ProtocolError2,
  AuthError2
} from "./chunk-zmfftet9.js";

// src/stomp/index.ts
var exports_stomp = {};
__export(exports_stomp, {
  _connectOverSocket: () => _connectOverSocket7,
  connect: () => connect7,
  decodeFrame: () => decodeFrame2,
  encodeFrame: () => encodeFrame2,
  escapeHeader: () => escapeHeader2,
  unescapeHeader: () => unescapeHeader2
});
var DEFAULT_STOMP_PORT = 61613;
var DEFAULT_TIMEOUT_MS = 1e4;
var PROTO = "stomp";
var ACCEPT_VERSION = "1.2";
var encoder = new TextEncoder;
var decoder = new TextDecoder;
var NUL = 0;
var NUL_DELIM = new Uint8Array([NUL]);
function decodeJson(data) {
  try {
    return JSON.parse(decoder.decode(data));
  } catch (cause) {
    throw new ProtocolError2("stomp message body is not valid json", { protocol: PROTO, cause });
  }
}
function escapeHeader2(s) {
  let out = "";
  for (const ch of s) {
    if (ch === "\\")
      out += "\\\\";
    else if (ch === "\r")
      out += "\\r";
    else if (ch === `
`)
      out += "\\n";
    else if (ch === ":")
      out += "\\c";
    else
      out += ch;
  }
  return out;
}
function unescapeHeader2(s) {
  let out = "";
  for (let i = 0;i < s.length; i++) {
    const ch = s[i];
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    const next = s[++i];
    if (next === "\\")
      out += "\\";
    else if (next === "r")
      out += "\r";
    else if (next === "n")
      out += `
`;
    else if (next === "c")
      out += ":";
    else
      throw new ProtocolError2(`invalid stomp header escape: \\${next ?? ""}`, { protocol: PROTO });
  }
  return out;
}
function encodeFrame2(command, headers, body = new Uint8Array(0)) {
  const merged = { ...headers };
  if (body.length > 0 && merged["content-length"] === undefined) {
    merged["content-length"] = String(body.length);
  }
  let head = command + `
`;
  for (const [key, value] of Object.entries(merged)) {
    head += `${escapeHeader2(key)}:${escapeHeader2(value)}
`;
  }
  head += `
`;
  const headBytes = encoder.encode(head);
  const frame = new Uint8Array(headBytes.length + body.length + 1);
  frame.set(headBytes, 0);
  frame.set(body, headBytes.length);
  frame[frame.length - 1] = NUL;
  return frame;
}
async function decodeFrame2(reader, timeoutMs) {
  let command = await reader.readLine(timeoutMs);
  while (command === "")
    command = await reader.readLine(timeoutMs);
  const headers = {};
  for (;; ) {
    const line = await reader.readLine(timeoutMs);
    if (line === "")
      break;
    const idx = line.indexOf(":");
    if (idx === -1) {
      throw new ProtocolError2(`malformed stomp header line: ${line}`, { protocol: PROTO });
    }
    const key = unescapeHeader2(line.slice(0, idx));
    const value = unescapeHeader2(line.slice(idx + 1));
    if (headers[key] === undefined)
      headers[key] = value;
  }
  let body;
  const lenHeader = headers["content-length"];
  if (lenHeader !== undefined) {
    const n = Number(lenHeader);
    if (!Number.isInteger(n) || n < 0) {
      throw new ProtocolError2(`invalid stomp content-length: ${lenHeader}`, { protocol: PROTO });
    }
    body = await reader.readN(n, timeoutMs);
    const term = await reader.readN(1, timeoutMs);
    if (term[0] !== NUL) {
      throw new ProtocolError2("stomp frame not terminated by NUL", { protocol: PROTO });
    }
  } else {
    const withNul = await reader.readUntil(NUL_DELIM, undefined, timeoutMs);
    body = withNul.subarray(0, withNul.length - 1);
  }
  return { command, headers, body };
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
  destination;
  id;
  #queue = new MessageQueue;
  #onUnsub;
  constructor(id, destination, onUnsub) {
    this.id = id;
    this.destination = destination;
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
    await this.#onUnsub(this.id);
  }
  [Symbol.asyncIterator]() {
    return { next: () => this.#queue.next() };
  }
  [Symbol.asyncDispose]() {
    return this.unsubscribe();
  }
}

class StompSessionImpl {
  #socket;
  #writer;
  #subs = new Map;
  #subCounter = 0;
  #receiptCounter = 0;
  #txCounter = 0;
  #closed = false;
  #receipts = new Map;
  #pumpError = null;
  constructor(socket) {
    this.#socket = socket;
    this.#writer = socket.writer;
  }
  startPump() {
    this.#pump(this.#socket.reader);
  }
  async#pump(reader) {
    try {
      for (;; ) {
        const frame = await decodeFrame2(reader);
        this.#dispatch(frame);
      }
    } catch (err) {
      if (!this.#closed)
        this.#pumpError = err;
    } finally {
      const reason = this.#pumpError ?? new ConnectionError2("stomp connection closed", { protocol: PROTO });
      for (const w of this.#receipts.values())
        w.reject(reason);
      this.#receipts.clear();
      this.#endAll();
    }
  }
  #dispatch(frame) {
    switch (frame.command) {
      case "MESSAGE":
        this.#handleMessage(frame);
        return;
      case "RECEIPT": {
        const id = frame.headers["receipt-id"];
        const waiter = id !== undefined ? this.#receipts.get(id) : undefined;
        if (id !== undefined && waiter) {
          this.#receipts.delete(id);
          waiter.resolve();
        }
        return;
      }
      case "ERROR": {
        this.#pumpError = errorFrameToError(frame);
        throw this.#pumpError;
      }
      default:
        throw new ProtocolError2(`unexpected stomp frame: ${frame.command}`, { protocol: PROTO });
    }
  }
  #handleMessage(frame) {
    const subId = frame.headers["subscription"];
    const sub = subId !== undefined ? this.#subs.get(subId) : undefined;
    if (!sub)
      return;
    const ackId = frame.headers["ack"];
    const body = frame.body;
    const msg = {
      destination: frame.headers["destination"] ?? sub.destination,
      body,
      headers: frame.headers,
      messageId: frame.headers["message-id"] ?? "",
      text: () => decoder.decode(body),
      json: () => decodeJson(body)
    };
    if (ackId !== undefined) {
      msg.ack = () => this.#sendAck("ACK", ackId);
      msg.nack = () => this.#sendAck("NACK", ackId);
    }
    sub.deliver(msg);
  }
  async#sendAck(command, ackId) {
    this.#assertOpen();
    await this.#writer.write(encodeFrame2(command, { id: ackId }));
  }
  #endAll() {
    for (const sub of this.#subs.values())
      sub.stop();
    this.#subs.clear();
  }
  #assertOpen() {
    if (this.#closed)
      throw new ConnectionError2("stomp session is closed", { protocol: PROTO });
    if (this.#pumpError)
      throw this.#pumpError;
  }
  async send(destination, body, opts) {
    this.#assertOpen();
    const payload = typeof body === "string" ? encoder.encode(body) : body;
    const headers = { destination, ...opts?.headers };
    if (opts?.contentType !== undefined)
      headers["content-type"] = opts.contentType;
    await this.#writer.write(encodeFrame2("SEND", headers, payload));
  }
  sendJson(destination, value, opts) {
    return this.send(destination, JSON.stringify(value), {
      contentType: "application/json",
      headers: opts?.headers
    });
  }
  subscribe(destination, opts) {
    this.#assertOpen();
    const id = String(++this.#subCounter);
    const sub = new Subscription(id, destination, (sid) => this.#sendUnsubscribe(sid));
    this.#subs.set(id, sub);
    const headers = {
      id,
      destination,
      ack: opts?.ack ?? "auto",
      ...opts?.headers
    };
    this.#writer.write(encodeFrame2("SUBSCRIBE", headers));
    return sub;
  }
  async unsubscribe(id) {
    const sub = this.#subs.get(id);
    if (sub)
      sub.stop();
    await this.#sendUnsubscribe(id);
  }
  async begin() {
    this.#assertOpen();
    const id = `tx-${++this.#txCounter}`;
    await this.#writer.write(encodeFrame2("BEGIN", { transaction: id }));
    const session = this;
    return {
      id,
      async send(destination, body, opts) {
        await session.send(destination, body, {
          contentType: opts?.contentType,
          headers: { transaction: id, ...opts?.headers }
        });
      },
      async commit() {
        session.#assertOpen();
        await session.#writer.write(encodeFrame2("COMMIT", { transaction: id }));
      },
      async abort() {
        session.#assertOpen();
        await session.#writer.write(encodeFrame2("ABORT", { transaction: id }));
      }
    };
  }
  async#sendUnsubscribe(id) {
    if (!this.#subs.delete(id))
      return;
    if (this.#closed || this.#pumpError)
      return;
    await this.#writer.write(encodeFrame2("UNSUBSCRIBE", { id }));
  }
  #writeWithReceipt(command, headers) {
    const receipt = `r-${++this.#receiptCounter}`;
    const wait = new Promise((resolve, reject) => {
      this.#receipts.set(receipt, { resolve, reject });
    });
    this.#writer.write(encodeFrame2(command, { ...headers, receipt }));
    return wait;
  }
  async close() {
    if (this.#closed)
      return;
    if (!this.#pumpError) {
      try {
        await this.#writeWithReceipt("DISCONNECT", {});
      } catch {}
    }
    this.#closed = true;
    this.#endAll();
    await this.#socket.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
function errorFrameToError(frame) {
  const message = frame.headers["message"] ?? new TextDecoder().decode(frame.body);
  const lower = `${message} ${new TextDecoder().decode(frame.body)}`.toLowerCase();
  const authy = lower.includes("authenticat") || lower.includes("authoriz") || lower.includes("login") || lower.includes("passcode") || lower.includes("credential") || lower.includes("access is denied") || lower.includes("not allowed to");
  const text = `stomp ERROR: ${message}`;
  return authy ? new AuthError2(text, { protocol: PROTO }) : new ProtocolError2(text, { protocol: PROTO });
}
async function connect7(opts) {
  const port = opts.port ?? DEFAULT_STOMP_PORT;
  const implicit = opts.tls === "implicit";
  const socket = await connect21({
    hostname: opts.hostname,
    port,
    tls: implicit ? "on" : "starttls",
    connectTimeoutMs: opts.timeoutMs
  });
  try {
    let active = socket;
    if (opts.tls === "starttls") {
      active = socket.startTls({ expectedServerHostname: opts.hostname });
    }
    return await _connectOverSocket7(active, opts);
  } catch (err) {
    await socket.close().catch(() => {});
    throw err;
  }
}
async function _connectOverSocket7(socket, opts) {
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const hb = opts.heartBeat ?? [0, 0];
  const headers = {
    "accept-version": ACCEPT_VERSION,
    host: opts.host ?? opts.hostname,
    "heart-beat": `${hb[0]},${hb[1]}`
  };
  if (opts.login !== undefined)
    headers["login"] = opts.login;
  if (opts.passcode !== undefined)
    headers["passcode"] = opts.passcode;
  await socket.writer.write(encodeFrame2("CONNECT", headers));
  const reply = await decodeFrame2(socket.reader, timeoutMs);
  if (reply.command === "ERROR") {
    throw errorFrameToError(reply);
  }
  if (reply.command !== "CONNECTED") {
    throw new ProtocolError2(`expected CONNECTED, got ${reply.command}`, { protocol: PROTO });
  }
  const session = new StompSessionImpl(socket);
  session.startPump();
  return session;
}

export { escapeHeader2, unescapeHeader2, encodeFrame2, decodeFrame2, connect7, _connectOverSocket7, exports_stomp };

//# debugId=37E6D5D31C7DD3F164756E2164756E21
//# sourceMappingURL=chunk-fhf77p3k.js.map
