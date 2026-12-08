import {
  SshWriter2,
  SshReader2
} from "./chunk-fpgcaa8a.js";
import {
  connect15
} from "./chunk-6tjvrxb7.js";
import {
  concatBytes2
} from "./chunk-085ssnfh.js";
import {
  StreamFramedReader2
} from "./chunk-29h58yw2.js";
import {
  __export,
  __using,
  __callDispose
} from "./chunk-q4b9w8ze.js";
import {
  ConnectionError2,
  ProtocolError2
} from "./chunk-zmfftet9.js";

// src/sftp/index.ts
var exports_sftp = {};
__export(exports_sftp, {
  Attr: () => Attr2,
  PFlags: () => PFlags2,
  Pkt: () => Pkt2,
  Status: () => Status2,
  _sessionOverChannel: () => _sessionOverChannel2,
  connect: () => connect14,
  getFile: () => getFile3,
  putFile: () => putFile3
});
var Pkt2 = {
  INIT: 1,
  VERSION: 2,
  OPEN: 3,
  CLOSE: 4,
  READ: 5,
  WRITE: 6,
  SETSTAT: 9,
  OPENDIR: 11,
  READDIR: 12,
  REMOVE: 13,
  MKDIR: 14,
  RMDIR: 15,
  REALPATH: 16,
  STAT: 17,
  RENAME: 18,
  STATUS: 101,
  HANDLE: 102,
  DATA: 103,
  NAME: 104,
  ATTRS: 105
};
var PFlags2 = { READ: 1, WRITE: 2, CREAT: 8, TRUNC: 16 };
var Status2 = { OK: 0, EOF: 1, NO_SUCH_FILE: 2, FAILURE: 4 };
var Attr2 = {
  SIZE: 1,
  UIDGID: 2,
  PERMISSIONS: 4,
  ACMODTIME: 8
};
var READ_CHUNK = 32 * 1024;
function isStatus(err, code) {
  return err instanceof ProtocolError2 && err.sftpStatus === code;
}
function isProtocolStatus(err) {
  return err instanceof ProtocolError2 && typeof err.sftpStatus === "number";
}
function parseAttrs(r) {
  const flags = r.uint32();
  const attrs = { isDirectory: false };
  if (flags & 1)
    attrs.size = Number(r.uint64());
  if (flags & 2) {
    attrs.uid = r.uint32();
    attrs.gid = r.uint32();
  }
  if (flags & 4) {
    attrs.permissions = r.uint32();
    attrs.isDirectory = (attrs.permissions & 61440) === 16384;
  }
  if (flags & 8) {
    attrs.atime = r.uint32();
    attrs.mtime = r.uint32();
  }
  if (flags & 2147483648) {
    const count = r.uint32();
    for (let i = 0;i < count; i++) {
      r.string();
      r.string();
    }
  }
  return attrs;
}

class Sftp {
  channel;
  ownedSession;
  #reader;
  #nextId = 1;
  #pending = new Map;
  #versionWaiter;
  constructor(channel, ownedSession) {
    this.channel = channel;
    this.ownedSession = ownedSession;
    this.#reader = new StreamFramedReader2(channel.stdout);
    this.#pump().catch(() => {});
  }
  async init() {
    await this.#sendRaw(new SshWriter2().byte(Pkt2.INIT).uint32(3).bytes());
    const version = await new Promise((resolve, reject) => this.#versionWaiter = { resolve, reject });
    if (version < 3)
      throw new ProtocolError2(`server SFTP version ${version} < 3`);
  }
  async#pump() {
    try {
      for (;; ) {
        const len = new DataView((await this.#reader.readN(4)).buffer).getUint32(0, false);
        const r = new SshReader2(await this.#reader.readN(len));
        const type = r.byte();
        if (type === Pkt2.VERSION) {
          this.#versionWaiter?.resolve(r.uint32());
          this.#versionWaiter = undefined;
          continue;
        }
        const id = r.uint32();
        const waiter = this.#pending.get(id);
        if (waiter) {
          this.#pending.delete(id);
          waiter.resolve({ type, r });
        }
      }
    } catch (err) {
      this.#versionWaiter?.reject(err);
      for (const w of this.#pending.values())
        w.reject(err);
      this.#pending.clear();
    }
  }
  #sendRaw(body) {
    const len = new Uint8Array(4);
    new DataView(len.buffer).setUint32(0, body.length, false);
    return this.channel.write(concatBytes2(len, body));
  }
  #request(build) {
    const id = this.#nextId++;
    const w = new SshWriter2;
    build(w, id);
    return new Promise((resolve, reject) => {
      this.#pending.set(id, { resolve, reject });
      this.#sendRaw(w.bytes()).catch(reject);
    });
  }
  #expectStatus({ type, r }, allowEof = false) {
    if (type !== Pkt2.STATUS)
      throw new ProtocolError2(`expected SFTP STATUS, got type ${type}`);
    const code = r.uint32();
    const msg = r.stringUtf8();
    if (code === Status2.OK || allowEof && code === Status2.EOF)
      return code;
    const err = new ProtocolError2(`sftp error ${code}: ${msg || "operation failed"}`);
    err.sftpStatus = code;
    throw err;
  }
  async#open(path, pflags) {
    const res = await this.#request((w, id) => w.byte(Pkt2.OPEN).uint32(id).string(path).uint32(pflags).uint32(0));
    if (res.type === Pkt2.HANDLE)
      return res.r.string();
    this.#expectStatus(res);
    throw new ProtocolError2(`unexpected reply ${res.type} to OPEN`);
  }
  async#closeHandle(handle) {
    await this.#request((w, id) => w.byte(Pkt2.CLOSE).uint32(id).string(handle)).catch(() => {});
  }
  async stat(path) {
    const res = await this.#request((w, id) => w.byte(Pkt2.STAT).uint32(id).string(path));
    if (res.type !== Pkt2.ATTRS) {
      this.#expectStatus(res);
      throw new ProtocolError2("stat returned no attributes");
    }
    return parseAttrs(res.r);
  }
  async list(path) {
    const opened = await this.#request((w, id) => w.byte(Pkt2.OPENDIR).uint32(id).string(path));
    if (opened.type !== Pkt2.HANDLE) {
      this.#expectStatus(opened);
      throw new ProtocolError2("opendir returned no handle");
    }
    const handle = opened.r.string();
    const entries = [];
    try {
      for (;; ) {
        const res = await this.#request((w, id) => w.byte(Pkt2.READDIR).uint32(id).string(handle));
        if (res.type === Pkt2.STATUS)
          break;
        if (res.type !== Pkt2.NAME)
          throw new ProtocolError2(`unexpected READDIR reply ${res.type}`);
        const count = res.r.uint32();
        for (let i = 0;i < count; i++) {
          entries.push({
            filename: res.r.stringUtf8(),
            longname: res.r.stringUtf8(),
            attrs: parseAttrs(res.r)
          });
        }
      }
    } finally {
      await this.#closeHandle(handle);
    }
    return entries;
  }
  async readFile(path) {
    const handle = await this.#open(path, PFlags2.READ);
    const chunks = [];
    let offset = 0;
    try {
      for (;; ) {
        const res = await this.#request((w, id) => w.byte(Pkt2.READ).uint32(id).string(handle).uint64(BigInt(offset)).uint32(READ_CHUNK));
        if (res.type === Pkt2.STATUS) {
          this.#expectStatus(res, true);
          break;
        }
        if (res.type !== Pkt2.DATA)
          throw new ProtocolError2(`unexpected READ reply ${res.type}`);
        const data = res.r.string();
        chunks.push(data);
        offset += data.length;
      }
    } finally {
      await this.#closeHandle(handle);
    }
    return concatBytes2(...chunks);
  }
  async writeFile(path, data, opts) {
    const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
    const start = opts?.offset ?? 0;
    const flags = start > 0 ? PFlags2.WRITE | PFlags2.CREAT : PFlags2.WRITE | PFlags2.CREAT | PFlags2.TRUNC;
    const handle = await this.#open(path, flags);
    try {
      let o = 0;
      while (o < bytes.length) {
        const chunk = bytes.subarray(o, o + READ_CHUNK);
        this.#expectStatus(await this.#request((w, id) => w.byte(Pkt2.WRITE).uint32(id).string(handle).uint64(BigInt(start + o)).string(chunk)));
        o += chunk.length;
      }
    } finally {
      await this.#closeHandle(handle);
    }
  }
  createReadStream(path) {
    let handle = null;
    let opening = null;
    let offset = 0;
    const self = this;
    return new ReadableStream({
      async pull(controller) {
        if (!handle)
          handle = await (opening ??= self.#open(path, PFlags2.READ));
        const res = await self.#request((w, id) => w.byte(Pkt2.READ).uint32(id).string(handle).uint64(BigInt(offset)).uint32(READ_CHUNK));
        if (res.type === Pkt2.STATUS) {
          self.#expectStatus(res, true);
          if (handle)
            await self.#closeHandle(handle);
          controller.close();
          return;
        }
        const data = res.r.string();
        offset += data.length;
        controller.enqueue(data);
      },
      async cancel() {
        if (handle)
          await self.#closeHandle(handle);
      }
    });
  }
  createWriteStream(path, opts) {
    let handle = null;
    let opening = null;
    let offset = opts?.offset ?? 0;
    const flags = offset > 0 ? PFlags2.WRITE | PFlags2.CREAT : PFlags2.WRITE | PFlags2.CREAT | PFlags2.TRUNC;
    const self = this;
    return new WritableStream({
      async write(chunk) {
        if (!handle)
          handle = await (opening ??= self.#open(path, flags));
        let o = 0;
        while (o < chunk.length) {
          const part = chunk.subarray(o, o + READ_CHUNK);
          self.#expectStatus(await self.#request((w, id) => w.byte(Pkt2.WRITE).uint32(id).string(handle).uint64(BigInt(offset)).string(part)));
          offset += part.length;
          o += part.length;
        }
      },
      async close() {
        if (handle)
          await self.#closeHandle(handle);
      }
    });
  }
  async mkdir(path) {
    this.#expectStatus(await this.#request((w, id) => w.byte(Pkt2.MKDIR).uint32(id).string(path).uint32(0)));
  }
  async remove(path) {
    this.#expectStatus(await this.#request((w, id) => w.byte(Pkt2.REMOVE).uint32(id).string(path)));
  }
  async rename(from, to) {
    this.#expectStatus(await this.#request((w, id) => w.byte(Pkt2.RENAME).uint32(id).string(from).string(to)));
  }
  async realpath(path) {
    const res = await this.#request((w, id) => w.byte(Pkt2.REALPATH).uint32(id).string(path));
    if (res.type !== Pkt2.NAME) {
      this.#expectStatus(res);
      throw new ProtocolError2("realpath returned no name");
    }
    res.r.uint32();
    return res.r.stringUtf8();
  }
  async exists(path) {
    try {
      await this.stat(path);
      return true;
    } catch (err) {
      if (isStatus(err, Status2.NO_SUCH_FILE))
        return false;
      throw err;
    }
  }
  async ensureDir(path) {
    const leading = path.startsWith("/") ? "/" : "";
    const segments = path.split("/").filter((s) => s.length > 0);
    let cur = leading;
    for (const seg of segments) {
      cur = cur === "/" || cur === "" ? cur + seg : cur + "/" + seg;
      try {
        await this.mkdir(cur);
      } catch (err) {
        if (!isProtocolStatus(err))
          throw err;
      }
    }
    const attrs = await this.stat(path);
    if (!attrs.isDirectory)
      throw new ProtocolError2(`ensureDir: ${path} exists but is not a directory`);
  }
  async readText(path) {
    return new TextDecoder().decode(await this.readFile(path));
  }
  async writeText(path, content, opts) {
    await this.writeFile(path, content, opts);
  }
  async readJson(path) {
    const text = new TextDecoder().decode(await this.readFile(path));
    try {
      return JSON.parse(text);
    } catch (err) {
      throw new ProtocolError2(`readJson: ${path} is not valid JSON`, {
        protocol: "sftp",
        cause: err
      });
    }
  }
  async writeJson(path, value, opts) {
    const text = JSON.stringify(value, null, opts?.space);
    await this.writeFile(path, new TextEncoder().encode(text));
  }
  async rmdir(path) {
    this.#expectStatus(await this.#request((w, id) => w.byte(Pkt2.RMDIR).uint32(id).string(path)));
  }
  async removeAll(path, opts) {
    if (path === "" || path === "/")
      throw new ProtocolError2(`removeAll: refusing to remove ${path || "(empty path)"}`);
    let entries;
    try {
      entries = await this.list(path);
    } catch (err) {
      if (opts?.ignoreMissing && isStatus(err, Status2.NO_SUCH_FILE))
        return;
      throw err;
    }
    for (const e of entries) {
      if (e.filename === "." || e.filename === "..")
        continue;
      const child = path.endsWith("/") ? path + e.filename : path + "/" + e.filename;
      if (e.attrs.isDirectory)
        await this.removeAll(child, opts);
      else
        await this.remove(child);
    }
    await this.rmdir(path);
  }
  async removeMany(paths, opts) {
    for (const p of paths) {
      try {
        await this.remove(p);
      } catch (err) {
        if (opts?.ignoreMissing && isStatus(err, Status2.NO_SUCH_FILE))
          continue;
        throw err;
      }
    }
  }
  async chmod(path, mode) {
    this.#expectStatus(await this.#request((w, id) => w.byte(Pkt2.SETSTAT).uint32(id).string(path).uint32(Attr2.PERMISSIONS).uint32(mode >>> 0)));
  }
  async close() {
    await this.channel.close().catch(() => {});
    if (this.ownedSession)
      await this.ownedSession.close().catch(() => {});
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
async function connect14(opts) {
  const ownsSession = !("session" in opts);
  const session = "session" in opts ? opts.session : await connect15(opts);
  let channel;
  try {
    channel = await session.subsystem("sftp");
  } catch (err) {
    if (ownsSession)
      await session.close().catch(() => {});
    throw new ConnectionError2("failed to start the sftp subsystem", {
      protocol: "sftp",
      cause: err
    });
  }
  const sftp = new Sftp(channel, ownsSession ? session : undefined);
  await sftp.init();
  return sftp;
}
async function getFile3(opts) {
  let __stack = [];
  try {
    const sftp = __using(__stack, await connect14(opts), 1);
    return await sftp.readFile(opts.path);
  } catch (_catch) {
    var _err = _catch, _hasErr = 1;
  } finally {
    var _promise = __callDispose(__stack, _err, _hasErr);
    _promise && await _promise;
  }
}
async function putFile3(opts) {
  let __stack = [];
  try {
    const sftp = __using(__stack, await connect14(opts), 1);
    await sftp.writeFile(opts.path, opts.data);
  } catch (_catch) {
    var _err = _catch, _hasErr = 1;
  } finally {
    var _promise = __callDispose(__stack, _err, _hasErr);
    _promise && await _promise;
  }
}
async function _sessionOverChannel2(channel) {
  const sftp = new Sftp(channel);
  await sftp.init();
  return sftp;
}

export { Pkt2, PFlags2, Status2, Attr2, connect14, getFile3, putFile3, _sessionOverChannel2, exports_sftp };

//# debugId=27A330C1B9BCAA1764756E2164756E21
//# sourceMappingURL=chunk-jhe6kybh.js.map
