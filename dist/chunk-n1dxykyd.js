import {
  connect19
} from "./chunk-9yqgsbmr.js";
import {
  randomId2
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
  AuthError2
} from "./chunk-zmfftet9.js";

// src/mqtt/index.ts
var exports_mqtt = {};
__export(exports_mqtt, {
  MAX_REMAINING_LENGTH: () => MAX_REMAINING_LENGTH2,
  PacketType: () => PacketType2,
  _connectOverSocket: () => _connectOverSocket6,
  _connectOverTransport: () => _connectOverTransport2,
  _wsTransport: () => _wsTransport2,
  connect: () => connect6,
  connectWebSocket: () => connectWebSocket2,
  decodePacket: () => decodePacket2,
  decodeRemainingLength: () => decodeRemainingLength2,
  encodeConnect: () => encodeConnect2,
  encodeDisconnect: () => encodeDisconnect2,
  encodePingReq: () => encodePingReq2,
  encodePubAck: () => encodePubAck2,
  encodePubComp: () => encodePubComp2,
  encodePubRec: () => encodePubRec2,
  encodePubRel: () => encodePubRel2,
  encodePublish: () => encodePublish2,
  encodeRemainingLength: () => encodeRemainingLength2,
  encodeSubscribe: () => encodeSubscribe2,
  encodeUnsubscribe: () => encodeUnsubscribe2
});

// src/mqtt/packet.ts
var PROTO = "mqtt";
var encoder = new TextEncoder;
var decoder = new TextDecoder;
var MAX_REMAINING_LENGTH2 = 268435455;
var PacketType2;
((PacketType) => {
  PacketType[PacketType["CONNECT"] = 1] = "CONNECT";
  PacketType[PacketType["CONNACK"] = 2] = "CONNACK";
  PacketType[PacketType["PUBLISH"] = 3] = "PUBLISH";
  PacketType[PacketType["PUBACK"] = 4] = "PUBACK";
  PacketType[PacketType["PUBREC"] = 5] = "PUBREC";
  PacketType[PacketType["PUBREL"] = 6] = "PUBREL";
  PacketType[PacketType["PUBCOMP"] = 7] = "PUBCOMP";
  PacketType[PacketType["SUBSCRIBE"] = 8] = "SUBSCRIBE";
  PacketType[PacketType["SUBACK"] = 9] = "SUBACK";
  PacketType[PacketType["UNSUBSCRIBE"] = 10] = "UNSUBSCRIBE";
  PacketType[PacketType["UNSUBACK"] = 11] = "UNSUBACK";
  PacketType[PacketType["PINGREQ"] = 12] = "PINGREQ";
  PacketType[PacketType["PINGRESP"] = 13] = "PINGRESP";
  PacketType[PacketType["DISCONNECT"] = 14] = "DISCONNECT";
})(PacketType2 ||= {});
function encodeRemainingLength2(value) {
  if (!Number.isInteger(value) || value < 0 || value > MAX_REMAINING_LENGTH2) {
    throw new ProtocolError2(`remaining length out of range: ${value}`, { protocol: PROTO });
  }
  const out = [];
  let x = value;
  do {
    let byte = x % 128;
    x = Math.floor(x / 128);
    if (x > 0)
      byte |= 128;
    out.push(byte);
  } while (x > 0);
  return new Uint8Array(out);
}
function decodeRemainingLength2(bytes, offset = 0) {
  let value = 0;
  let multiplier = 1;
  let i = offset;
  for (let count = 0;count < 4; count++) {
    const byte = bytes[i];
    if (byte === undefined) {
      throw new ProtocolError2("remaining length ran past end of buffer", { protocol: PROTO });
    }
    i++;
    value += (byte & 127) * multiplier;
    if ((byte & 128) === 0) {
      return { value, bytesUsed: i - offset };
    }
    multiplier *= 128;
  }
  throw new ProtocolError2("remaining length exceeded four bytes", { protocol: PROTO });
}
function encodeString(s) {
  const body = encoder.encode(s);
  if (body.length > 65535) {
    throw new ProtocolError2(`mqtt string too long: ${body.length} bytes`, { protocol: PROTO });
  }
  const out = new Uint8Array(2 + body.length);
  out[0] = body.length >> 8 & 255;
  out[1] = body.length & 255;
  out.set(body, 2);
  return out;
}
function encodeBinary(bytes) {
  if (bytes.length > 65535) {
    throw new ProtocolError2(`mqtt binary field too long: ${bytes.length} bytes`, {
      protocol: PROTO
    });
  }
  const out = new Uint8Array(2 + bytes.length);
  out[0] = bytes.length >> 8 & 255;
  out[1] = bytes.length & 255;
  out.set(bytes, 2);
  return out;
}
function readString(bytes, offset) {
  const hi = bytes[offset];
  const lo = bytes[offset + 1];
  if (hi === undefined || lo === undefined) {
    throw new ProtocolError2("string length ran past end of buffer", { protocol: PROTO });
  }
  const len = hi << 8 | lo;
  const start = offset + 2;
  const end = start + len;
  if (end > bytes.length) {
    throw new ProtocolError2("string body ran past end of buffer", { protocol: PROTO });
  }
  return { value: decoder.decode(bytes.subarray(start, end)), next: end };
}
function readUint16(bytes, offset) {
  const hi = bytes[offset];
  const lo = bytes[offset + 1];
  if (hi === undefined || lo === undefined) {
    throw new ProtocolError2("uint16 ran past end of buffer", { protocol: PROTO });
  }
  return { value: hi << 8 | lo, next: offset + 2 };
}
function frame(type, flags, body) {
  const length = encodeRemainingLength2(body.length);
  const out = new Uint8Array(1 + length.length + body.length);
  out[0] = (type & 15) << 4 | flags & 15;
  out.set(length, 1);
  out.set(body, 1 + length.length);
  return out;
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
function encodeConnect2(opts) {
  let flags = 0;
  if (opts.cleanSession)
    flags |= 2;
  if (opts.will) {
    flags |= 4;
    flags |= ((opts.will.qos ?? 0) & 3) << 3;
    if (opts.will.retain)
      flags |= 32;
  }
  if (opts.username !== undefined)
    flags |= 128;
  if (opts.password !== undefined)
    flags |= 64;
  const keepAlive = opts.keepAliveSeconds & 65535;
  const header = new Uint8Array([keepAlive >> 8 & 255, keepAlive & 255]);
  const chunks = [
    encodeString("MQTT"),
    new Uint8Array([4]),
    new Uint8Array([flags]),
    header,
    encodeString(opts.clientId)
  ];
  if (opts.will) {
    chunks.push(encodeString(opts.will.topic));
    const wp = typeof opts.will.payload === "string" ? encoder.encode(opts.will.payload) : opts.will.payload;
    chunks.push(encodeBinary(wp));
  }
  if (opts.username !== undefined)
    chunks.push(encodeString(opts.username));
  if (opts.password !== undefined) {
    const pw = typeof opts.password === "string" ? encoder.encode(opts.password) : opts.password;
    chunks.push(encodeBinary(pw));
  }
  return frame(1 /* CONNECT */, 0, concat(chunks));
}
function encodePublish2(opts) {
  let flags = 0;
  if (opts.dup)
    flags |= 8;
  flags |= (opts.qos & 3) << 1;
  if (opts.retain)
    flags |= 1;
  const chunks = [encodeString(opts.topic)];
  if (opts.qos > 0) {
    if (opts.packetId === undefined) {
      throw new ProtocolError2("qos >= 1 publish requires a packet id", { protocol: PROTO });
    }
    chunks.push(new Uint8Array([opts.packetId >> 8 & 255, opts.packetId & 255]));
  }
  chunks.push(opts.payload);
  return frame(3 /* PUBLISH */, flags, concat(chunks));
}
function encodeIdAck(type, packetId, flags) {
  return frame(type, flags, new Uint8Array([packetId >> 8 & 255, packetId & 255]));
}
function encodePubAck2(packetId) {
  return encodeIdAck(4 /* PUBACK */, packetId, 0);
}
function encodePubRec2(packetId) {
  return encodeIdAck(5 /* PUBREC */, packetId, 0);
}
function encodePubRel2(packetId) {
  return encodeIdAck(6 /* PUBREL */, packetId, 2);
}
function encodePubComp2(packetId) {
  return encodeIdAck(7 /* PUBCOMP */, packetId, 0);
}
function encodeSubscribe2(packetId, subscriptions) {
  if (subscriptions.length === 0) {
    throw new ProtocolError2("subscribe requires at least one topic filter", { protocol: PROTO });
  }
  const chunks = [new Uint8Array([packetId >> 8 & 255, packetId & 255])];
  for (const sub of subscriptions) {
    chunks.push(encodeString(sub.topicFilter));
    chunks.push(new Uint8Array([sub.qos & 3]));
  }
  return frame(8 /* SUBSCRIBE */, 2, concat(chunks));
}
function encodeUnsubscribe2(packetId, topicFilters) {
  if (topicFilters.length === 0) {
    throw new ProtocolError2("unsubscribe requires at least one topic filter", { protocol: PROTO });
  }
  const chunks = [new Uint8Array([packetId >> 8 & 255, packetId & 255])];
  for (const filter of topicFilters)
    chunks.push(encodeString(filter));
  return frame(10 /* UNSUBSCRIBE */, 2, concat(chunks));
}
function encodePingReq2() {
  return frame(12 /* PINGREQ */, 0, new Uint8Array(0));
}
function encodeDisconnect2() {
  return frame(14 /* DISCONNECT */, 0, new Uint8Array(0));
}
function decodePacket2(bytes) {
  const first = bytes[0];
  if (first === undefined) {
    throw new ProtocolError2("cannot decode an empty packet", { protocol: PROTO });
  }
  const type = first >> 4;
  const flags = first & 15;
  const rl = decodeRemainingLength2(bytes, 1);
  const start = 1 + rl.bytesUsed;
  const body = bytes.subarray(start, start + rl.value);
  switch (type) {
    case 1 /* CONNECT */: {
      const name = readString(body, 0);
      const level = body[name.next];
      const flagsByte = body[name.next + 1];
      if (level === undefined || flagsByte === undefined) {
        throw new ProtocolError2("truncated CONNECT", { protocol: PROTO });
      }
      const ka = readUint16(body, name.next + 2);
      const client = readString(body, ka.next);
      let cursor = client.next;
      let username;
      let password;
      if ((flagsByte & 128) !== 0) {
        const u = readString(body, cursor);
        username = u.value;
        cursor = u.next;
      }
      if ((flagsByte & 64) !== 0) {
        const len = readUint16(body, cursor);
        password = body.slice(len.next, len.next + len.value);
      }
      return {
        type,
        protocolName: name.value,
        protocolLevel: level,
        cleanSession: (flagsByte & 2) !== 0,
        keepAliveSeconds: ka.value,
        clientId: client.value,
        username,
        password
      };
    }
    case 2 /* CONNACK */: {
      const ackFlags = body[0];
      const returnCode = body[1];
      if (ackFlags === undefined || returnCode === undefined) {
        throw new ProtocolError2("truncated CONNACK", { protocol: PROTO });
      }
      return { type, sessionPresent: (ackFlags & 1) === 1, returnCode };
    }
    case 3 /* PUBLISH */: {
      const qos = flags >> 1 & 3;
      const retain = (flags & 1) === 1;
      const dup = (flags & 8) === 8;
      const t = readString(body, 0);
      let cursor = t.next;
      let packetId;
      if (qos > 0) {
        const id = readUint16(body, cursor);
        packetId = id.value;
        cursor = id.next;
      }
      const payload = body.slice(cursor);
      return { type, topic: t.value, payload, qos, retain, dup, packetId };
    }
    case 4 /* PUBACK */:
    case 5 /* PUBREC */:
    case 6 /* PUBREL */:
    case 7 /* PUBCOMP */: {
      const id = readUint16(body, 0);
      return { type, packetId: id.value };
    }
    case 8 /* SUBSCRIBE */: {
      const id = readUint16(body, 0);
      const subscriptions = [];
      let cursor = id.next;
      while (cursor < body.length) {
        const filter = readString(body, cursor);
        const qos = body[filter.next] ?? 0;
        subscriptions.push({ topicFilter: filter.value, qos });
        cursor = filter.next + 1;
      }
      return { type, packetId: id.value, subscriptions };
    }
    case 9 /* SUBACK */: {
      const id = readUint16(body, 0);
      const returnCodes = Array.from(body.subarray(id.next));
      return { type, packetId: id.value, returnCodes };
    }
    case 10 /* UNSUBSCRIBE */: {
      const id = readUint16(body, 0);
      const topicFilters = [];
      let cursor = id.next;
      while (cursor < body.length) {
        const filter = readString(body, cursor);
        topicFilters.push(filter.value);
        cursor = filter.next;
      }
      return { type, packetId: id.value, topicFilters };
    }
    case 11 /* UNSUBACK */: {
      const id = readUint16(body, 0);
      return { type, packetId: id.value };
    }
    case 12 /* PINGREQ */:
      return { type };
    case 13 /* PINGRESP */:
      return { type };
    case 14 /* DISCONNECT */:
      return { type };
    default:
      throw new ProtocolError2(`unsupported or unexpected packet type: ${type}`, {
        protocol: PROTO
      });
  }
}

// src/mqtt/index.ts
var DEFAULT_MQTT_PORT = 1883;
var DEFAULT_KEEPALIVE_SECONDS = 60;
var PROTO2 = "mqtt";
var encoder2 = new TextEncoder;
var decoder2 = new TextDecoder;
var defaultScheduler = {
  set: (fn, ms) => setInterval(fn, ms),
  clear: (handle) => clearInterval(handle)
};
function decodeText(data) {
  return decoder2.decode(data);
}
function decodeJson(data) {
  try {
    return JSON.parse(decoder2.decode(data));
  } catch (cause) {
    throw new ProtocolError2("mqtt message payload is not valid json", { protocol: PROTO2, cause });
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
  topicFilter;
  #queue = new MessageQueue;
  #onUnsub;
  constructor(topicFilter, onUnsub) {
    this.topicFilter = topicFilter;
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
    await this.#onUnsub(this.topicFilter);
  }
  [Symbol.asyncIterator]() {
    return { next: () => this.#queue.next() };
  }
  [Symbol.asyncDispose]() {
    return this.unsubscribe();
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

class MqttSessionImpl {
  #transport;
  #keepAliveSeconds;
  #scheduler;
  #subs = new Map;
  #acks = new Map;
  #packetId = 0;
  #closed = false;
  #pumpError = null;
  #keepAliveHandle = null;
  constructor(transport, keepAliveSeconds, scheduler) {
    this.#transport = transport;
    this.#keepAliveSeconds = keepAliveSeconds;
    this.#scheduler = scheduler;
  }
  #nextPacketId() {
    for (let i = 0;i < 65535; i++) {
      this.#packetId = this.#packetId % 65535 + 1;
      if (!this.#acks.has(this.#packetId))
        return this.#packetId;
    }
    throw new ProtocolError2("exhausted mqtt packet identifiers", { protocol: PROTO2 });
  }
  #assertOpen() {
    if (this.#closed)
      throw new ConnectionError2("mqtt session is closed", { protocol: PROTO2 });
    if (this.#pumpError)
      throw this.#pumpError;
  }
  startKeepAlive() {
    if (this.#keepAliveSeconds <= 0)
      return;
    this.#keepAliveHandle = this.#scheduler.set(() => {
      if (this.#closed)
        return;
      this.#transport.writePacket(encodePingReq2()).catch(() => {});
    }, this.#keepAliveSeconds * 1000);
  }
  startPump() {
    this.#pump();
  }
  async#pump() {
    try {
      for (;; ) {
        const pkt = await this.#transport.readPacket();
        if (pkt === null)
          break;
        await this.#dispatch(pkt);
      }
    } catch (err) {
      if (!this.#closed)
        this.#pumpError = err;
    } finally {
      const reason = this.#pumpError ?? new ConnectionError2("mqtt connection closed", { protocol: PROTO2 });
      for (const waiter of this.#acks.values())
        waiter.reject(reason);
      this.#acks.clear();
      this.#endAll();
    }
  }
  async#dispatch(pkt) {
    switch (pkt.type) {
      case 3 /* PUBLISH */:
        await this.#handlePublish(pkt);
        return;
      case 4 /* PUBACK */:
      case 9 /* SUBACK */:
      case 11 /* UNSUBACK */:
      case 7 /* PUBCOMP */:
        this.#resolveAck(pkt.packetId, pkt);
        return;
      case 5 /* PUBREC */: {
        await this.#transport.writePacket(encodePubRel2(pkt.packetId));
        return;
      }
      case 6 /* PUBREL */: {
        await this.#transport.writePacket(encodePubComp2(pkt.packetId));
        return;
      }
      case 13 /* PINGRESP */:
        return;
      case 14 /* DISCONNECT */:
        this.#endAll();
        return;
      default:
        throw new ProtocolError2(`unexpected packet from broker: ${pkt.type}`, { protocol: PROTO2 });
    }
  }
  async#handlePublish(pkt) {
    const payload = pkt.payload;
    const msg = {
      topic: pkt.topic,
      payload,
      qos: pkt.qos,
      text: () => decodeText(payload),
      json: () => decodeJson(payload)
    };
    for (const sub of this.#subs.values()) {
      if (topicMatches(sub.topicFilter, pkt.topic))
        sub.deliver(msg);
    }
    if (pkt.qos === 1 && pkt.packetId !== undefined) {
      await this.#transport.writePacket(encodePubAck2(pkt.packetId));
    } else if (pkt.qos === 2 && pkt.packetId !== undefined) {
      await this.#transport.writePacket(encodePubRec2(pkt.packetId));
    }
  }
  #resolveAck(packetId, pkt) {
    const waiter = this.#acks.get(packetId);
    if (waiter) {
      this.#acks.delete(packetId);
      waiter.resolve(pkt);
    }
  }
  #awaitAck(packetId) {
    const d = deferred();
    this.#acks.set(packetId, d);
    return d.promise;
  }
  #endAll() {
    for (const sub of this.#subs.values())
      sub.stop();
    this.#subs.clear();
  }
  async publish(topic, payload, opts) {
    this.#assertOpen();
    const body = typeof payload === "string" ? encoder2.encode(payload) : payload;
    const qos = opts?.qos ?? 0;
    if (qos === 0) {
      await this.#transport.writePacket(encodePublish2({ topic, payload: body, qos, retain: opts?.retain }));
      return;
    }
    const packetId = this.#nextPacketId();
    const ack = this.#awaitAck(packetId);
    await this.#transport.writePacket(encodePublish2({ topic, payload: body, qos, retain: opts?.retain, packetId }));
    await ack;
  }
  publishJson(topic, value, opts) {
    return this.publish(topic, encoder2.encode(JSON.stringify(value)), opts);
  }
  subscribe(topicFilter, opts) {
    this.#assertOpen();
    const qos = opts?.qos ?? 0;
    const sub = new Subscription(topicFilter, (f) => this.#sendUnsubscribe(f));
    this.#subs.set(topicFilter, sub);
    const packetId = this.#nextPacketId();
    const ack = this.#awaitAck(packetId);
    this.#transport.writePacket(encodeSubscribe2(packetId, [{ topicFilter, qos }])).then(() => ack).then((pkt) => {
      if (pkt.type === 9 /* SUBACK */ && pkt.returnCodes.some((rc) => rc >= 128)) {
        sub.stop();
        this.#subs.delete(topicFilter);
      }
    }).catch(() => {
      sub.stop();
      this.#subs.delete(topicFilter);
    });
    return sub;
  }
  subscribeJson(filter, opts) {
    const sub = this.subscribe(filter, opts);
    return {
      async* [Symbol.asyncIterator]() {
        for await (const msg of sub) {
          yield { topic: msg.topic, value: decodeJson(msg.payload) };
        }
      },
      [Symbol.asyncDispose]: () => sub.unsubscribe()
    };
  }
  async#sendUnsubscribe(topicFilter) {
    this.#subs.delete(topicFilter);
    if (this.#closed)
      return;
    const packetId = this.#nextPacketId();
    const ack = this.#awaitAck(packetId);
    await this.#transport.writePacket(encodeUnsubscribe2(packetId, [topicFilter]));
    await ack;
  }
  async unsubscribe(topicFilter) {
    this.#assertOpen();
    const sub = this.#subs.get(topicFilter);
    if (sub) {
      await sub.unsubscribe();
      return;
    }
    await this.#sendUnsubscribe(topicFilter);
  }
  async close(opts) {
    if (this.#closed)
      return;
    this.#closed = true;
    if (this.#keepAliveHandle !== null)
      this.#scheduler.clear(this.#keepAliveHandle);
    this.#endAll();
    if (opts?.graceful !== false) {
      try {
        await this.#transport.writePacket(encodeDisconnect2());
      } catch {}
    }
    await this.#transport.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
function topicMatches(filter, topic) {
  if (filter === topic)
    return true;
  const f = filter.split("/");
  const t = topic.split("/");
  for (let i = 0;i < f.length; i++) {
    const seg = f[i];
    if (seg === "#")
      return true;
    if (seg === "+") {
      if (t[i] === undefined)
        return false;
      continue;
    }
    if (seg !== t[i])
      return false;
  }
  return f.length === t.length;
}
function coreTransport(socket, timeoutMs) {
  let reader = socket.reader;
  let writer = socket.writer;
  return {
    async readPacket() {
      try {
        const first = await reader.readN(1);
        const lenBytes = [];
        for (let i = 0;i < 4; i++) {
          const b = (await reader.readN(1))[0];
          lenBytes.push(b);
          if ((b & 128) === 0)
            break;
        }
        const rl = decodeRemainingLength2(new Uint8Array(lenBytes), 0);
        const body = rl.value > 0 ? await reader.readN(rl.value, timeoutMs) : new Uint8Array(0);
        const packet2 = new Uint8Array(1 + lenBytes.length + body.length);
        packet2[0] = first[0];
        packet2.set(lenBytes, 1);
        packet2.set(body, 1 + lenBytes.length);
        return decodePacket2(packet2);
      } catch (err) {
        if (err instanceof ConnectionError2)
          return null;
        throw err;
      }
    },
    writePacket(bytes) {
      return writer.write(bytes);
    },
    async close() {
      await socket.close();
    }
  };
}
function wsTransport(ws) {
  const iter = ws[Symbol.asyncIterator]();
  let carry = new Uint8Array(0);
  function append(chunk) {
    const next = new Uint8Array(carry.length + chunk.length);
    next.set(carry, 0);
    next.set(chunk, carry.length);
    carry = next;
  }
  function tryTakePacket() {
    if (carry.length < 2)
      return null;
    let rl;
    try {
      rl = decodeRemainingLength2(carry, 1);
    } catch {
      return null;
    }
    const total = 1 + rl.bytesUsed + rl.value;
    if (carry.length < total)
      return null;
    const packet2 = carry.slice(0, total);
    carry = carry.slice(total);
    return packet2;
  }
  return {
    async readPacket() {
      for (;; ) {
        const ready = tryTakePacket();
        if (ready)
          return decodePacket2(ready);
        const { value, done } = await iter.next();
        if (done)
          return null;
        if (value.type === "binary")
          append(value.data);
      }
    },
    writePacket(bytes) {
      ws.send(bytes);
      return Promise.resolve();
    },
    close() {
      ws.close(1000, "mqtt disconnect");
      return Promise.resolve();
    }
  };
}
async function _connectOverTransport2(transport, opts) {
  const keepAliveSeconds = opts.keepAliveSeconds ?? DEFAULT_KEEPALIVE_SECONDS;
  const connect = encodeConnect2({
    clientId: opts.clientId ?? randomId2("edgeport"),
    keepAliveSeconds,
    cleanSession: opts.cleanSession ?? true,
    username: opts.username,
    password: opts.password,
    will: opts.will
  });
  await transport.writePacket(connect);
  const connack = await transport.readPacket();
  if (connack === null) {
    throw new ConnectionError2("connection closed before CONNACK", { protocol: PROTO2 });
  }
  if (connack.type !== 2 /* CONNACK */) {
    throw new ProtocolError2("expected CONNACK from broker", { protocol: PROTO2 });
  }
  const rc = connack.returnCode;
  if (rc === 4 || rc === 5) {
    throw new AuthError2(`broker rejected credentials (CONNACK code ${rc})`, { protocol: PROTO2 });
  }
  if (rc !== 0) {
    throw new ProtocolError2(`broker refused connection (CONNACK code ${rc})`, { protocol: PROTO2 });
  }
  const session = new MqttSessionImpl(transport, keepAliveSeconds, opts.scheduler ?? defaultScheduler);
  session.startPump();
  session.startKeepAlive();
  return session;
}
function _connectOverSocket6(socket, opts) {
  return _connectOverTransport2(coreTransport(socket, opts.timeoutMs), opts);
}
async function connect6(opts) {
  if (opts.transport === "ws") {
    if (!opts.url) {
      throw new ConnectionError2("transport: ws requires a url", { protocol: PROTO2 });
    }
    return connectWebSocket2(opts.url, opts);
  }
  const port = opts.port ?? DEFAULT_MQTT_PORT;
  const implicit = opts.tls === "implicit";
  let socket = await connect21({
    hostname: opts.hostname,
    port,
    tls: implicit ? "on" : "starttls",
    connectTimeoutMs: opts.timeoutMs
  });
  try {
    if (opts.tls === "starttls") {
      socket = socket.startTls({ expectedServerHostname: opts.hostname });
    }
    return await _connectOverSocket6(socket, opts);
  } catch (err) {
    await socket.close().catch(() => {});
    throw err;
  }
}
async function connectWebSocket2(url, opts = {}) {
  const ws = await connect19(url, { protocols: ["mqtt"] });
  try {
    return await _connectOverTransport2(wsTransport(ws), { ...opts, hostname: "" });
  } catch (err) {
    ws.close();
    throw err;
  }
}
function _wsTransport2(ws) {
  return wsTransport(ws);
}

export { MAX_REMAINING_LENGTH2, PacketType2, encodeRemainingLength2, decodeRemainingLength2, encodeConnect2, encodePublish2, encodePubAck2, encodePubRec2, encodePubRel2, encodePubComp2, encodeSubscribe2, encodeUnsubscribe2, encodePingReq2, encodeDisconnect2, decodePacket2, _connectOverTransport2, _connectOverSocket6, connect6, connectWebSocket2, _wsTransport2, exports_mqtt };

//# debugId=FE9C4BDB143DF89764756E2164756E21
//# sourceMappingURL=chunk-n1dxykyd.js.map
