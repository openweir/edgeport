import {
  SshWriter2,
  SshReader2
} from "./chunk-fpgcaa8a.js";
import {
  verifyHostSignature2
} from "./chunk-smjjdt7k.js";
import {
  authenticate3
} from "./chunk-cx0vazxf.js";
import {
  NoneCipher,
  cipherSizes2,
  createPacketCipher2
} from "./chunk-gw5jd1sj.js";
import {
  computeExchangeHash2,
  deriveSessionKeys2,
  buildKexInit2,
  parseKexInit2,
  negotiate2,
  createKex2
} from "./chunk-txzte6v2.js";
import {
  Msg,
  EXTENDED_DATA_STDERR,
  TTY_OP_END,
  TerminalMode2,
  CLIENT_IDENTIFICATION
} from "./chunk-9s28zxn5.js";
import {
  concatBytes2
} from "./chunk-085ssnfh.js";
import {
  toBase642
} from "./chunk-8fv8c29h.js";
import {
  connect21
} from "./chunk-29h58yw2.js";
import {
  __export
} from "./chunk-q4b9w8ze.js";
import {
  ConnectionError2,
  ProtocolError2
} from "./chunk-zmfftet9.js";

// src/ssh/index.ts
var exports_ssh = {};
__export(exports_ssh, {
  Session: () => Session2,
  TerminalMode: () => TerminalMode2,
  _makeExecResult: () => _makeExecResult2,
  collect: () => collect2,
  connect: () => connect15,
  exec: () => exec2,
  exists: () => exists2,
  fingerprint: () => fingerprint2,
  run: () => run2,
  sudo: () => sudo2,
  sudoExec: () => sudoExec2,
  test: () => test2
});

// src/ssh/connection.ts
var textEncoder = new TextEncoder;
var INITIAL_WINDOW = 2 * 1024 * 1024;
var MAX_PACKET = 32 * 1024;
var WINDOW_REFILL_THRESHOLD = INITIAL_WINDOW / 2;
function uint32Arg(name, n) {
  if (!Number.isInteger(n) || n < 0 || n > 4294967295)
    throw new ProtocolError2(`${name} must be an integer from 0 to 4294967295, got ${n}`, {
      protocol: "ssh"
    });
  return n;
}
function encodeTerminalModes(modes) {
  for (const name of Object.keys(modes)) {
    if (!Object.hasOwn(TerminalMode2, name))
      throw new ProtocolError2(`unknown terminal mode ${name}`, { protocol: "ssh" });
  }
  const w = new SshWriter2;
  for (const [name, opcode] of Object.entries(TerminalMode2)) {
    const value = modes[name];
    if (value !== undefined)
      w.byte(opcode).uint32(uint32Arg(name, value));
  }
  return w.byte(TTY_OP_END).bytes();
}

class SshChannel {
  localId;
  remoteId;
  conn;
  stdout;
  stderr;
  exit;
  #stdoutCtl;
  #stderrCtl;
  #stdoutDropped = false;
  #stderrDropped = false;
  #resolveExit;
  #exitState = { code: null, signal: null };
  #closed = false;
  #streamsClosed = false;
  #closeSent = false;
  sendWindow = 0;
  recvWindow = INITIAL_WINDOW;
  maxPacket = MAX_PACKET;
  #windowWaiters = [];
  #reqWaiter = null;
  constructor(localId, remoteId, conn) {
    this.localId = localId;
    this.remoteId = remoteId;
    this.conn = conn;
    const queue = {
      highWaterMark: INITIAL_WINDOW,
      size: (chunk) => chunk?.length ?? 0
    };
    this.stdout = new ReadableStream({
      start: (c) => this.#stdoutCtl = c,
      pull: () => this.#refill().catch(() => {}),
      cancel: () => {
        this.#stdoutDropped = true;
        return this.#refill().catch(() => {});
      }
    }, queue);
    this.stderr = new ReadableStream({
      start: (c) => this.#stderrCtl = c,
      pull: () => this.#refill().catch(() => {}),
      cancel: () => {
        this.#stderrDropped = true;
        return this.#refill().catch(() => {});
      }
    }, queue);
    this.exit = new Promise((r) => this.#resolveExit = r);
  }
  async _onData(data) {
    if (!this.#streamsClosed && !this.#stdoutDropped)
      this.#stdoutCtl.enqueue(data);
    this.recvWindow -= data.length;
    await this.#refill();
  }
  async _onExtended(code, data) {
    if (code === EXTENDED_DATA_STDERR && !this.#streamsClosed && !this.#stderrDropped)
      this.#stderrCtl.enqueue(data);
    this.recvWindow -= data.length;
    await this.#refill();
  }
  async#refill() {
    if (this.recvWindow > WINDOW_REFILL_THRESHOLD)
      return;
    if (!this.#streamsClosed) {
      const behind = (c, dropped) => !dropped && (c.desiredSize ?? 1) <= 0;
      if (behind(this.#stdoutCtl, this.#stdoutDropped))
        return;
      if (behind(this.#stderrCtl, this.#stderrDropped))
        return;
    }
    const add = INITIAL_WINDOW - this.recvWindow;
    this.recvWindow += add;
    await this.conn._send(new SshWriter2().byte(Msg.CHANNEL_WINDOW_ADJUST).uint32(this.remoteId).uint32(add).bytes());
  }
  _onWindowAdjust(n) {
    this.sendWindow += n;
    const waiters = this.#windowWaiters;
    this.#windowWaiters = [];
    for (const w of waiters)
      w();
  }
  _onExit(code, signal) {
    this.#exitState = { code, signal };
  }
  _onRequestReply(ok) {
    const w = this.#reqWaiter;
    this.#reqWaiter = null;
    if (w)
      w(ok);
  }
  _closeStreams() {
    if (this.#streamsClosed)
      return;
    this.#streamsClosed = true;
    try {
      this.#stdoutCtl.close();
    } catch {}
    try {
      this.#stderrCtl.close();
    } catch {}
  }
  _finalize() {
    if (this.#closed)
      return;
    this.#closed = true;
    this._closeStreams();
    this.#resolveExit(this.#exitState);
    for (const w of this.#windowWaiters.splice(0))
      w();
  }
  _fail(err) {
    if (this.#closed)
      return;
    this.#closed = true;
    this.#streamsClosed = true;
    try {
      this.#stdoutCtl.error(err);
    } catch {}
    try {
      this.#stderrCtl.error(err);
    } catch {}
    this.#resolveExit(this.#exitState);
    for (const w of this.#windowWaiters.splice(0))
      w();
  }
  #requestWriter(type, wantReply) {
    return new SshWriter2().byte(Msg.CHANNEL_REQUEST).uint32(this.remoteId).string(type).boolean(wantReply);
  }
  async#request(type, extra) {
    const reply = new Promise((r) => this.#reqWaiter = r);
    const w = this.#requestWriter(type, true);
    extra(w);
    await this.conn._send(w.bytes());
    return reply;
  }
  async exec(command) {
    if (!await this.#request("exec", (w) => w.string(command))) {
      throw new ProtocolError2(`exec request was rejected`);
    }
  }
  async shell() {
    if (!await this.#request("shell", () => {}))
      throw new ProtocolError2("shell request was rejected");
  }
  async pty(opts) {
    const term = opts.term ?? "xterm-256color";
    const cols = uint32Arg("cols", opts.cols ?? 80);
    const rows = uint32Arg("rows", opts.rows ?? 24);
    const width = uint32Arg("width", opts.width ?? 0);
    const height = uint32Arg("height", opts.height ?? 0);
    const modes = encodeTerminalModes(opts.modes ?? {});
    const ok = await this.#request("pty-req", (w) => w.string(term).uint32(cols).uint32(rows).uint32(width).uint32(height).string(modes));
    if (!ok)
      throw new ProtocolError2("pty-req request was rejected");
  }
  async resize(cols, rows, width = 0, height = 0) {
    const w = this.#requestWriter("window-change", false).uint32(uint32Arg("cols", cols)).uint32(uint32Arg("rows", rows)).uint32(uint32Arg("width", width)).uint32(uint32Arg("height", height));
    if (this.#closeSent || this.#closed)
      return;
    await this.conn._send(w.bytes());
  }
  async subsystem(name) {
    if (!await this.#request("subsystem", (w) => w.string(name))) {
      throw new ProtocolError2(`subsystem ${name} request was rejected`);
    }
  }
  async write(input) {
    const data = typeof input === "string" ? textEncoder.encode(input) : input;
    let off = 0;
    while (off < data.length) {
      while (this.sendWindow <= 0) {
        if (this.#closed)
          throw new ConnectionError2("channel closed");
        await new Promise((r) => this.#windowWaiters.push(r));
      }
      const n = Math.min(data.length - off, this.maxPacket, this.sendWindow);
      const chunk = data.subarray(off, off + n);
      await this.conn._send(new SshWriter2().byte(Msg.CHANNEL_DATA).uint32(this.remoteId).string(chunk).bytes());
      this.sendWindow -= n;
      off += n;
    }
  }
  async eof() {
    await this.conn._send(new SshWriter2().byte(Msg.CHANNEL_EOF).uint32(this.remoteId).bytes());
  }
  _markCloseSent() {
    if (this.#closeSent || this.#closed)
      return false;
    this.#closeSent = true;
    return true;
  }
  async close() {
    if (!this._markCloseSent())
      return;
    await this.conn._send(new SshWriter2().byte(Msg.CHANNEL_CLOSE).uint32(this.remoteId).bytes());
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}

class SshConnection {
  transport;
  #channels = new Map;
  #nextId = 0;
  #openWaiters = new Map;
  #keepalive;
  #unanswered = 0;
  constructor(transport) {
    this.transport = transport;
    this.#runPump();
  }
  _keepAlive(intervalMs, countMax) {
    this.#keepalive = setInterval(() => {
      if (this.#unanswered >= countMax) {
        this.#stopKeepAlive();
        this.transport.close().catch(() => {});
        return;
      }
      this.#unanswered++;
      this._send(new SshWriter2().byte(Msg.GLOBAL_REQUEST).string("keepalive@openssh.com").boolean(true).bytes()).catch(() => {});
    }, intervalMs);
  }
  #stopKeepAlive() {
    clearInterval(this.#keepalive);
    this.#keepalive = undefined;
  }
  _send(payload) {
    return this.transport.sendData(payload);
  }
  rekey() {
    return this.transport.requestRekey();
  }
  async#runPump() {
    try {
      for (;; ) {
        const p = await this.transport.read();
        await this.#dispatch(p);
      }
    } catch (err) {
      this.#stopKeepAlive();
      for (const ch of this.#channels.values())
        ch._fail(err);
      for (const w of this.#openWaiters.values())
        w(null);
      this.#openWaiters.clear();
    }
  }
  async#dispatch(p) {
    const r = new SshReader2(p);
    const type = r.byte();
    switch (type) {
      case Msg.CHANNEL_OPEN_CONFIRMATION: {
        const local = r.uint32();
        const remoteId = r.uint32();
        const window = r.uint32();
        const maxPacket = r.uint32();
        this.#openWaiters.get(local)?.({ remoteId, window, maxPacket });
        this.#openWaiters.delete(local);
        break;
      }
      case Msg.CHANNEL_OPEN_FAILURE: {
        const local = r.uint32();
        this.#openWaiters.get(local)?.(null);
        this.#openWaiters.delete(local);
        break;
      }
      case Msg.CHANNEL_DATA: {
        const ch = this.#channels.get(r.uint32());
        if (ch)
          await ch._onData(r.string());
        break;
      }
      case Msg.CHANNEL_EXTENDED_DATA: {
        const ch = this.#channels.get(r.uint32());
        const code = r.uint32();
        if (ch)
          await ch._onExtended(code, r.string());
        break;
      }
      case Msg.CHANNEL_WINDOW_ADJUST: {
        this.#channels.get(r.uint32())?._onWindowAdjust(r.uint32());
        break;
      }
      case Msg.CHANNEL_EOF: {
        this.#channels.get(r.uint32())?._closeStreams();
        break;
      }
      case Msg.CHANNEL_CLOSE: {
        const ch = this.#channels.get(r.uint32());
        if (ch) {
          if (ch._markCloseSent()) {
            await this.transport.send(new SshWriter2().byte(Msg.CHANNEL_CLOSE).uint32(ch.remoteId).bytes()).catch(() => {});
          }
          ch._finalize();
          this.#channels.delete(ch.localId);
        }
        break;
      }
      case Msg.CHANNEL_REQUEST: {
        const ch = this.#channels.get(r.uint32());
        const req = r.stringUtf8();
        r.boolean();
        if (ch && req === "exit-status")
          ch._onExit(r.uint32(), null);
        else if (ch && req === "exit-signal")
          ch._onExit(null, r.stringUtf8());
        break;
      }
      case Msg.CHANNEL_SUCCESS:
        this.#channels.get(r.uint32())?._onRequestReply(true);
        break;
      case Msg.CHANNEL_FAILURE:
        this.#channels.get(r.uint32())?._onRequestReply(false);
        break;
      case Msg.GLOBAL_REQUEST:
        await this.transport.send(new SshWriter2().byte(Msg.REQUEST_FAILURE).bytes());
        break;
      case Msg.REQUEST_SUCCESS:
      case Msg.REQUEST_FAILURE:
        this.#unanswered = 0;
        break;
      default:
        break;
    }
  }
  async#openChannel(type, extra) {
    const localId = this.#nextId++;
    const opened = new Promise((r) => this.#openWaiters.set(localId, r));
    const w = new SshWriter2().byte(Msg.CHANNEL_OPEN).string(type).uint32(localId).uint32(INITIAL_WINDOW).uint32(MAX_PACKET);
    extra?.(w);
    await this.transport.send(w.bytes());
    const result = await opened;
    if (!result)
      throw new ConnectionError2(`channel open (${type}) was refused`, { protocol: "ssh" });
    const ch = new SshChannel(localId, result.remoteId, this);
    ch.sendWindow = result.window;
    ch.maxPacket = result.maxPacket;
    this.#channels.set(localId, ch);
    return ch;
  }
  openSession() {
    return this.#openChannel("session");
  }
  openDirectTcpip(host, port, originIp = "127.0.0.1", originPort = 0) {
    return this.#openChannel("direct-tcpip", (w) => w.string(host).uint32(port).string(originIp).uint32(originPort));
  }
  close() {
    return this.transport.close();
  }
}

// src/ssh/shell-quote.ts
function shellQuote(arg) {
  return `'${arg.replace(/'/g, `'\\''`)}'`;
}
function assertSafeDeletePath(path) {
  const trimmed = path.trim();
  if (trimmed === "")
    throw new ProtocolError2("refusing to delete an empty path", { protocol: "ssh" });
  if (trimmed === "/" || trimmed === "~" || trimmed === "." || trimmed === "..")
    throw new ProtocolError2(`refusing to delete a dangerous path: ${trimmed}`, {
      protocol: "ssh"
    });
}

// src/ssh/transport/identification.ts
var encoder = new TextEncoder;
async function sendIdentification(writer) {
  await writer.writeLine(CLIENT_IDENTIFICATION);
  return encoder.encode(CLIENT_IDENTIFICATION);
}
async function readIdentification(reader) {
  for (let i = 0;i < 50; i++) {
    const line = await reader.readLine(15000);
    if (line.startsWith("SSH-")) {
      if (!line.startsWith("SSH-2.0") && !line.startsWith("SSH-1.99")) {
        throw new ProtocolError2(`unsupported SSH protocol version: ${line}`);
      }
      return encoder.encode(line);
    }
  }
  throw new ProtocolError2("no SSH identification string received");
}

// src/ssh/transport/transport.ts
var DEFAULT_REKEY_BYTES = 1 << 30;

class SshTransport {
  socket;
  #reader;
  #writer;
  #tx = new NoneCipher;
  #rx = new NoneCipher;
  #txSeq = 0;
  #rxSeq = 0;
  #opts = {};
  #vClient = new Uint8Array(0);
  #vServer = new Uint8Array(0);
  #installed = false;
  #bytesSinceKex = 0;
  #rekey = null;
  #rekeyGate = null;
  #writeChain = Promise.resolve();
  rekeyThresholdBytes = DEFAULT_REKEY_BYTES;
  sessionId;
  constructor(socket) {
    this.socket = socket;
    this.#reader = socket.reader;
    this.#writer = socket.writer;
  }
  send(payload) {
    const task = this.#writeChain.then(async () => {
      await this.#writer.write(await this.#tx.seal(this.#txSeq, payload));
      this.#txSeq = this.#txSeq + 1 >>> 0;
      this.#account(payload.length);
    });
    this.#writeChain = task.catch(() => {});
    return task;
  }
  async sendData(payload) {
    if (this.#rekeyGate)
      await this.#rekeyGate;
    return this.send(payload);
  }
  async#readRaw() {
    for (;; ) {
      const payload = await this.#rx.open(this.#rxSeq, this.#reader);
      this.#rxSeq = this.#rxSeq + 1 >>> 0;
      this.#account(payload.length);
      const type = payload[0];
      if (type === Msg.IGNORE || type === Msg.DEBUG)
        continue;
      if (type === Msg.DISCONNECT) {
        const r = new SshReader2(payload);
        r.byte();
        throw new ConnectionError2(`server disconnected (${r.uint32()}): ${r.stringUtf8()}`, {
          protocol: "ssh"
        });
      }
      return payload;
    }
  }
  async read() {
    for (;; ) {
      const p = await this.#readRaw();
      if (p[0] === Msg.KEXINIT) {
        await this.#doRekey(p);
        continue;
      }
      return p;
    }
  }
  async#expect(type) {
    for (;; ) {
      const p = await this.#readRaw();
      if (p[0] === type)
        return p;
      if (p[0] === Msg.GLOBAL_REQUEST) {
        await this.send(new SshWriter2().byte(Msg.REQUEST_FAILURE).bytes());
        continue;
      }
      if (p[0] === Msg.UNIMPLEMENTED)
        continue;
      throw new ProtocolError2(`expected SSH message ${type}, got ${p[0]}`);
    }
  }
  async handshake(opts = {}) {
    this.#opts = opts;
    this.#vClient = await sendIdentification(this.#writer);
    this.#vServer = await readIdentification(this.#reader);
    const iClient = buildKexInit2(opts.algorithms);
    await this.send(iClient);
    const iServer = await this.#expect(Msg.KEXINIT);
    await this.#completeKex(iClient, iServer, true);
  }
  async#completeKex(iClient, iServer, initial) {
    const neg = negotiate2(parseKexInit2(iServer), this.#opts.algorithms);
    const kex = await createKex2(neg.kex);
    await this.send(new SshWriter2().byte(Msg.KEX_ECDH_INIT).string(kex.publicKey).bytes());
    const reply = new SshReader2(await this.#expect(Msg.KEX_ECDH_REPLY));
    reply.byte();
    const hostKey = reply.string();
    const qServer = reply.string();
    const signature = reply.string();
    const sharedSecret = await kex.deriveSecret(qServer);
    const h = await computeExchangeHash2(kex.hash, {
      vClient: this.#vClient,
      vServer: this.#vServer,
      iClient,
      iServer,
      hostKey,
      qClient: kex.publicKey,
      qServer,
      sharedSecret
    });
    if (!await verifyHostSignature2(neg.hostKey, hostKey, signature, h)) {
      throw new ProtocolError2("server host key signature verification failed");
    }
    if (initial) {
      this.sessionId = h;
      if (this.#opts.hostKey && !await this.#opts.hostKey.verify(neg.hostKey, hostKey)) {
        throw new ConnectionError2("host key rejected by verifier", { protocol: "ssh" });
      }
    }
    await this.send(new SshWriter2().byte(Msg.NEWKEYS).bytes());
    await this.#expect(Msg.NEWKEYS);
    const keysC2S = await deriveSessionKeys2(kex.hash, sharedSecret, h, this.sessionId, cipherSizes2(neg.cipherC2S, neg.macC2S));
    const keysS2C = await deriveSessionKeys2(kex.hash, sharedSecret, h, this.sessionId, cipherSizes2(neg.cipherS2C, neg.macS2C));
    this.#tx = await createPacketCipher2(neg.cipherC2S, neg.macC2S, keysC2S.c2s);
    this.#rx = await createPacketCipher2(neg.cipherS2C, neg.macS2C, keysS2C.s2c);
    this.#installed = true;
    this.#bytesSinceKex = 0;
  }
  #account(n) {
    if (!this.#installed)
      return;
    this.#bytesSinceKex += n;
    if (this.rekeyThresholdBytes > 0 && this.#bytesSinceKex > this.rekeyThresholdBytes && !this.#rekey) {
      this.#bytesSinceKex = 0;
      this.requestRekey().catch(() => {});
    }
  }
  #beginRekey() {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => {
      resolve = res;
      reject = rej;
    });
    const rekey = {
      ourKexInit: buildKexInit2(this.#opts.algorithms),
      sent: false,
      promise,
      resolve,
      reject
    };
    this.#rekey = rekey;
    this.#rekeyGate = promise;
    return rekey;
  }
  requestRekey() {
    const rekey = this.#rekey ?? this.#beginRekey();
    if (!rekey.sent) {
      rekey.sent = true;
      this.send(rekey.ourKexInit).catch((e) => this.#finishRekey(rekey, e));
    }
    return rekey.promise;
  }
  #finishRekey(rekey, err) {
    if (this.#rekey !== rekey)
      return;
    this.#rekey = null;
    this.#rekeyGate = null;
    if (err)
      rekey.reject(err);
    else
      rekey.resolve();
  }
  async#doRekey(serverKexInit) {
    const rekey = this.#rekey ?? this.#beginRekey();
    if (!rekey.sent) {
      rekey.sent = true;
      await this.send(rekey.ourKexInit);
    }
    try {
      await this.#completeKex(rekey.ourKexInit, serverKexInit, false);
      this.#finishRekey(rekey);
    } catch (err) {
      this.#finishRekey(rekey, err);
      throw err;
    }
  }
  close() {
    return this.socket.close();
  }
}
// src/ssh/sudo.ts
async function sudo2(session, command, opts) {
  const ch = await session.execStream(`sudo -S -p '' ${command}`);
  await ch.write(new TextEncoder().encode(opts.password + `
`));
  await ch.eof();
  const [stdout, stderr] = await Promise.all([collect2(ch.stdout), collect2(ch.stderr)]);
  const { code } = await ch.exit;
  await ch.close().catch(() => {});
  return _makeExecResult2(stdout, stderr, code ?? 0);
}
async function sudoExec2(opts) {
  const password = opts.sudoPassword ?? opts.password;
  if (password === undefined)
    throw new ProtocolError2("sudoExec requires a sudo password: set sudoPassword or password", {
      protocol: "ssh"
    });
  const session = await connect15(opts);
  try {
    return await sudo2(session, opts.command, { password });
  } finally {
    await session.close().catch(() => {});
  }
}

// src/ssh/index.ts
var textDecoder = new TextDecoder;
var textEncoder2 = new TextEncoder;
function splitLines(text) {
  if (text.length === 0)
    return [];
  const lines = text.split(/\r?\n/);
  if (lines[lines.length - 1] === "")
    lines.pop();
  return lines;
}
function _makeExecResult2(stdout, stderr, code) {
  const stdoutText = textDecoder.decode(stdout);
  const stderrText = textDecoder.decode(stderr);
  const lines = splitLines(stdoutText);
  return {
    stdout,
    stderr,
    code,
    stdoutText,
    stderrText,
    lines: () => lines.slice(),
    firstLine: () => lines[0] ?? "",
    lastLine: () => lines[lines.length - 1] ?? "",
    lineAt: (index) => lines.at(index),
    firstLines: (n) => lines.slice(0, Math.max(0, n)),
    lastLines: (n) => n <= 0 ? [] : lines.slice(-n)
  };
}
async function collect2(stream) {
  const reader = stream.getReader();
  const chunks = [];
  for (;; ) {
    const { value, done } = await reader.read();
    if (done)
      break;
    if (value)
      chunks.push(value);
  }
  return concatBytes2(...chunks);
}
async function fingerprint2(key) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", key));
  return `SHA256:${toBase642(digest, { pad: false })}`;
}

class Session2 {
  conn;
  constructor(conn) {
    this.conn = conn;
  }
  async exec(command) {
    const ch = await this.conn.openSession();
    await ch.exec(command);
    const [stdout, stderr] = await Promise.all([collect2(ch.stdout), collect2(ch.stderr)]);
    const { code } = await ch.exit;
    await ch.close().catch(() => {});
    return _makeExecResult2(stdout, stderr, code ?? 0);
  }
  async shell(opts) {
    const ch = await this.conn.openSession();
    if (opts?.pty)
      await ch.pty(opts.pty === true ? {} : opts.pty);
    await ch.shell();
    return ch;
  }
  async execStream(command, opts) {
    const ch = await this.conn.openSession();
    if (opts?.pty)
      await ch.pty(opts.pty === true ? {} : opts.pty);
    await ch.exec(command);
    return ch;
  }
  rekey() {
    return this.conn.rekey();
  }
  async run(command, opts) {
    const { stdout, stderr, code } = await this.exec(command);
    if (code !== 0) {
      const err = textDecoder.decode(stderr).trim();
      throw new ProtocolError2(`command exited ${code}: ${command}${err ? ` - ${err}` : ""}`, {
        protocol: "ssh"
      });
    }
    const out = textDecoder.decode(stdout);
    return opts?.trim === false ? out : out.trim();
  }
  async test(command) {
    const { code } = await this.exec(command);
    return code === 0;
  }
  exists(path) {
    return this.test(`test -e ${shellQuote(path)}`);
  }
  async mkdirp(path, opts) {
    const mode = opts?.mode !== undefined ? ` -m ${opts.mode.toString(8)}` : "";
    await this.run(`mkdir -p${mode} ${shellQuote(path)}`);
  }
  async rm(path, opts) {
    const paths = Array.isArray(path) ? path : [path];
    for (const p of paths)
      assertSafeDeletePath(p);
    const flags = `${opts?.recursive ? " -r" : ""}${opts?.force ? " -f" : ""}`;
    const quoted = paths.map(shellQuote).join(" ");
    await this.run(`rm${flags} -- ${quoted}`);
  }
  async chmod(path, mode, opts) {
    const paths = Array.isArray(path) ? path : [path];
    const m = typeof mode === "number" ? mode.toString(8) : mode;
    const flags = opts?.recursive ? " -R" : "";
    const quoted = paths.map(shellQuote).join(" ");
    await this.run(`chmod${flags} ${m} -- ${quoted}`);
  }
  async stat(path) {
    const q = shellQuote(path);
    const out = await this.run(`stat -c 'g %s %f %Y %F' ${q} 2>/dev/null || stat -f 'b %z %p %m %HT' ${q}`);
    const parts = out.split(/\s+/);
    const size = Number(parts[1]);
    const mode = parseInt(parts[2] ?? "", parts[0] === "b" ? 8 : 16);
    const mtime = Number(parts[3]);
    const type = parts.slice(4).join(" ").toLowerCase();
    return {
      size,
      mode,
      mtime,
      isDirectory: type === "directory",
      isSymlink: type.includes("symbolic link")
    };
  }
  async df(path) {
    const arg = path !== undefined ? ` ${shellQuote(path)}` : "";
    const out = await this.run(`df -Pk${arg}`);
    const lines = out.split(`
`).filter((l) => l.trim() !== "");
    return lines.slice(1).map((line) => {
      const c = line.split(/\s+/);
      return {
        filesystem: c[0] ?? "",
        sizeKb: Number(c[1]),
        usedKb: Number(c[2]),
        availKb: Number(c[3]),
        usePercent: Number((c[4] ?? "").replace("%", "")),
        mountedOn: c.slice(5).join(" ")
      };
    });
  }
  async which(name) {
    const { stdout, code } = await this.exec(`command -v ${shellQuote(name)}`);
    if (code !== 0)
      return null;
    return textDecoder.decode(stdout).trim();
  }
  readTextFile(path) {
    return this.run(`cat -- ${shellQuote(path)}`, { trim: false });
  }
  async writeTextFile(path, content, opts) {
    const redirect = opts?.append ? ">>" : ">";
    const ch = await this.execStream(`cat ${redirect} ${shellQuote(path)}`);
    try {
      await ch.write(textEncoder2.encode(content));
      await ch.eof();
      const { code } = await ch.exit;
      if (code !== 0 && code !== null)
        throw new ProtocolError2(`writeTextFile exited ${code}: ${path}`, {
          protocol: "ssh"
        });
    } finally {
      await ch.close().catch(() => {});
    }
  }
  async spawnDetached(command, opts) {
    const out = opts?.stdout ?? "/dev/null";
    const err = opts?.stderr ?? "/dev/null";
    await this.run(`nohup sh -c ${shellQuote(command)} >${out} 2>${err} </dev/null &`);
  }
  async subsystem(name) {
    const ch = await this.conn.openSession();
    await ch.subsystem(name);
    return ch;
  }
  forwardOut(host, port) {
    return this.conn.openDirectTcpip(host, port);
  }
  close() {
    return this.conn.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
async function connect15(opts) {
  const socket = await connect21({
    hostname: opts.hostname,
    port: opts.port ?? 22,
    tls: "off",
    connectTimeoutMs: opts.timeoutMs
  });
  const transport = new SshTransport(socket);
  if (opts.rekeyThresholdBytes !== undefined)
    transport.rekeyThresholdBytes = opts.rekeyThresholdBytes;
  try {
    await transport.handshake({ algorithms: opts.algorithms, hostKey: opts.hostKey });
    await authenticate3(transport, {
      username: opts.username,
      password: opts.password,
      privateKey: opts.privateKey,
      onKeyboardInteractive: opts.onKeyboardInteractive
    });
  } catch (err) {
    await transport.close().catch(() => {});
    throw err;
  }
  const connection = new SshConnection(transport);
  if (opts.keepaliveIntervalMs && opts.keepaliveIntervalMs > 0)
    connection._keepAlive(opts.keepaliveIntervalMs, opts.keepaliveCountMax ?? 3);
  return new Session2(connection);
}
async function exec2(opts) {
  const session = await connect15(opts);
  try {
    return await session.exec(opts.command);
  } finally {
    await session.close().catch(() => {});
  }
}
async function run2(opts) {
  const session = await connect15(opts);
  try {
    return await session.run(opts.command, { trim: opts.trim });
  } finally {
    await session.close().catch(() => {});
  }
}
async function test2(opts) {
  const session = await connect15(opts);
  try {
    return await session.test(opts.command);
  } finally {
    await session.close().catch(() => {});
  }
}
async function exists2(opts) {
  const session = await connect15(opts);
  try {
    return await session.exists(opts.path);
  } finally {
    await session.close().catch(() => {});
  }
}

export { sudo2, sudoExec2, _makeExecResult2, collect2, fingerprint2, Session2, connect15, exec2, run2, test2, exists2, exports_ssh };

//# debugId=5F968E97EDBA961E64756E2164756E21
//# sourceMappingURL=chunk-6tjvrxb7.js.map
