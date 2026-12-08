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

// src/imap/index.ts
var exports_imap = {};
__export(exports_imap, {
  _fetchRecentFromSession: () => _fetchRecentFromSession2,
  _imapSessionFromSocket: () => _imapSessionFromSocket2,
  connect: () => connect17,
  fetchRecent: () => fetchRecent2
});
var DEFAULT_IMAP_PORT = 993;
var PROTO = "imap";
var decoder = new TextDecoder;
async function connect17(opts) {
  const port = opts.port ?? DEFAULT_IMAP_PORT;
  const coreTls = opts.tls === "starttls" ? "starttls" : opts.tls === "off" ? "off" : "on";
  let socket = await connect21({
    hostname: opts.hostname,
    port,
    tls: coreTls,
    connectTimeoutMs: opts.timeoutMs
  });
  try {
    return await _imapSessionFromSocket2(socket, opts);
  } catch (err) {
    await socket.close().catch(() => {});
    throw err;
  }
}
async function fetchRecent2(opts) {
  let __stack = [];
  try {
    const session = __using(__stack, await connect17(opts), 1);
    return await _fetchRecentFromSession2(session, opts);
  } catch (_catch) {
    var _err = _catch, _hasErr = 1;
  } finally {
    var _promise = __callDispose(__stack, _err, _hasErr);
    _promise && await _promise;
  }
}
async function _fetchRecentFromSession2(session, opts) {
  await session.select(opts.mailbox ?? "INBOX");
  const uids = await session.search({ all: true });
  const recent = uids.slice(Math.max(0, uids.length - opts.count));
  return await session.fetch(recent, { flags: true, body: true, size: true });
}
async function _imapSessionFromSocket2(socket, opts) {
  const timeoutMs = opts.timeoutMs;
  const client = new ImapClient(socket, timeoutMs);
  await client.readGreeting();
  if (opts.tls === "starttls") {
    await client.command("STARTTLS");
    socket = socket.startTls({ expectedServerHostname: opts.hostname });
    client.rebind(socket.reader, socket.writer);
  }
  const user = quote(opts.auth.username);
  const pass = quote(opts.auth.password);
  try {
    await client.command(`LOGIN ${user} ${pass}`);
  } catch (err) {
    if (err instanceof ProtocolError2) {
      throw new AuthError2("imap login rejected", { protocol: PROTO, cause: err });
    }
    throw err;
  }
  return new ImapSessionImpl(client, socket);
}

class ImapClient {
  #reader;
  #writer;
  #timeoutMs;
  #tag = 0;
  constructor(socket, timeoutMs) {
    this.#reader = socket.reader;
    this.#writer = socket.writer;
    this.#timeoutMs = timeoutMs;
  }
  rebind(reader, writer) {
    this.#reader = reader;
    this.#writer = writer;
  }
  async readGreeting() {
    const line = await this.#reader.readLine(this.#timeoutMs);
    if (!line.startsWith("* ")) {
      throw new ProtocolError2(`unexpected imap greeting: ${line}`, { protocol: PROTO });
    }
  }
  #nextTag() {
    this.#tag += 1;
    return "a" + String(this.#tag).padStart(3, "0");
  }
  async command(line) {
    const tag = this.#nextTag();
    await this.#writer.writeLine(`${tag} ${line}`);
    const result = await this.readResponse(tag);
    if (result.status !== "OK") {
      throw new ProtocolError2(`imap ${result.status}: ${result.text}`, { protocol: PROTO });
    }
    return result;
  }
  async readResponse(tag) {
    const untagged = [];
    for (;; ) {
      let line = await this.#readLogicalLine();
      const taggedPrefix = tag + " ";
      if (line.startsWith(taggedPrefix)) {
        const rest = line.slice(taggedPrefix.length);
        const sp = rest.indexOf(" ");
        const word = sp === -1 ? rest : rest.slice(0, sp);
        const text = sp === -1 ? "" : rest.slice(sp + 1);
        if (word !== "OK" && word !== "NO" && word !== "BAD") {
          throw new ProtocolError2(`unexpected tagged status: ${line}`, { protocol: PROTO });
        }
        return { untagged, status: word, text };
      }
      if (line.startsWith("* ")) {
        untagged.push(line);
        continue;
      }
      if (line.startsWith("+ ")) {
        continue;
      }
      untagged.push(line);
    }
  }
  async#readLogicalLine() {
    let line = await this.#reader.readLine(this.#timeoutMs);
    for (;; ) {
      const lit = matchTrailingLiteral(line);
      if (lit === null)
        return line;
      const bytes = await this.#reader.readN(lit, this.#timeoutMs);
      const next = await this.#reader.readLine(this.#timeoutMs);
      line = line + decoder.decode(bytes) + next;
    }
  }
}

class ImapSessionImpl {
  #client;
  #socket;
  constructor(client, socket) {
    this.#client = client;
    this.#socket = socket;
  }
  async listMailboxes() {
    const res = await this.#client.command('LIST "" "*"');
    const names = [];
    for (const line of res.untagged) {
      const name = parseListName(line);
      if (name !== null)
        names.push(name);
    }
    return names;
  }
  async select(mailbox) {
    const res = await this.#client.command(`SELECT ${quote(mailbox)}`);
    let exists = 0;
    let uidValidity = 0;
    for (const line of res.untagged) {
      const ex = /^\* (\d+) EXISTS\b/.exec(line);
      if (ex && ex[1])
        exists = Number(ex[1]);
      const uv = /\[UIDVALIDITY (\d+)\]/.exec(line);
      if (uv && uv[1])
        uidValidity = Number(uv[1]);
    }
    return { exists, uidValidity };
  }
  async search(query) {
    const res = await this.#client.command(`UID SEARCH ${buildSearch(query)}`);
    const uids = [];
    for (const line of res.untagged) {
      const m = /^\* SEARCH\b(.*)$/.exec(line);
      if (!m)
        continue;
      for (const tok of (m[1] ?? "").trim().split(/\s+/)) {
        if (tok && /^\d+$/.test(tok))
          uids.push(Number(tok));
      }
    }
    return uids;
  }
  async fetch(uids, fields) {
    if (uids.length === 0)
      return [];
    const items = buildFetchItems(fields);
    const res = await this.#client.command(`UID FETCH ${uids.join(",")} (${items})`);
    const out = [];
    for (const line of res.untagged) {
      const msg = parseFetch(line);
      if (msg)
        out.push(msg);
    }
    return out;
  }
  async close() {
    try {
      await this.#client.command("LOGOUT");
    } catch {}
    await this.#socket.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
function matchTrailingLiteral(line) {
  const m = /\{(\d+)\}$/.exec(line);
  if (!m || !m[1])
    return null;
  return Number(m[1]);
}
function quote(s) {
  return '"' + s.replace(/\\/g, "\\\\").replace(/"/g, "\\\"") + '"';
}
function parseListName(line) {
  if (!/^\* LIST\b/.test(line))
    return null;
  const quoted = /"((?:[^"\\]|\\.)*)"\s*$/.exec(line);
  if (quoted && quoted[1] !== undefined) {
    return quoted[1].replace(/\\(.)/g, "$1");
  }
  const parts = line.trim().split(/\s+/);
  const last = parts[parts.length - 1];
  return last ?? null;
}
function buildSearch(query) {
  const keys = [];
  if (query.unseen)
    keys.push("UNSEEN");
  if (query.since)
    keys.push(`SINCE ${imapDate(query.since)}`);
  if (query.from)
    keys.push(`FROM ${quote(query.from)}`);
  if (query.subject)
    keys.push(`SUBJECT ${quote(query.subject)}`);
  if (keys.length === 0 || query.all)
    keys.unshift("ALL");
  return keys.join(" ");
}
var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function imapDate(d) {
  const day = String(d.getUTCDate()).padStart(2, "0");
  const mon = MONTHS[d.getUTCMonth()] ?? "Jan";
  return `${day}-${mon}-${d.getUTCFullYear()}`;
}
function buildFetchItems(fields) {
  const items = ["UID"];
  if (fields.flags)
    items.push("FLAGS");
  if (fields.size)
    items.push("RFC822.SIZE");
  if (fields.body || fields.envelope)
    items.push("BODY.PEEK[]");
  return items.join(" ");
}
function parseFetch(line) {
  if (!/^\* \d+ FETCH /.test(line))
    return null;
  const msg = {
    uid: 0,
    flags: [],
    text: () => msg.body ? decoder.decode(msg.body) : ""
  };
  const uid = /\bUID (\d+)/.exec(line);
  if (uid && uid[1])
    msg.uid = Number(uid[1]);
  const size = /\bRFC822\.SIZE (\d+)/.exec(line);
  if (size && size[1])
    msg.size = Number(size[1]);
  const date = /\bINTERNALDATE "([^"]*)"/.exec(line);
  if (date && date[1] !== undefined)
    msg.internalDate = date[1];
  const flags = /\bFLAGS \(([^)]*)\)/.exec(line);
  if (flags) {
    const inner = (flags[1] ?? "").trim();
    msg.flags = inner.length ? inner.split(/\s+/) : [];
  }
  const body = /\bBODY\[\]\s*(?:\{\d+\})?(.*)$/s.exec(line);
  if (body && body[1] !== undefined) {
    let raw = body[1];
    if (raw.endsWith(")"))
      raw = raw.slice(0, -1);
    const bytes = new TextEncoder().encode(raw);
    msg.body = bytes;
    msg.headers = parseHeaders(raw);
  }
  return msg;
}
function parseHeaders(raw) {
  const headers = {};
  const normalized = raw.replace(/\r\n/g, `
`);
  const blank = normalized.indexOf(`

`);
  const head = blank === -1 ? normalized : normalized.slice(0, blank);
  let lastKey = null;
  for (const rawLine of head.split(`
`)) {
    if (rawLine === "")
      continue;
    if ((rawLine.startsWith(" ") || rawLine.startsWith("\t")) && lastKey) {
      headers[lastKey] += " " + rawLine.trim();
      continue;
    }
    const colon = rawLine.indexOf(":");
    if (colon === -1)
      continue;
    const key = rawLine.slice(0, colon).trim().toLowerCase();
    const value = rawLine.slice(colon + 1).trim();
    headers[key] = value;
    lastKey = key;
  }
  return headers;
}

export { connect17, fetchRecent2, _fetchRecentFromSession2, _imapSessionFromSocket2, exports_imap };

//# debugId=83A7AB60DB3A8F0C64756E2164756E21
//# sourceMappingURL=chunk-6w4pttrj.js.map
