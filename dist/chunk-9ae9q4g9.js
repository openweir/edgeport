import {
  connect21
} from "./chunk-29h58yw2.js";
import {
  __export,
  __using,
  __callDispose
} from "./chunk-q4b9w8ze.js";
import {
  ProtocolError2,
  AuthError2
} from "./chunk-zmfftet9.js";

// src/pop3/index.ts
var exports_pop3 = {};
__export(exports_pop3, {
  _pop3SessionFromSocket: () => _pop3SessionFromSocket2,
  connect: () => connect18,
  retrieveAll: () => retrieveAll2
});
var DEFAULT_POP3_PORT = 995;
var PROTO = "pop3";
var encoder = new TextEncoder;
async function connect18(opts) {
  const port = opts.port ?? DEFAULT_POP3_PORT;
  const coreTls = opts.tls === "starttls" ? "starttls" : opts.tls === "off" ? "off" : "on";
  const socket = await connect21({
    hostname: opts.hostname,
    port,
    tls: coreTls,
    connectTimeoutMs: opts.timeoutMs
  });
  try {
    return await _pop3SessionFromSocket2(socket, opts);
  } catch (err) {
    await socket.close().catch(() => {});
    throw err;
  }
}
async function retrieveAll2(opts) {
  let __stack = [];
  try {
    const session = __using(__stack, await connect18(opts), 1);
    const { count } = await session.stat();
    const out = [];
    for (let id = 1;id <= count; id++) {
      out.push(await session.retrieve(id));
    }
    return out;
  } catch (_catch) {
    var _err = _catch, _hasErr = 1;
  } finally {
    var _promise = __callDispose(__stack, _err, _hasErr);
    _promise && await _promise;
  }
}
async function _pop3SessionFromSocket2(socket, opts) {
  const client = new Pop3Client(socket, opts.timeoutMs);
  await client.readStatus();
  if (opts.tls === "starttls") {
    await client.command("STLS");
    socket = socket.startTls({ expectedServerHostname: opts.hostname });
    client.rebind(socket.reader, socket.writer);
  }
  try {
    await client.command(`USER ${opts.auth.username}`);
    await client.command(`PASS ${opts.auth.password}`);
  } catch (err) {
    if (err instanceof ProtocolError2) {
      throw new AuthError2("pop3 authentication rejected", { protocol: PROTO, cause: err });
    }
    throw err;
  }
  return new Pop3SessionImpl(client, socket);
}

class Pop3Client {
  #reader;
  #writer;
  #timeoutMs;
  constructor(socket, timeoutMs) {
    this.#reader = socket.reader;
    this.#writer = socket.writer;
    this.#timeoutMs = timeoutMs;
  }
  rebind(reader, writer) {
    this.#reader = reader;
    this.#writer = writer;
  }
  async readStatus() {
    const line = await this.#reader.readLine(this.#timeoutMs);
    if (line.startsWith("+OK"))
      return line.slice(3).trim();
    if (line.startsWith("-ERR")) {
      throw new ProtocolError2(`pop3 -ERR: ${line.slice(4).trim()}`, { protocol: PROTO });
    }
    throw new ProtocolError2(`unexpected pop3 response: ${line}`, { protocol: PROTO });
  }
  async command(line) {
    await this.#writer.writeLine(line);
    return this.readStatus();
  }
  async readMultiline() {
    const lines = [];
    for (;; ) {
      const line = await this.#reader.readLine(this.#timeoutMs);
      if (line === ".")
        break;
      lines.push(line.startsWith(".") ? line.slice(1) : line);
    }
    return lines.join(`\r
`);
  }
}

class Pop3SessionImpl {
  #client;
  #socket;
  constructor(client, socket) {
    this.#client = client;
    this.#socket = socket;
  }
  async stat() {
    const status = await this.#client.command("STAT");
    const parts = status.trim().split(/\s+/);
    const count = Number(parts[0] ?? 0);
    const size = Number(parts[1] ?? 0);
    return { count, size };
  }
  async list() {
    await this.#client.command("LIST");
    const body = await this.#client.readMultiline();
    const out = [];
    for (const line of body.split(`\r
`)) {
      if (line === "")
        continue;
      const parts = line.trim().split(/\s+/);
      if (parts.length < 2)
        continue;
      out.push({ id: Number(parts[0]), size: Number(parts[1]) });
    }
    return out;
  }
  async retrieve(id) {
    return encoder.encode(await this.#retrieveRaw(id));
  }
  async retrieveText(id) {
    return this.#retrieveRaw(id);
  }
  async#retrieveRaw(id) {
    await this.#client.command(`RETR ${id}`);
    return this.#client.readMultiline();
  }
  async delete(id) {
    await this.#client.command(`DELE ${id}`);
  }
  async close() {
    try {
      await this.#client.command("QUIT");
    } catch {}
    await this.#socket.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}

export { connect18, retrieveAll2, _pop3SessionFromSocket2, exports_pop3 };

//# debugId=F8C32233EF0D6ADA64756E2164756E21
//# sourceMappingURL=chunk-9ae9q4g9.js.map
