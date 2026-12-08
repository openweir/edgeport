import {
  StreamFramedReader2,
  StreamFramedWriter2,
  _openRuntimeSocket2,
  _connectWith2,
  connect21
} from "../chunk-29h58yw2.js";
import {
  withTimeout2
} from "../chunk-1a3t3b3d.js";
import {
  EdgeportError2,
  ConnectionError2,
  ProtocolError2,
  AuthError2,
  TimeoutError2
} from "../chunk-zmfftet9.js";
// src/core/raw.ts
var encoder = new TextEncoder;
var noop = () => {};

class StreamRawSocket {
  writer;
  closed;
  #reader;
  #closeHook;
  #chunk = null;
  #off = 0;
  #ended = false;
  #failure = null;
  #pending = null;
  #busy = false;
  #writeClosed = null;
  #closing = null;
  #hooked = null;
  constructor(readable, writable, opts) {
    this.#reader = readable.getReader();
    this.writer = writable.getWriter();
    this.#closeHook = opts.close;
    this.closed = (opts.closed ?? Promise.allSettled([this.#reader.closed, this.writer.closed])).then(noop, noop);
  }
  #pull() {
    this.#pending ??= this.#reader.read().then(({ value, done }) => {
      this.#pending = null;
      if (done)
        this.#ended = true;
      else if (value.length) {
        this.#chunk = value;
        this.#off = 0;
      }
    }, (error) => {
      this.#pending = null;
      this.#failure = { error };
    });
    return this.#pending;
  }
  async#fill() {
    while (this.#chunk === null && !this.#ended && this.#failure === null) {
      await this.#pull();
    }
  }
  async readSome(max, timeoutMs) {
    if (!Number.isInteger(max) || max < 1) {
      throw new RangeError("readSome: max must be an integer >= 1");
    }
    if (this.#busy)
      throw new Error("readSome: another read is already waiting");
    this.#busy = true;
    try {
      await withTimeout2(this.#fill(), timeoutMs, "readSome");
    } finally {
      this.#busy = false;
    }
    const chunk = this.#chunk;
    if (chunk === null) {
      if (this.#failure) {
        throw new ConnectionError2("the stream failed while reading", {
          cause: this.#failure.error
        });
      }
      return null;
    }
    const left = chunk.length - this.#off;
    if (left <= max) {
      this.#chunk = null;
      const out = this.#off === 0 ? chunk : chunk.slice(this.#off);
      this.#off = 0;
      return out;
    }
    const out = chunk.slice(this.#off, this.#off + max);
    this.#off += max;
    return out;
  }
  async write(chunk) {
    const bytes = typeof chunk === "string" ? encoder.encode(chunk) : chunk;
    try {
      await this.writer.ready;
      await this.writer.write(bytes);
    } catch (cause) {
      throw new ConnectionError2("the stream failed while writing", { cause });
    }
  }
  closeWrite() {
    this.#writeClosed ??= this.writer.close().catch((cause) => {
      throw new ConnectionError2("the stream failed while closing the write side", { cause });
    });
    return this.#writeClosed;
  }
  #drop() {
    this.#chunk = null;
    this.#off = 0;
    this.#ended = true;
  }
  #closeSocket() {
    this.#hooked ??= (async () => this.#closeHook?.())().then(noop, noop);
    return this.#hooked;
  }
  async abort(reason) {
    this.#drop();
    await Promise.allSettled([this.writer.abort(reason), this.#reader.cancel(reason)]);
    await this.#closeSocket();
  }
  close() {
    this.#closing ??= (async () => {
      const writeClosed = this.closeWrite().catch(noop);
      this.#drop();
      await this.#reader.cancel().catch(noop);
      await this.#closeSocket();
      await writeClosed;
    })();
    return this.#closing;
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
function fromStreams(readable, writable, opts = {}) {
  return new StreamRawSocket(readable, writable, opts);
}
async function _connectRawWith(opts, load) {
  const socket = await _openRuntimeSocket2({
    hostname: opts.hostname,
    port: opts.port,
    secureTransport: opts.tls ?? "off",
    allowHalfOpen: true,
    connectTimeoutMs: opts.connectTimeoutMs
  }, load);
  return fromStreams(socket.readable, socket.writable, {
    closed: socket.closed,
    close: () => socket.close()
  });
}
function connectRaw(opts) {
  return _connectRawWith(opts);
}
// src/core/cloudflare-ranges.ts
var CLOUDFLARE_RANGES_FETCHED = "2026-11-27T03:14:37Z";
var CLOUDFLARE_IPS_V4 = [
  "173.245.48.0/20",
  "103.21.244.0/22",
  "103.22.200.0/22",
  "103.31.4.0/22",
  "141.101.64.0/18",
  "108.162.192.0/18",
  "190.93.240.0/20",
  "188.114.96.0/20",
  "197.234.240.0/22",
  "198.41.128.0/17",
  "162.158.0.0/15",
  "104.16.0.0/13",
  "104.24.0.0/14",
  "172.64.0.0/13",
  "131.0.72.0/22"
];
var CLOUDFLARE_IPS_V6 = [
  "2400:cb00::/32",
  "2606:4700::/32",
  "2803:f800::/32",
  "2405:b500::/32",
  "2405:8100::/32",
  "2a06:98c0::/29",
  "2c0f:f248::/32"
];

// src/core/refusal.ts
var IPV4_CANONICAL = /^(0|[1-9]\d{0,2})(\.(0|[1-9]\d{0,2})){3}$/;
var NUMERIC_SHAPE = /^(?:0x[0-9a-f]+|\d+)(?:\.(?:0x[0-9a-f]+|\d+))*\.?$/i;
var GROUP = /^[0-9a-f]{1,4}$/i;
function parseIpv4(text) {
  if (!IPV4_CANONICAL.test(text))
    return null;
  let out = 0n;
  for (const part of text.split(".")) {
    const n = Number(part);
    if (n > 255)
      return null;
    out = out << 8n | BigInt(n);
  }
  return out;
}
function parseGroups(part) {
  if (part === "")
    return [];
  const out = [];
  for (const g of part.split(":")) {
    if (!GROUP.test(g))
      return null;
    out.push(parseInt(g, 16));
  }
  return out;
}
function parseIpv6(input) {
  let text = input;
  if (text.includes(".")) {
    const cut = text.lastIndexOf(":");
    const v4 = parseIpv4(text.slice(cut + 1));
    if (v4 === null)
      return null;
    text = `${text.slice(0, cut + 1)}${(v4 >> 16n).toString(16)}:${(v4 & 0xffffn).toString(16)}`;
  }
  const halves = text.split("::");
  if (halves.length > 2)
    return null;
  const head = parseGroups(halves[0] ?? "");
  const tail = halves.length === 2 ? parseGroups(halves[1] ?? "") : [];
  if (head === null || tail === null)
    return null;
  const fill = 8 - head.length - tail.length;
  if (halves.length === 1 ? fill !== 0 : fill < 1)
    return null;
  let out = 0n;
  for (const g of [
    ...head,
    ...new Array(halves.length === 2 ? fill : 0).fill(0),
    ...tail
  ]) {
    out = out << 16n | BigInt(g);
  }
  return out;
}
function parseCidrs(list, v6) {
  return list.map((text) => {
    const [addr = "", bits = ""] = text.split("/");
    return { text, base: (v6 ? parseIpv6(addr) : parseIpv4(addr)) ?? 0n, prefix: Number(bits) };
  });
}
function within(addr, range, width) {
  const shift = BigInt(width - range.prefix);
  return addr >> shift === range.base >> shift;
}
var v4Ranges;
var v6Ranges;
function cloudflareRange(addr, v6) {
  const ranges = v6 ? v6Ranges ??= parseCidrs(CLOUDFLARE_IPS_V6, true) : v4Ranges ??= parseCidrs(CLOUDFLARE_IPS_V4, false);
  return ranges.find((r) => within(addr, r, v6 ? 128 : 32))?.text ?? null;
}
function refuse(reason, detail) {
  return { reason, detail };
}
function classifyIpv4(addr, label) {
  const a = Number(addr >> 24n);
  const b = Number(addr >> 16n & 0xffn);
  if (a === 127 || a === 0)
    return refuse("loopback", `${label} is a loopback address`);
  if (a === 10 || a === 172 && b >= 16 && b <= 31 || a === 192 && b === 168) {
    return refuse("private", `${label} is a private network address`);
  }
  if (a === 169 && b === 254)
    return refuse("link-local", `${label} is a link-local address`);
  const range = cloudflareRange(addr, false);
  if (range) {
    return refuse("cloudflare", `${label} is inside Cloudflare range ${range} (list fetched ${CLOUDFLARE_RANGES_FETCHED})`);
  }
  return null;
}
function classifyIpv6(addr, label) {
  if (addr === 0n || addr === 1n)
    return refuse("loopback", `${label} is a loopback address`);
  if (addr >> 32n === 0xffffn) {
    return classifyIpv4(addr & 0xffffffffn, `${label} (IPv4-mapped)`);
  }
  const top = Number(addr >> 112n);
  if ((top & 65024) === 64512) {
    return refuse("private", `${label} is a unique-local address`);
  }
  if ((top & 65472) === 65152)
    return refuse("link-local", `${label} is a link-local address`);
  const range = cloudflareRange(addr, true);
  if (range) {
    return refuse("cloudflare", `${label} is inside Cloudflare range ${range} (list fetched ${CLOUDFLARE_RANGES_FETCHED})`);
  }
  return null;
}
function workersRefusal(hostname, port) {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return refuse("invalid", `port ${port} is outside 1 to 65535`);
  }
  let host = hostname.toLowerCase();
  if (host.startsWith("[") && host.endsWith("]"))
    host = host.slice(1, -1);
  let found = null;
  if (host.includes(":")) {
    const zone = host.indexOf("%");
    const literal = zone === -1 ? host : host.slice(0, zone);
    const addr = parseIpv6(literal);
    if (addr === null)
      return refuse("invalid", `${hostname} is not a valid IPv6 literal`);
    found = classifyIpv6(addr, literal);
  } else if (NUMERIC_SHAPE.test(host)) {
    const addr = parseIpv4(host);
    if (addr === null) {
      return refuse("invalid", `${hostname} is a numeric host that is not a canonical IPv4 address`);
    }
    found = classifyIpv4(addr, host);
  } else {
    const name = host.endsWith(".") ? host.slice(0, -1) : host;
    if (name === "localhost" || name.endsWith(".localhost")) {
      found = refuse("loopback", `${hostname} is a localhost name`);
    }
  }
  if (found)
    return found;
  if (port === 25)
    return refuse("port-25", "Workers cannot connect out on port 25");
  return null;
}
export {
  AuthError2 as AuthError,
  ConnectionError2 as ConnectionError,
  EdgeportError2 as EdgeportError,
  ProtocolError2 as ProtocolError,
  StreamFramedReader2 as StreamFramedReader,
  StreamFramedWriter2 as StreamFramedWriter,
  TimeoutError2 as TimeoutError,
  _connectRawWith,
  _connectWith2 as _connectWith,
  _openRuntimeSocket2 as _openRuntimeSocket,
  connect21 as connect,
  connectRaw,
  fromStreams,
  workersRefusal
};

//# debugId=1EF7B1B90BE1405364756E2164756E21
//# sourceMappingURL=index.js.map
