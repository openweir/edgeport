import {
  ProtocolError2
} from "./chunk-zmfftet9.js";

// src/wire.ts
var textEncoder = new TextEncoder;
var textDecoder = new TextDecoder;
function toMpintBody2(magnitude) {
  let start = 0;
  while (start < magnitude.length && magnitude[start] === 0)
    start++;
  const trimmed = magnitude.subarray(start);
  if (trimmed.length === 0)
    return new Uint8Array(0);
  if ((trimmed[0] & 128) !== 0) {
    const out = new Uint8Array(trimmed.length + 1);
    out.set(trimmed, 1);
    return out;
  }
  return trimmed.slice();
}

class SshWriter2 {
  #chunks = [];
  #length = 0;
  #push(chunk) {
    this.#chunks.push(chunk);
    this.#length += chunk.length;
    return this;
  }
  byte(n) {
    return this.#push(new Uint8Array([n & 255]));
  }
  boolean(b) {
    return this.#push(new Uint8Array([b ? 1 : 0]));
  }
  uint32(n) {
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, n >>> 0, false);
    return this.#push(b);
  }
  uint64(n) {
    const b = new Uint8Array(8);
    new DataView(b.buffer).setBigUint64(0, BigInt(n), false);
    return this.#push(b);
  }
  raw(bytes) {
    return this.#push(bytes.slice());
  }
  string(value) {
    const bytes = typeof value === "string" ? textEncoder.encode(value) : value;
    this.uint32(bytes.length);
    return this.#push(bytes.slice());
  }
  mpint(magnitude) {
    return this.string(toMpintBody2(magnitude));
  }
  nameList(names) {
    return this.string(names.join(","));
  }
  bytes() {
    const out = new Uint8Array(this.#length);
    let off = 0;
    for (const c of this.#chunks) {
      out.set(c, off);
      off += c.length;
    }
    return out;
  }
}

class SshReader2 {
  #buf;
  #view;
  #off;
  constructor(buf) {
    this.#buf = buf;
    this.#view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    this.#off = 0;
  }
  get remaining() {
    return this.#buf.length - this.#off;
  }
  #need(n) {
    if (this.#off + n > this.#buf.length) {
      throw new ProtocolError2(`ssh wire: tried to read ${n} bytes with ${this.remaining} left`);
    }
  }
  byte() {
    this.#need(1);
    return this.#buf[this.#off++];
  }
  boolean() {
    return this.byte() !== 0;
  }
  uint32() {
    this.#need(4);
    const n = this.#view.getUint32(this.#off, false);
    this.#off += 4;
    return n;
  }
  uint64() {
    this.#need(8);
    const n = this.#view.getBigUint64(this.#off, false);
    this.#off += 8;
    return n;
  }
  raw(n) {
    this.#need(n);
    const out = this.#buf.slice(this.#off, this.#off + n);
    this.#off += n;
    return out;
  }
  string() {
    const len = this.uint32();
    return this.raw(len);
  }
  stringUtf8() {
    return textDecoder.decode(this.string());
  }
  mpint() {
    return this.string();
  }
  mpintBigInt() {
    const body = this.string();
    let n = 0n;
    for (const b of body)
      n = n << 8n | BigInt(b);
    return n;
  }
  nameList() {
    const s = textDecoder.decode(this.string());
    return s.length === 0 ? [] : s.split(",");
  }
}

export { toMpintBody2, SshWriter2, SshReader2 };

//# debugId=333B7DA4413648F864756E2164756E21
//# sourceMappingURL=chunk-fpgcaa8a.js.map
