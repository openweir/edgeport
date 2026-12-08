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

// src/ftp/index.ts
var exports_ftp = {};
__export(exports_ftp, {
  _sessionOverSocket: () => _sessionOverSocket2,
  connect: () => connect8,
  getFile: () => getFile2,
  parseEpsv: () => parseEpsv2,
  parseListLine: () => parseListLine2,
  parseMdtm: () => parseMdtm2,
  parsePasv: () => parsePasv2,
  parseReply: () => parseReply2,
  putFile: () => putFile2
});
var DEFAULT_FTP_PORT = 21;
var DEFAULT_USERNAME = "anonymous";
var PROTO = "ftp";
function parseReply2(lines) {
  if (lines.length === 0) {
    throw new ProtocolError2("empty ftp reply", { protocol: PROTO });
  }
  const first = lines[0];
  const m = /^(\d{3})/.exec(first);
  if (!m) {
    throw new ProtocolError2(`malformed ftp reply: ${first}`, { protocol: PROTO });
  }
  const code = Number(m[1]);
  const text = lines.map((line) => {
    const lm = /^(\d{3})[ -]?/.exec(line);
    return lm ? line.slice(lm[0].length) : line;
  }).join(`
`);
  return { code, text };
}
function parseEpsv2(line) {
  const m = /\((.)\1\1(\d+)\1?\)/.exec(line);
  if (!m) {
    throw new ProtocolError2(`malformed EPSV reply: ${line}`, { protocol: PROTO });
  }
  return Number(m[2]);
}
function parsePasv2(line) {
  const m = /(\d{1,3}),(\d{1,3}),(\d{1,3}),(\d{1,3}),(\d{1,3}),(\d{1,3})/.exec(line);
  if (!m) {
    throw new ProtocolError2(`malformed PASV reply: ${line}`, { protocol: PROTO });
  }
  const host = `${m[1]}.${m[2]}.${m[3]}.${m[4]}`;
  const port = Number(m[5]) * 256 + Number(m[6]);
  return { host, port };
}
function parseListLine2(line) {
  const isDirectory = line[0] === "d";
  const m = /^[bcdlps-][rwxXsStT-]{9}[.+]?\s+\d+\s+\S+\s+\S+\s+(\d+)\s+\S+\s+\S+\s+\S+\s+(.+)$/.exec(line);
  if (m) {
    let name = m[2];
    if (line[0] === "l") {
      const arrow = name.indexOf(" -> ");
      if (arrow >= 0)
        name = name.slice(0, arrow);
    }
    return { name, size: Number(m[1]), isDirectory, raw: line };
  }
  const tokens = line.trim().split(/\s+/);
  const name = tokens.length > 0 ? tokens[tokens.length - 1] : line;
  return { name, isDirectory, raw: line };
}
function parseMdtm2(text) {
  const m = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(?:\.(\d+))?/.exec(text.trim());
  if (!m) {
    throw new ProtocolError2(`malformed MDTM reply: ${text}`, { protocol: PROTO });
  }
  const ms = m[7] ? Number((m[7] + "000").slice(0, 3)) : 0;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6]), ms);
  return new Date(t);
}
async function connect8(opts) {
  const port = opts.port ?? DEFAULT_FTP_PORT;
  const socket = await connect21({
    hostname: opts.hostname,
    port,
    tls: "off",
    connectTimeoutMs: opts.timeoutMs
  });
  try {
    return await _sessionOverSocket2(socket, opts);
  } catch (err) {
    await socket.close().catch(() => {});
    throw err;
  }
}
async function getFile2(opts) {
  let __stack = [];
  try {
    const session = __using(__stack, await connect8(opts), 1);
    return await session.get(opts.path, { type: opts.type, offset: opts.offset });
  } catch (_catch) {
    var _err = _catch, _hasErr = 1;
  } finally {
    var _promise = __callDispose(__stack, _err, _hasErr);
    _promise && await _promise;
  }
}
async function putFile2(opts) {
  let __stack = [];
  try {
    const session = __using(__stack, await connect8(opts), 1);
    await session.put(opts.path, opts.data, {
      type: opts.type,
      append: opts.append,
      offset: opts.offset
    });
  } catch (_catch) {
    var _err = _catch, _hasErr = 1;
  } finally {
    var _promise = __callDispose(__stack, _err, _hasErr);
    _promise && await _promise;
  }
}
async function _sessionOverSocket2(control, opts) {
  const client = new FtpControl(control.reader, control.writer, opts.timeoutMs, opts.hostname);
  await client.expect(await client.read(), 220);
  const username = opts.username ?? DEFAULT_USERNAME;
  const password = opts.password ?? "";
  const userReply = await client.command(`USER ${username}`);
  if (userReply.code !== 230 && userReply.code !== 202) {
    client.expect(userReply, 331, 332);
    client.expect(await client.command(`PASS ${password}`), 230, 202);
  }
  client.expect(await client.command("TYPE I"), 200);
  return new FtpSessionImpl(client, control);
}

class FtpControl {
  #reader;
  #writer;
  #timeoutMs;
  #host;
  #currentType = "binary";
  constructor(reader, writer, timeoutMs, host) {
    this.#reader = reader;
    this.#writer = writer;
    this.#timeoutMs = timeoutMs;
    this.#host = host;
  }
  async ensureType(type) {
    if (this.#currentType === type)
      return;
    this.expect(await this.command(type === "ascii" ? "TYPE A" : "TYPE I"), 200);
    this.#currentType = type;
  }
  async rest(offset) {
    this.expect(await this.command(`REST ${offset}`), 350);
  }
  async read() {
    const first = await this.#reader.readLine(this.#timeoutMs);
    const m = /^(\d{3})([ -]?)/.exec(first);
    if (!m) {
      throw new ProtocolError2(`malformed ftp reply: ${first}`, { protocol: PROTO });
    }
    const lines = [first];
    if (m[2] === "-") {
      const code = m[1];
      const terminator = `${code} `;
      for (;; ) {
        const next = await this.#reader.readLine(this.#timeoutMs);
        lines.push(next);
        if (next.startsWith(terminator))
          break;
      }
    }
    return parseReply2(lines);
  }
  async command(line) {
    await this.#writer.writeLine(line);
    return this.read();
  }
  expect(reply, ...codes) {
    if (codes.includes(reply.code))
      return reply;
    if (reply.code === 530 || reply.code === 532) {
      throw new AuthError2(`ftp ${reply.code}: ${reply.text}`, { protocol: PROTO });
    }
    throw new ProtocolError2(`ftp ${reply.code}: ${reply.text}`, { protocol: PROTO });
  }
  async openPassive() {
    let host;
    let port;
    const epsv = await this.command("EPSV");
    if (epsv.code === 229) {
      host = this.#host;
      port = parseEpsv2(epsv.text);
    } else {
      const pasv = this.expect(await this.command("PASV"), 227);
      const parsed = parsePasv2(pasv.text);
      host = parsed.host;
      port = parsed.port;
    }
    return connect21({ hostname: host, port, tls: "off", connectTimeoutMs: this.#timeoutMs });
  }
}

class FtpSessionImpl {
  #control;
  #socket;
  constructor(control, socket) {
    this.#control = control;
    this.#socket = socket;
  }
  async#download(command, offset) {
    const data = await this.#control.openPassive();
    try {
      if (offset)
        await this.#control.rest(offset);
      this.#control.expect(await this.#control.command(command), 150, 125);
      const bytes = await drainReader(data.reader);
      await data.close();
      this.#control.expect(await this.#control.read(), 226, 250);
      return bytes;
    } catch (err) {
      await data.close().catch(() => {});
      throw err;
    }
  }
  async list(path) {
    const bytes = await this.#download(path ? `LIST ${path}` : "LIST");
    return splitLines(bytes).map(parseListLine2);
  }
  async nameList(path) {
    const bytes = await this.#download(path ? `NLST ${path}` : "NLST");
    return splitLines(bytes);
  }
  async get(path, opts) {
    await this.#control.ensureType(opts?.type ?? "binary");
    return this.#download(`RETR ${path}`, opts?.offset);
  }
  async getStream(path, opts) {
    await this.#control.ensureType(opts?.type ?? "binary");
    const data = await this.#control.openPassive();
    try {
      if (opts?.offset)
        await this.#control.rest(opts.offset);
      this.#control.expect(await this.#control.command(`RETR ${path}`), 150, 125);
    } catch (err) {
      await data.close().catch(() => {});
      throw err;
    }
    const control = this.#control;
    return new ReadableStream({
      start: async (controller) => {
        try {
          for await (const chunk of readAllChunks(data.reader)) {
            controller.enqueue(chunk);
          }
          await data.close();
          control.expect(await control.read(), 226, 250);
          controller.close();
        } catch (err) {
          await data.close().catch(() => {});
          controller.error(err);
        }
      }
    });
  }
  async put(path, data, opts) {
    const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
    await this.#control.ensureType(opts?.type ?? "binary");
    const conn = await this.#control.openPassive();
    try {
      const append = opts?.append ?? false;
      const command = append ? `APPE ${path}` : `STOR ${path}`;
      if (!append && opts?.offset)
        await this.#control.rest(opts.offset);
      this.#control.expect(await this.#control.command(command), 150, 125);
      await conn.writer.write(bytes);
      await conn.writer.close();
      this.#control.expect(await this.#control.read(), 226, 250);
    } finally {
      await conn.close().catch(() => {});
    }
  }
  async delete(path) {
    this.#control.expect(await this.#control.command(`DELE ${path}`), 250);
  }
  async mkdir(path) {
    this.#control.expect(await this.#control.command(`MKD ${path}`), 257);
  }
  async rmdir(path) {
    this.#control.expect(await this.#control.command(`RMD ${path}`), 250);
  }
  async rename(from, to) {
    this.#control.expect(await this.#control.command(`RNFR ${from}`), 350);
    this.#control.expect(await this.#control.command(`RNTO ${to}`), 250);
  }
  async cwd(path) {
    this.#control.expect(await this.#control.command(`CWD ${path}`), 250);
  }
  async pwd() {
    const reply = this.#control.expect(await this.#control.command("PWD"), 257);
    return parsePwd(reply.text);
  }
  async size(path) {
    const reply = this.#control.expect(await this.#control.command(`SIZE ${path}`), 213);
    const n = Number(reply.text.trim());
    if (!Number.isFinite(n)) {
      throw new ProtocolError2(`malformed SIZE reply: ${reply.text}`, { protocol: PROTO });
    }
    return n;
  }
  async exists(path) {
    try {
      await this.size(path);
      return true;
    } catch (err) {
      if (err instanceof ProtocolError2)
        return false;
      throw err;
    }
  }
  async ensureDir(path) {
    const absolute = path.startsWith("/");
    const segments = path.split("/").filter((s) => s.length > 0);
    let prefix = absolute ? "" : ".";
    for (const segment of segments) {
      prefix = prefix === "" ? `/${segment}` : `${prefix}/${segment}`;
      const reply = await this.#control.command(`MKD ${prefix}`);
      if (reply.code === 257 || reply.code === 550)
        continue;
      this.#control.expect(reply, 257);
    }
  }
  async getText(path, opts) {
    return new TextDecoder().decode(await this.get(path, opts));
  }
  async putText(path, content, opts) {
    await this.put(path, content, opts);
  }
  async getJson(path) {
    return JSON.parse(await this.getText(path));
  }
  async putJson(path, value, opts) {
    await this.putText(path, JSON.stringify(value, null, opts?.space));
  }
  async removeAll(path) {
    const trimmed = path.trim();
    if (trimmed === "" || trimmed === "/") {
      throw new ProtocolError2(`refusing to removeAll on ${JSON.stringify(path)}`, {
        protocol: PROTO
      });
    }
    const entries = await this.list(trimmed);
    for (const entry of entries) {
      if (entry.name === "." || entry.name === "..")
        continue;
      const child = trimmed.endsWith("/") ? `${trimmed}${entry.name}` : `${trimmed}/${entry.name}`;
      if (entry.isDirectory) {
        await this.removeAll(child);
      } else {
        await this.delete(child);
      }
    }
    await this.rmdir(trimmed);
  }
  async mtime(path) {
    const reply = this.#control.expect(await this.#control.command(`MDTM ${path}`), 213);
    return parseMdtm2(reply.text);
  }
  async close() {
    try {
      await this.#control.command("QUIT");
    } catch {}
    await this.#socket.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
async function drainReader(reader) {
  const chunks = [];
  let total = 0;
  for await (const chunk of readAllChunks(reader)) {
    chunks.push(chunk);
    total += chunk.length;
  }
  const out = new Uint8Array(total);
  let off = 0;
  for (const chunk of chunks) {
    out.set(chunk, off);
    off += chunk.length;
  }
  return out;
}
async function* readAllChunks(reader) {
  for (;; ) {
    try {
      await reader.peek(1);
    } catch (err) {
      if (err instanceof ConnectionError2)
        return;
      throw err;
    }
    let have = 1;
    for (;; ) {
      const probe = have * 2;
      try {
        await reader.peek(probe);
      } catch (err) {
        if (err instanceof ConnectionError2)
          break;
        throw err;
      }
      have = probe;
    }
    yield await reader.readN(have);
  }
}
function parsePwd(text) {
  const m = /"((?:[^"]|"")*)"/.exec(text);
  if (!m)
    return text.trim();
  return m[1].replace(/""/g, '"');
}
function splitLines(bytes) {
  const text = new TextDecoder().decode(bytes);
  return text.split(/\r?\n/).filter((line) => line.length > 0);
}

export { parseReply2, parseEpsv2, parsePasv2, parseListLine2, parseMdtm2, connect8, getFile2, putFile2, _sessionOverSocket2, exports_ftp };

//# debugId=F6C18094769EC4FE64756E2164756E21
//# sourceMappingURL=chunk-kz281z6b.js.map
