import {
  withTimeout2
} from "./chunk-1a3t3b3d.js";
import {
  ConnectionError2,
  TimeoutError2
} from "./chunk-zmfftet9.js";

// src/core/framing.ts
var CR = 13;
var LF = 10;
var encoder = new TextEncoder;
var decoder = new TextDecoder;

class StreamFramedReader2 {
  #reader;
  #buf = new Uint8Array(0);
  #off = 0;
  #ended = false;
  #pending = null;
  constructor(stream) {
    this.#reader = stream.getReader();
  }
  get #available() {
    return this.#buf.length - this.#off;
  }
  #append(chunk) {
    const keep = this.#available;
    const next = new Uint8Array(keep + chunk.length);
    next.set(this.#buf.subarray(this.#off), 0);
    next.set(chunk, keep);
    this.#buf = next;
    this.#off = 0;
  }
  #take(n) {
    const out = this.#buf.slice(this.#off, this.#off + n);
    this.#off += n;
    return out;
  }
  #pull() {
    if (this.#ended)
      return Promise.resolve(false);
    if (!this.#pending) {
      this.#pending = this.#reader.read().then(({ value, done }) => {
        if (done) {
          this.#ended = true;
          return false;
        }
        if (value && value.length)
          this.#append(value);
        return true;
      }).finally(() => {
        this.#pending = null;
      });
    }
    return this.#pending;
  }
  async#ensure(min) {
    while (this.#available < min) {
      if (!await this.#pull()) {
        throw new ConnectionError2("connection closed before enough bytes were read");
      }
    }
  }
  async readN(n, timeoutMs) {
    if (n < 0)
      throw new RangeError("readN: n must be >= 0");
    await withTimeout2(this.#ensure(n), timeoutMs, "readN");
    return this.#take(n);
  }
  async readUntil(delim, max, timeoutMs) {
    if (delim.length === 0)
      throw new RangeError("readUntil: delim must be non-empty");
    const cut = await withTimeout2(this.#scanUntil(delim, max), timeoutMs, "readUntil");
    return this.#take(cut);
  }
  async readLine(timeoutMs) {
    const line = await this.readUntil(new Uint8Array([LF]), undefined, timeoutMs);
    let end = line.length - 1;
    if (end > 0 && line[end - 1] === CR)
      end -= 1;
    return decoder.decode(line.subarray(0, end));
  }
  async peek(n, timeoutMs) {
    await withTimeout2(this.#ensure(n), timeoutMs, "peek");
    return this.#buf.slice(this.#off, this.#off + n);
  }
  async#scanUntil(delim, max) {
    let scanned = 0;
    for (;; ) {
      const idx = this.#indexOf(delim, Math.max(0, scanned - (delim.length - 1)));
      if (idx >= 0)
        return idx + delim.length;
      scanned = this.#available;
      if (max !== undefined && scanned > max) {
        throw new ConnectionError2(`readUntil: exceeded ${max} bytes without delimiter`);
      }
      if (!await this.#pull()) {
        throw new ConnectionError2("connection closed before delimiter was found");
      }
    }
  }
  #indexOf(delim, from) {
    const base = this.#off;
    const len = this.#available;
    const last = len - delim.length;
    for (let i = from;i <= last; i++) {
      let match = true;
      for (let j = 0;j < delim.length; j++) {
        if (this.#buf[base + i + j] !== delim[j]) {
          match = false;
          break;
        }
      }
      if (match)
        return i;
    }
    return -1;
  }
  async cancel() {
    try {
      await this.#reader.cancel();
    } finally {
      this.#reader.releaseLock();
    }
  }
  release() {
    try {
      this.#reader.releaseLock();
    } catch {}
  }
}

class StreamFramedWriter2 {
  #writer;
  constructor(stream) {
    this.#writer = stream.getWriter();
  }
  write(chunk) {
    return this.#writer.write(chunk);
  }
  writeLine(s) {
    return this.#writer.write(encoder.encode(s + `\r
`));
  }
  async close() {
    try {
      await this.#writer.close();
    } catch {} finally {
      this.release();
    }
  }
  release() {
    try {
      this.#writer.releaseLock();
    } catch {}
  }
}

// src/core/socket.ts
var DEFAULT_CONNECT_TIMEOUT_MS = 15000;

class CoreSocketImpl {
  reader;
  writer;
  #socket;
  #starttls;
  constructor(socket, starttls) {
    this.#socket = socket;
    this.#starttls = starttls;
    this.reader = new StreamFramedReader2(socket.readable);
    this.writer = new StreamFramedWriter2(socket.writable);
  }
  get closed() {
    return this.#socket.closed;
  }
  startTls(opts = {}) {
    if (!this.#starttls) {
      throw new ConnectionError2("startTls requires the socket to be opened with tls: 'starttls'");
    }
    this.reader.release();
    this.writer.release();
    const upgraded = this.#socket.startTls(opts);
    return new CoreSocketImpl(upgraded, false);
  }
  async close() {
    try {
      await this.#socket.close();
    } catch {}
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
var loadSockets = () => import("cloudflare:sockets");
async function _openRuntimeSocket2(opts, load = loadSockets) {
  const { hostname, port } = opts;
  let sockets;
  try {
    sockets = await load();
  } catch (cause) {
    throw new ConnectionError2(`connecting needs the cloudflare:sockets module, which this runtime does not provide; use fromStreams from edgeport/core to wrap streams from another runtime`, { cause });
  }
  let socket;
  try {
    socket = sockets.connect({ hostname, port }, { secureTransport: opts.secureTransport, allowHalfOpen: opts.allowHalfOpen });
  } catch (cause) {
    throw new ConnectionError2(`failed to connect to ${hostname}:${port}`, { cause });
  }
  const timeoutMs = opts.connectTimeoutMs ?? DEFAULT_CONNECT_TIMEOUT_MS;
  let timer;
  try {
    const deadline = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new TimeoutError2(`connect to ${hostname}:${port} timed out`)), timeoutMs);
    });
    await Promise.race([socket.opened, deadline]);
  } catch (err) {
    await socket.close().catch(() => {});
    if (err instanceof TimeoutError2)
      throw err;
    throw new ConnectionError2(`failed to open ${hostname}:${port}`, { cause: err });
  } finally {
    clearTimeout(timer);
  }
  return socket;
}
async function _connectWith2(opts, load) {
  const secureTransport = opts.tls ?? "off";
  const socket = await _openRuntimeSocket2({
    hostname: opts.hostname,
    port: opts.port,
    secureTransport,
    allowHalfOpen: opts.allowHalfOpen ?? false,
    connectTimeoutMs: opts.connectTimeoutMs
  }, load);
  return new CoreSocketImpl(socket, secureTransport === "starttls");
}
function connect21(opts) {
  return _connectWith2(opts);
}

export { StreamFramedReader2, StreamFramedWriter2, _openRuntimeSocket2, _connectWith2, connect21 };

//# debugId=453E6E2275DDC62564756E2164756E21
//# sourceMappingURL=chunk-29h58yw2.js.map
