import {
  connect21
} from "./chunk-29h58yw2.js";
import {
  __export,
  __using,
  __callDispose
} from "./chunk-q4b9w8ze.js";
import {
  ConnectionError2,
  ProtocolError2,
  AuthError2
} from "./chunk-zmfftet9.js";

// src/redis/index.ts
var exports_redis = {};
__export(exports_redis, {
  _connectOverSocket: () => _connectOverSocket5,
  command: () => command2,
  connect: () => connect5,
  encodeCommand: () => encodeCommand2,
  encodeCommands: () => encodeCommands2,
  makeReply: () => makeReply2,
  publish: () => publish2,
  readReply: () => readReply2,
  respToNative: () => respToNative2
});

// src/redis/resp.ts
var PROTO = "redis";
var encoder = new TextEncoder;
var decoder = new TextDecoder;
var MAX_DEPTH = 128;
function encodeCommand2(args) {
  if (args.length === 0)
    throw new ProtocolError2("a command needs at least a name", { protocol: PROTO });
  const parts = args.map((a) => typeof a === "string" ? encoder.encode(a) : typeof a === "number" ? encoder.encode(String(a)) : a);
  const head = encoder.encode(`*${parts.length}\r
`);
  let size = head.length;
  const heads = parts.map((p) => encoder.encode(`$${p.length}\r
`));
  for (let i = 0;i < parts.length; i++)
    size += heads[i].length + parts[i].length + 2;
  const out = new Uint8Array(size);
  let off = 0;
  out.set(head, off);
  off += head.length;
  for (let i = 0;i < parts.length; i++) {
    out.set(heads[i], off);
    off += heads[i].length;
    out.set(parts[i], off);
    off += parts[i].length;
    out[off] = 13;
    out[off + 1] = 10;
    off += 2;
  }
  return out;
}
function encodeCommands2(commands) {
  if (commands.length === 0)
    throw new ProtocolError2("no commands to encode", { protocol: PROTO });
  const frames = commands.map(encodeCommand2);
  const out = new Uint8Array(frames.reduce((n, f) => n + f.length, 0));
  let off = 0;
  for (const f of frames) {
    out.set(f, off);
    off += f.length;
  }
  return out;
}
function readReply2(reader, timeoutMs) {
  return readValue(reader, timeoutMs, 0);
}
async function readValue(reader, timeoutMs, depth) {
  if (depth > MAX_DEPTH) {
    throw new ProtocolError2(`resp reply nested deeper than ${MAX_DEPTH} levels`, {
      protocol: PROTO
    });
  }
  const line = await reader.readLine(timeoutMs);
  if (line.length === 0)
    throw new ProtocolError2("empty resp frame", { protocol: PROTO });
  const body = line.slice(1);
  switch (line[0]) {
    case "+":
      return { kind: "string", value: body };
    case "-":
      return { kind: "error", value: body };
    case ":":
      return { kind: "number", value: parseIntegerBody(body) };
    case "$": {
      const n = parseIntegerBody(body);
      if (n < 0)
        return { kind: "null" };
      return { kind: "bulk", value: await readBulk(reader, n, timeoutMs) };
    }
    case "!": {
      const n = parseIntegerBody(body);
      if (n < 0)
        throw new ProtocolError2("bulk error with negative length", { protocol: PROTO });
      return { kind: "error", value: decoder.decode(await readBulk(reader, n, timeoutMs)) };
    }
    case "=": {
      const n = parseIntegerBody(body);
      if (n < 4) {
        throw new ProtocolError2(`verbatim string too short for its encoding prefix: ${n}`, {
          protocol: PROTO
        });
      }
      const raw = await readBulk(reader, n, timeoutMs);
      if (raw[3] !== 58) {
        throw new ProtocolError2("verbatim string missing the : after its encoding", {
          protocol: PROTO
        });
      }
      return {
        kind: "verbatim",
        format: decoder.decode(raw.subarray(0, 3)),
        value: raw.slice(4)
      };
    }
    case "_":
      if (body.length > 0)
        throw new ProtocolError2(`malformed resp null: ${line}`, { protocol: PROTO });
      return { kind: "null" };
    case "#":
      if (body !== "t" && body !== "f") {
        throw new ProtocolError2(`malformed resp boolean: ${line}`, { protocol: PROTO });
      }
      return { kind: "boolean", value: body === "t" };
    case ",":
      return { kind: "double", value: parseDoubleBody(body) };
    case "(":
      return { kind: "bignum", value: parseBigNumBody(body) };
    case "*": {
      const n = parseIntegerBody(body);
      if (n < 0)
        return { kind: "null" };
      return { kind: "array", value: await readElements(reader, n, timeoutMs, depth) };
    }
    case "~": {
      const n = parseIntegerBody(body);
      if (n < 0)
        throw new ProtocolError2("set with negative length", { protocol: PROTO });
      return { kind: "set", value: await readElements(reader, n, timeoutMs, depth) };
    }
    case ">": {
      const n = parseIntegerBody(body);
      if (n < 0)
        throw new ProtocolError2("push with negative length", { protocol: PROTO });
      return { kind: "push", value: await readElements(reader, n, timeoutMs, depth) };
    }
    case "%": {
      const n = parseIntegerBody(body);
      if (n < 0)
        throw new ProtocolError2("map with negative length", { protocol: PROTO });
      return { kind: "map", value: await readPairs(reader, n, timeoutMs, depth) };
    }
    case "|": {
      const n = parseIntegerBody(body);
      if (n < 0)
        throw new ProtocolError2("attribute with negative length", { protocol: PROTO });
      const attributes = await readPairs(reader, n, timeoutMs, depth);
      const next = await readValue(reader, timeoutMs, depth);
      return { ...next, attributes };
    }
    default:
      throw new ProtocolError2(`unknown resp type byte '${line[0]}'`, { protocol: PROTO });
  }
}
async function readBulk(reader, n, timeoutMs) {
  const data = await reader.readN(n, timeoutMs);
  await reader.readN(2, timeoutMs);
  return data;
}
async function readElements(reader, n, timeoutMs, depth) {
  const out = [];
  for (let i = 0;i < n; i++)
    out.push(await readValue(reader, timeoutMs, depth + 1));
  return out;
}
async function readPairs(reader, n, timeoutMs, depth) {
  const out = [];
  for (let i = 0;i < n; i++) {
    const key = await readValue(reader, timeoutMs, depth + 1);
    out.push([key, await readValue(reader, timeoutMs, depth + 1)]);
  }
  return out;
}
function parseIntegerBody(body) {
  if (!/^[+-]?\d+$/.test(body)) {
    throw new ProtocolError2(`malformed resp integer: ${body}`, { protocol: PROTO });
  }
  return Number(body);
}
function parseDoubleBody(body) {
  const lower = body.toLowerCase();
  if (lower === "inf" || lower === "+inf")
    return Infinity;
  if (lower === "-inf")
    return -Infinity;
  if (lower === "nan" || lower === "-nan")
    return NaN;
  if (!/^[+-]?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(body)) {
    throw new ProtocolError2(`malformed resp double: ${body}`, { protocol: PROTO });
  }
  return Number(body);
}
function parseBigNumBody(body) {
  if (!/^[+-]?\d+$/.test(body)) {
    throw new ProtocolError2(`malformed resp big number: ${body}`, { protocol: PROTO });
  }
  return BigInt(body);
}
function respToNative2(value) {
  switch (value.kind) {
    case "string":
    case "error":
      return value.value;
    case "number":
    case "double":
      return value.value;
    case "boolean":
      return value.value;
    case "bignum":
      return value.value;
    case "bulk":
    case "verbatim":
      return decoder.decode(value.value);
    case "null":
      return null;
    case "array":
    case "set":
    case "push":
      return value.value.map(respToNative2);
    case "map": {
      const out = {};
      for (const [k, v] of value.value)
        out[nativeKey(k)] = respToNative2(v);
      return out;
    }
  }
}
function nativeKey(value) {
  const native = respToNative2(value);
  return typeof native === "object" && native !== null ? JSON.stringify(native) : String(native);
}
function makeReply2(raw) {
  const failed = raw.kind === "error";
  const guard = () => {
    if (failed) {
      throw new ProtocolError2(`redis error reply: ${raw.value}`, {
        protocol: PROTO
      });
    }
  };
  return {
    raw,
    error: failed ? raw.value : undefined,
    isNull: raw.kind === "null",
    get value() {
      return respToNative2(raw);
    },
    text() {
      guard();
      return replyText(raw);
    },
    bytes() {
      guard();
      switch (raw.kind) {
        case "bulk":
        case "verbatim":
          return raw.value;
        case "null":
          return new Uint8Array(0);
        case "string":
        case "number":
        case "double":
        case "bignum":
        case "boolean":
          return encoder.encode(replyText(raw));
        default:
          throw new ProtocolError2(`cannot read a ${raw.kind} reply as bytes`, { protocol: PROTO });
      }
    },
    number() {
      guard();
      if (raw.kind === "number" || raw.kind === "double")
        return raw.value;
      if (raw.kind === "boolean")
        return raw.value ? 1 : 0;
      if (raw.kind === "bignum")
        return Number(raw.value);
      if (raw.kind === "bulk" || raw.kind === "verbatim" || raw.kind === "string") {
        const text = replyText(raw);
        const n = Number(text);
        if (text.trim() === "" || Number.isNaN(n)) {
          throw new ProtocolError2(`reply is not numeric: ${text}`, { protocol: PROTO });
        }
        return n;
      }
      throw new ProtocolError2(`cannot read a ${raw.kind} reply as a number`, { protocol: PROTO });
    },
    boolean() {
      guard();
      switch (raw.kind) {
        case "boolean":
          return raw.value;
        case "number":
        case "double":
          return raw.value !== 0;
        case "null":
          return false;
        case "string":
        case "bulk":
        case "verbatim":
          return replyText(raw) !== "";
        default:
          return true;
      }
    },
    json() {
      guard();
      const text = replyText(raw);
      try {
        return JSON.parse(text);
      } catch (cause) {
        throw new ProtocolError2("redis reply is not valid json", { protocol: PROTO, cause });
      }
    },
    items() {
      guard();
      return aggregate(raw).map(makeReply2);
    },
    strings() {
      guard();
      return aggregate(raw).map((v) => v.kind === "null" ? "" : replyText(v));
    },
    map() {
      guard();
      if (raw.kind === "map") {
        const out = {};
        for (const [k, v] of raw.value)
          out[nativeKey(k)] = v.kind === "null" ? "" : replyText(v);
        return out;
      }
      const flat = aggregate(raw);
      if (flat.length % 2 !== 0) {
        throw new ProtocolError2(`cannot read ${flat.length} elements as field-value pairs`, {
          protocol: PROTO
        });
      }
      const out = {};
      for (let i = 0;i < flat.length; i += 2) {
        out[nativeKey(flat[i])] = flat[i + 1].kind === "null" ? "" : replyText(flat[i + 1]);
      }
      return out;
    }
  };
}
function aggregate(raw) {
  switch (raw.kind) {
    case "array":
    case "set":
    case "push":
      return raw.value;
    case "map":
      return raw.value.flat();
    default:
      throw new ProtocolError2(`cannot read a ${raw.kind} reply as a list`, { protocol: PROTO });
  }
}
function replyText(raw) {
  switch (raw.kind) {
    case "string":
    case "error":
      return raw.value;
    case "bulk":
    case "verbatim":
      return decoder.decode(raw.value);
    case "number":
      return String(raw.value);
    case "double":
      return formatDouble(raw.value);
    case "bignum":
      return raw.value.toString();
    case "boolean":
      return raw.value ? "1" : "0";
    case "null":
      return "";
    default:
      throw new ProtocolError2(`cannot read a ${raw.kind} reply as text`, { protocol: PROTO });
  }
}
function formatDouble(n) {
  if (n === Infinity)
    return "inf";
  if (n === -Infinity)
    return "-inf";
  if (Number.isNaN(n))
    return "nan";
  return String(n);
}
// src/redis/index.ts
var DEFAULT_REDIS_PORT = 6379;
var PROTO2 = "redis";
var decoder2 = new TextDecoder;
var MESSAGE_KINDS = new Set(["message", "pmessage", "smessage"]);
var CONFIRM_KINDS = new Set([
  "subscribe",
  "unsubscribe",
  "psubscribe",
  "punsubscribe",
  "ssubscribe",
  "sunsubscribe"
]);
var SUBSCRIBER_ALLOWED = new Set([
  "SUBSCRIBE",
  "UNSUBSCRIBE",
  "PSUBSCRIBE",
  "PUNSUBSCRIBE",
  "SSUBSCRIBE",
  "SUNSUBSCRIBE",
  "PING",
  "QUIT",
  "RESET"
]);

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
  channels;
  pattern;
  #queue = new MessageQueue;
  #onUnsub;
  constructor(channels, pattern, onUnsub) {
    this.channels = channels;
    this.pattern = pattern;
    this.#onUnsub = onUnsub;
  }
  deliver(msg) {
    this.#queue.push(msg);
  }
  stop() {
    this.#queue.end();
  }
  async unsubscribe() {
    await this.#onUnsub(this);
    this.#queue.end();
  }
  [Symbol.asyncIterator]() {
    return { next: () => this.#queue.next() };
  }
  [Symbol.asyncDispose]() {
    return this.unsubscribe();
  }
}

class RedisSessionImpl {
  protocol;
  serverInfo;
  #socket;
  #reader;
  #writer;
  #pending = [];
  #channelSubs = new Map;
  #patternSubs = new Map;
  #subscribed = 0;
  #confirmsInFlight = 0;
  #closed = false;
  #pumpError = null;
  constructor(socket, protocol, serverInfo) {
    this.#socket = socket;
    this.#reader = socket.reader;
    this.#writer = socket.writer;
    this.protocol = protocol;
    this.serverInfo = serverInfo;
  }
  get subscriptionCount() {
    return this.#subscribed;
  }
  startPump() {
    this.#pump();
  }
  async#pump() {
    try {
      for (;; )
        this.#route(await readReply2(this.#reader));
    } catch (err) {
      if (!this.#closed)
        this.#pumpError = err;
    } finally {
      const reason = this.#pumpError ?? new ConnectionError2("redis connection closed", { protocol: PROTO2 });
      const pending = this.#pending.splice(0, this.#pending.length);
      for (const p of pending)
        p.reject(reason);
      this.#endSubscriptions();
    }
  }
  #route(value) {
    const kind = this.#pubsubKind(value);
    if (kind !== null) {
      const elements = value.value;
      if (MESSAGE_KINDS.has(kind)) {
        this.#deliver(kind, elements);
        return;
      }
      this.#subscribed = replyToNumber(elements[elements.length - 1]);
      if (this.#confirmsInFlight > 0)
        this.#confirmsInFlight--;
      this.#pending.shift()?.resolve(makeReply2(value));
      return;
    }
    if (value.kind === "push")
      return;
    this.#pending.shift()?.resolve(makeReply2(value));
  }
  #pubsubKind(value) {
    if (value.kind !== "push" && value.kind !== "array")
      return null;
    if (value.kind === "array" && this.#subscribed === 0 && this.#confirmsInFlight === 0) {
      return null;
    }
    const first = value.value[0];
    if (value.value.length < 3 || first === undefined)
      return null;
    const kind = first.kind === "bulk" ? decoder2.decode(first.value) : first.kind === "string" ? first.value : null;
    if (kind === null)
      return null;
    return MESSAGE_KINDS.has(kind) || CONFIRM_KINDS.has(kind) ? kind : null;
  }
  #deliver(kind, elements) {
    const patterned = kind === "pmessage";
    const pattern = patterned ? replyToText(elements[1]) : undefined;
    const channel = replyToText(elements[patterned ? 2 : 1]);
    const payload = replyToBytes(elements[patterned ? 3 : 2]);
    const targets = patterned ? this.#patternSubs.get(pattern) : this.#channelSubs.get(channel);
    if (!targets)
      return;
    const msg = {
      channel,
      pattern,
      payload,
      text: () => decoder2.decode(payload),
      json: () => {
        try {
          return JSON.parse(decoder2.decode(payload));
        } catch (cause) {
          throw new ProtocolError2("redis message payload is not valid json", {
            protocol: PROTO2,
            cause
          });
        }
      }
    };
    for (const sub of targets)
      sub.deliver(msg);
  }
  #endSubscriptions() {
    for (const set of [...this.#channelSubs.values(), ...this.#patternSubs.values()]) {
      for (const sub of set)
        sub.stop();
    }
    this.#channelSubs.clear();
    this.#patternSubs.clear();
  }
  #assertOpen() {
    if (this.#closed)
      throw new ConnectionError2("redis connection is closed", { protocol: PROTO2 });
    if (this.#pumpError)
      throw this.#pumpError;
  }
  #assertAllowed(commands) {
    if (this.protocol !== 2 || this.#subscribed === 0)
      return;
    for (const args of commands) {
      const name = String(args[0] ?? "").toUpperCase();
      if (!SUBSCRIBER_ALLOWED.has(name)) {
        throw new ProtocolError2(`${name} is not allowed while a RESP2 connection is subscribed; unsubscribe first or connect with protocol: 3`, { protocol: PROTO2 });
      }
    }
  }
  async#exchange(frame, count) {
    const waiters = [];
    const replies = [];
    for (let i = 0;i < count; i++) {
      replies.push(new Promise((resolve, reject) => {
        const waiter = { resolve, reject };
        waiters.push(waiter);
        this.#pending.push(waiter);
      }));
    }
    const all = Promise.all(replies);
    try {
      await this.#writer.write(frame);
    } catch (cause) {
      const err = new ConnectionError2("failed to write redis command", { protocol: PROTO2, cause });
      for (const waiter of waiters) {
        const at = this.#pending.indexOf(waiter);
        if (at >= 0)
          this.#pending.splice(at, 1);
        waiter.reject(err);
      }
      all.catch(() => {});
      throw err;
    }
    return all;
  }
  async send(...args) {
    this.#assertOpen();
    this.#assertAllowed([args]);
    const [reply] = await this.#exchange(encodeCommand2(args), 1);
    if (reply.error !== undefined)
      throw replyError(reply.error);
    return reply;
  }
  async pipeline(commands) {
    this.#assertOpen();
    this.#assertAllowed(commands);
    if (commands.length === 0)
      return [];
    return await this.#exchange(encodeCommands2(commands), commands.length);
  }
  async multi(commands) {
    this.#assertOpen();
    this.#assertAllowed(commands);
    if (commands.length === 0)
      return [];
    const frame = encodeCommands2([["MULTI"], ...commands, ["EXEC"]]);
    const replies = await this.#exchange(frame, commands.length + 2);
    const exec = replies[replies.length - 1];
    if (exec.error !== undefined)
      throw replyError(exec.error);
    if (exec.isNull) {
      throw new ProtocolError2("redis transaction was discarded", { protocol: PROTO2 });
    }
    return exec.items();
  }
  async get(key) {
    const reply = await this.send("GET", key);
    return reply.isNull ? null : reply.bytes();
  }
  async getText(key) {
    const reply = await this.send("GET", key);
    return reply.isNull ? null : reply.text();
  }
  async set(key, value, opts = {}) {
    const args = ["SET", key, value];
    if (opts.ex !== undefined)
      args.push("EX", opts.ex);
    if (opts.px !== undefined)
      args.push("PX", opts.px);
    if (opts.exat !== undefined)
      args.push("EXAT", opts.exat);
    if (opts.pxat !== undefined)
      args.push("PXAT", opts.pxat);
    if (opts.keepTtl)
      args.push("KEEPTTL");
    if (opts.nx)
      args.push("NX");
    if (opts.xx)
      args.push("XX");
    const reply = await this.send(...args);
    return !reply.isNull;
  }
  async del(...keys) {
    return (await this.send("DEL", ...keys)).number();
  }
  async exists(...keys) {
    return (await this.send("EXISTS", ...keys)).number();
  }
  async mget(keys) {
    const reply = await this.send("MGET", ...keys);
    return reply.items().map((r) => r.isNull ? null : r.text());
  }
  async mset(entries) {
    await this.send("MSET", ...Object.entries(entries).flat());
  }
  async incr(key) {
    return (await this.send("INCR", key)).number();
  }
  async incrBy(key, by) {
    return (await this.send("INCRBY", key, by)).number();
  }
  async decr(key) {
    return (await this.send("DECR", key)).number();
  }
  async expire(key, seconds) {
    return (await this.send("EXPIRE", key, seconds)).boolean();
  }
  async ttl(key) {
    return (await this.send("TTL", key)).number();
  }
  async keys(pattern) {
    return (await this.send("KEYS", pattern)).strings();
  }
  async scan(opts = {}) {
    const args = ["SCAN", opts.cursor ?? "0"];
    if (opts.match !== undefined)
      args.push("MATCH", opts.match);
    if (opts.count !== undefined)
      args.push("COUNT", opts.count);
    if (opts.type !== undefined)
      args.push("TYPE", opts.type);
    const [cursor, keys] = (await this.send(...args)).items();
    return { cursor: cursor.text(), keys: keys.strings() };
  }
  async* scanIterator(opts = {}) {
    let cursor = "0";
    do {
      const page = await this.scan({ ...opts, cursor });
      yield* page.keys;
      cursor = page.cursor;
    } while (cursor !== "0");
  }
  async hget(key, field) {
    const reply = await this.send("HGET", key, field);
    return reply.isNull ? null : reply.bytes();
  }
  async hgetText(key, field) {
    const reply = await this.send("HGET", key, field);
    return reply.isNull ? null : reply.text();
  }
  async hset(key, entries) {
    return (await this.send("HSET", key, ...Object.entries(entries).flat())).number();
  }
  async hdel(key, ...fields) {
    return (await this.send("HDEL", key, ...fields)).number();
  }
  async hgetall(key) {
    return (await this.send("HGETALL", key)).map();
  }
  async lpush(key, ...values) {
    return (await this.send("LPUSH", key, ...values)).number();
  }
  async rpush(key, ...values) {
    return (await this.send("RPUSH", key, ...values)).number();
  }
  async lpop(key) {
    const reply = await this.send("LPOP", key);
    return reply.isNull ? null : reply.text();
  }
  async rpop(key) {
    const reply = await this.send("RPOP", key);
    return reply.isNull ? null : reply.text();
  }
  async lrange(key, start, stop) {
    return (await this.send("LRANGE", key, start, stop)).strings();
  }
  async llen(key) {
    return (await this.send("LLEN", key)).number();
  }
  async sadd(key, ...members) {
    return (await this.send("SADD", key, ...members)).number();
  }
  async srem(key, ...members) {
    return (await this.send("SREM", key, ...members)).number();
  }
  async smembers(key) {
    return (await this.send("SMEMBERS", key)).strings();
  }
  async sismember(key, member) {
    return (await this.send("SISMEMBER", key, member)).boolean();
  }
  async zadd(key, entries) {
    const args = ["ZADD", key];
    for (const [member, score] of Object.entries(entries))
      args.push(score, member);
    return (await this.send(...args)).number();
  }
  async zrem(key, ...members) {
    return (await this.send("ZREM", key, ...members)).number();
  }
  async zrange(key, start, stop, opts = {}) {
    const args = ["ZRANGE", key, start, stop];
    if (opts.rev)
      args.push("REV");
    return (await this.send(...args)).strings();
  }
  async zrangeWithScores(key, start, stop, opts = {}) {
    const args = ["ZRANGE", key, start, stop];
    if (opts.rev)
      args.push("REV");
    args.push("WITHSCORES");
    const items = (await this.send(...args)).items();
    if (items.length > 0 && isAggregateKind(items[0].raw.kind)) {
      return items.map((pair) => {
        const [member, score] = pair.items();
        return { member: member.text(), score: score.number() };
      });
    }
    const out = [];
    for (let i = 0;i + 1 < items.length; i += 2) {
      out.push({ member: items[i].text(), score: items[i + 1].number() });
    }
    return out;
  }
  eval(script, opts = {}) {
    return this.send("EVAL", script, ...evalArgs(opts));
  }
  evalSha(sha, opts = {}) {
    return this.send("EVALSHA", sha, ...evalArgs(opts));
  }
  async publish(channel, message) {
    return (await this.send("PUBLISH", channel, message)).number();
  }
  publishJson(channel, value) {
    return this.publish(channel, JSON.stringify(value));
  }
  subscribe(...channels) {
    return this.#addSubscription(channels, false);
  }
  psubscribe(...patterns) {
    return this.#addSubscription(patterns, true);
  }
  async#addSubscription(names, pattern) {
    this.#assertOpen();
    if (names.length === 0) {
      throw new ProtocolError2("subscribe needs at least one channel", { protocol: PROTO2 });
    }
    const registry = pattern ? this.#patternSubs : this.#channelSubs;
    const sub = new Subscription(names, pattern, (s) => this.#removeSubscription(s));
    for (const name of names) {
      const set = registry.get(name) ?? new Set;
      set.add(sub);
      registry.set(name, set);
    }
    try {
      this.#confirmsInFlight += names.length;
      const frame = encodeCommand2([pattern ? "PSUBSCRIBE" : "SUBSCRIBE", ...names]);
      const replies = await this.#exchange(frame, names.length);
      for (const reply of replies) {
        if (reply.error !== undefined)
          throw replyError(reply.error);
      }
    } catch (err) {
      this.#detach(sub, registry);
      sub.stop();
      throw err;
    }
    return sub;
  }
  async#removeSubscription(sub) {
    const registry = sub.pattern ? this.#patternSubs : this.#channelSubs;
    const orphaned = this.#detach(sub, registry);
    if (orphaned.length === 0 || this.#closed || this.#pumpError)
      return;
    this.#confirmsInFlight += orphaned.length;
    const frame = encodeCommand2([sub.pattern ? "PUNSUBSCRIBE" : "UNSUBSCRIBE", ...orphaned]);
    await this.#exchange(frame, orphaned.length);
  }
  #detach(sub, registry) {
    const orphaned = [];
    for (const name of sub.channels) {
      const set = registry.get(name);
      if (!set)
        continue;
      set.delete(sub);
      if (set.size === 0) {
        registry.delete(name);
        orphaned.push(name);
      }
    }
    return orphaned;
  }
  async ping(message) {
    const reply = message === undefined ? await this.send("PING") : await this.send("PING", message);
    if (reply.raw.kind !== "array")
      return reply.text();
    const echoed = reply.strings()[1];
    return message === undefined ? "PONG" : echoed ?? "";
  }
  async select(db) {
    await this.send("SELECT", db);
  }
  async info(section) {
    const reply = section === undefined ? await this.send("INFO") : await this.send("INFO", section);
    return parseInfo(reply.text());
  }
  async close() {
    if (this.#closed)
      return;
    this.#closed = true;
    this.#endSubscriptions();
    await this.#socket.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
function isAggregateKind(kind) {
  return kind === "array" || kind === "set" || kind === "push";
}
function evalArgs(opts) {
  const keys = opts.keys ?? [];
  return [keys.length, ...keys, ...opts.args ?? []];
}
function parseInfo(text) {
  const out = {};
  for (const line of text.split(`
`)) {
    const trimmed = line.trim();
    if (trimmed === "" || trimmed.startsWith("#"))
      continue;
    const at = trimmed.indexOf(":");
    if (at > 0)
      out[trimmed.slice(0, at)] = trimmed.slice(at + 1);
  }
  return out;
}
function replyToText(value) {
  if (value === undefined)
    return "";
  if (value.kind === "bulk" || value.kind === "verbatim")
    return decoder2.decode(value.value);
  if (value.kind === "string")
    return value.value;
  return String(respToNative2(value));
}
function replyToBytes(value) {
  if (value === undefined)
    return new Uint8Array(0);
  if (value.kind === "bulk" || value.kind === "verbatim")
    return value.value;
  return new TextEncoder().encode(replyToText(value));
}
function replyToNumber(value) {
  if (value === undefined)
    return 0;
  if (value.kind === "number" || value.kind === "double")
    return value.value;
  const n = Number(replyToText(value));
  return Number.isNaN(n) ? 0 : n;
}
function replyError(message) {
  const code = (message.split(" ", 1)[0] ?? "").toUpperCase();
  const authFailure = code === "NOAUTH" || code === "WRONGPASS" || code === "NOPERM" || /invalid password|no password is set|without any password/i.test(message);
  return authFailure ? new AuthError2(`redis auth rejected: ${message}`, { protocol: PROTO2 }) : new ProtocolError2(`redis error reply: ${message}`, { protocol: PROTO2 });
}
async function exchangeBeforePump(socket, args, timeoutMs) {
  await socket.writer.write(encodeCommand2(args));
  return makeReply2(await readReply2(socket.reader, timeoutMs));
}
async function connect5(opts) {
  const socket = await connect21({
    hostname: opts.hostname,
    port: opts.port ?? DEFAULT_REDIS_PORT,
    tls: opts.tls === "implicit" ? "on" : "off",
    connectTimeoutMs: opts.timeoutMs
  });
  try {
    return await _connectOverSocket5(socket, opts);
  } catch (err) {
    await socket.close().catch(() => {});
    throw err;
  }
}
async function _connectOverSocket5(socket, opts) {
  const protocol = opts.protocol ?? 2;
  let serverInfo;
  if (protocol === 3) {
    const args = ["HELLO", "3"];
    if (opts.password !== undefined) {
      args.push("AUTH", opts.username ?? "default", opts.password);
    }
    if (opts.clientName !== undefined)
      args.push("SETNAME", opts.clientName);
    const hello = await exchangeBeforePump(socket, args, opts.timeoutMs);
    if (hello.error !== undefined) {
      const code = (hello.error.split(" ", 1)[0] ?? "").toUpperCase();
      if (code === "NOPROTO" || /unknown command/i.test(hello.error)) {
        throw new ProtocolError2(`server does not support RESP3 (${hello.error}); connect with protocol: 2`, { protocol: PROTO2 });
      }
      throw replyError(hello.error);
    }
    const native = hello.value;
    serverInfo = typeof native === "object" && native !== null && !Array.isArray(native) ? native : undefined;
  } else {
    if (opts.password !== undefined) {
      const args = opts.username !== undefined ? ["AUTH", opts.username, opts.password] : ["AUTH", opts.password];
      const auth = await exchangeBeforePump(socket, args, opts.timeoutMs);
      if (auth.error !== undefined)
        throw replyError(auth.error);
    }
    if (opts.clientName !== undefined) {
      const named = await exchangeBeforePump(socket, ["CLIENT", "SETNAME", opts.clientName], opts.timeoutMs);
      if (named.error !== undefined)
        throw replyError(named.error);
    }
  }
  if (opts.db !== undefined) {
    const selected = await exchangeBeforePump(socket, ["SELECT", opts.db], opts.timeoutMs);
    if (selected.error !== undefined)
      throw replyError(selected.error);
  }
  const session = new RedisSessionImpl(socket, protocol, serverInfo);
  session.startPump();
  return session;
}
async function command2(opts) {
  let __stack = [];
  try {
    const session = __using(__stack, await connect5(opts), 1);
    return await session.send(...opts.args);
  } catch (_catch) {
    var _err = _catch, _hasErr = 1;
  } finally {
    var _promise = __callDispose(__stack, _err, _hasErr);
    _promise && await _promise;
  }
}
async function publish2(opts) {
  let __stack = [];
  try {
    const session = __using(__stack, await connect5(opts), 1);
    return await session.publish(opts.channel, opts.message);
  } catch (_catch) {
    var _err = _catch, _hasErr = 1;
  } finally {
    var _promise = __callDispose(__stack, _err, _hasErr);
    _promise && await _promise;
  }
}

export { encodeCommand2, encodeCommands2, readReply2, respToNative2, makeReply2, connect5, _connectOverSocket5, command2, publish2, exports_redis };

//# debugId=72C2580BDDEE1CFE64756E2164756E21
//# sourceMappingURL=chunk-57geyaa5.js.map
