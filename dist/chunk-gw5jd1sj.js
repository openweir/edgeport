import {
  hmac2,
  concatBytes2,
  randomBytes2,
  timingSafeEqual2
} from "./chunk-085ssnfh.js";
import {
  ProtocolError2
} from "./chunk-zmfftet9.js";

// src/crypto/cipher.ts
import { poly1305 } from "@noble/ciphers/_poly1305.js";
import { chacha20orig } from "@noble/ciphers/chacha.js";

// src/crypto/packet.ts
var MAX_PACKET_LENGTH = 1024 * 1024;
function buildPaddedBody(payload, blockSize, countLengthField) {
  const base = (countLengthField ? 4 : 0) + 1 + payload.length;
  let pad = blockSize - base % blockSize;
  if (pad < 4)
    pad += blockSize;
  const body = new Uint8Array(1 + payload.length + pad);
  body[0] = pad;
  body.set(payload, 1);
  body.set(randomBytes2(pad), 1 + payload.length);
  return body;
}
function unwrapBody(body) {
  const padLen = body[0];
  if (padLen + 1 > body.length)
    throw new ProtocolError2("ssh packet: padding length exceeds body");
  return body.subarray(1, body.length - padLen);
}
function readUint32BE(b) {
  return new DataView(b.buffer, b.byteOffset, 4).getUint32(0, false);
}
function uint32BE(n) {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, n >>> 0, false);
  return b;
}

class NoneCipher {
  async seal(_seq, payload) {
    const body = buildPaddedBody(payload, 8, true);
    const out = new Uint8Array(4 + body.length);
    out.set(uint32BE(body.length), 0);
    out.set(body, 4);
    return out;
  }
  async open(_seq, reader) {
    const len = readUint32BE(await reader.readN(4));
    if (len < 1 || len > MAX_PACKET_LENGTH) {
      throw new ProtocolError2(`ssh packet: invalid length ${len}`);
    }
    return unwrapBody(await reader.readN(len));
  }
}

// src/crypto/cipher.ts
var HMAC_HASH = {
  "hmac-sha2-256": "SHA-256",
  "hmac-sha2-512": "SHA-512"
};
var HMAC_LEN = { "hmac-sha2-256": 32, "hmac-sha2-512": 64 };
function cipherSizes2(cipher, mac) {
  switch (cipher) {
    case "aes128-gcm@openssh.com":
      return { keyLen: 16, ivLen: 12, macKeyLen: 0 };
    case "aes256-gcm@openssh.com":
      return { keyLen: 32, ivLen: 12, macKeyLen: 0 };
    case "chacha20-poly1305@openssh.com":
      return { keyLen: 64, ivLen: 0, macKeyLen: 0 };
    case "aes128-ctr":
      return { keyLen: 16, ivLen: 16, macKeyLen: HMAC_LEN[mac] ?? 0 };
    case "aes256-ctr":
      return { keyLen: 32, ivLen: 16, macKeyLen: HMAC_LEN[mac] ?? 0 };
    default:
      throw new ProtocolError2(`unsupported cipher ${cipher}`);
  }
}
function checkLen(len) {
  if (len < 1 || len > MAX_PACKET_LENGTH)
    throw new ProtocolError2(`ssh packet: invalid length ${len}`);
}
function addBlocks(counter, n) {
  const out = counter.slice();
  let carry = n;
  for (let i = out.length - 1;i >= 0 && carry > 0; i--) {
    const sum = out[i] + (carry & 255);
    out[i] = sum & 255;
    carry = (carry >>> 8) + (sum >> 8);
  }
  return out;
}

class GcmCipher {
  key;
  #fixed;
  #counter;
  constructor(key, iv) {
    this.key = key;
    this.#fixed = iv.slice(0, 4);
    this.#counter = new DataView(iv.buffer, iv.byteOffset + 4, 8).getBigUint64(0, false);
  }
  #iv() {
    const iv = new Uint8Array(12);
    iv.set(this.#fixed, 0);
    new DataView(iv.buffer).setBigUint64(4, this.#counter, false);
    return iv;
  }
  #bump() {
    this.#counter = this.#counter + 1n & 0xffffffffffffffffn;
  }
  async seal(_seq, payload) {
    const body = buildPaddedBody(payload, 16, false);
    const aad = uint32BE(body.length);
    const ct = new Uint8Array(await crypto.subtle.encrypt({
      name: "AES-GCM",
      iv: this.#iv(),
      additionalData: aad,
      tagLength: 128
    }, this.key, body));
    this.#bump();
    return concatBytes2(aad, ct);
  }
  async open(_seq, reader) {
    const lenB = await reader.readN(4);
    const len = readUint32BE(lenB);
    checkLen(len);
    const ctTag = await reader.readN(len + 16);
    let pt;
    try {
      pt = new Uint8Array(await crypto.subtle.decrypt({
        name: "AES-GCM",
        iv: this.#iv(),
        additionalData: lenB,
        tagLength: 128
      }, this.key, ctTag));
    } catch (cause) {
      throw new ProtocolError2("aes-gcm: packet authentication failed", { protocol: "ssh", cause });
    }
    this.#bump();
    return unwrapBody(pt);
  }
}

class CtrHmacCipher {
  key;
  macKey;
  hash;
  macLen;
  #counter;
  constructor(key, iv, macKey, hash, macLen) {
    this.key = key;
    this.macKey = macKey;
    this.hash = hash;
    this.macLen = macLen;
    this.#counter = iv.slice(0, 16);
  }
  async seal(seq, payload) {
    const body = buildPaddedBody(payload, 16, true);
    const plaintext = concatBytes2(uint32BE(body.length), body);
    const mac = (await hmac2(this.hash, this.macKey, concatBytes2(uint32BE(seq), plaintext))).subarray(0, this.macLen);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-CTR", counter: this.#counter, length: 128 }, this.key, plaintext));
    this.#counter = addBlocks(this.#counter, plaintext.length / 16);
    return concatBytes2(ct, mac);
  }
  async open(seq, reader) {
    const ct0 = await reader.readN(16);
    const dec0 = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-CTR", counter: this.#counter, length: 128 }, this.key, ct0));
    const len = readUint32BE(dec0);
    checkLen(len);
    const total = 4 + len;
    if (total % 16 !== 0)
      throw new ProtocolError2("aes-ctr: packet not block-aligned");
    let plaintext = dec0;
    if (total > 16) {
      const ctRest = await reader.readN(total - 16);
      const decRest = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-CTR", counter: addBlocks(this.#counter, 1), length: 128 }, this.key, ctRest));
      plaintext = concatBytes2(dec0, decRest);
    }
    this.#counter = addBlocks(this.#counter, total / 16);
    const mac = await reader.readN(this.macLen);
    const expect = (await hmac2(this.hash, this.macKey, concatBytes2(uint32BE(seq), plaintext))).subarray(0, this.macLen);
    if (!timingSafeEqual2(mac, expect))
      throw new ProtocolError2("aes-ctr: bad MAC");
    return unwrapBody(plaintext.subarray(4));
  }
}

class ChachaPolyCipher {
  #kMain;
  #kHeader;
  constructor(key) {
    this.#kMain = key.slice(0, 32);
    this.#kHeader = key.slice(32, 64);
  }
  #nonce(seq) {
    const n = new Uint8Array(8);
    new DataView(n.buffer).setUint32(4, seq >>> 0, false);
    return n;
  }
  async seal(seq, payload) {
    const body = buildPaddedBody(payload, 8, false);
    const nonce = this.#nonce(seq);
    const lenCt = chacha20orig(this.#kHeader, nonce, uint32BE(body.length));
    const ks = chacha20orig(this.#kMain, nonce, concatBytes2(new Uint8Array(64), body));
    const polyKey = ks.subarray(0, 32);
    const payloadCt = ks.subarray(64);
    const tag = poly1305(concatBytes2(lenCt, payloadCt), polyKey);
    return concatBytes2(lenCt, payloadCt, tag);
  }
  async open(seq, reader) {
    const lenCt = await reader.readN(4);
    const nonce = this.#nonce(seq);
    const len = readUint32BE(chacha20orig(this.#kHeader, nonce, lenCt));
    checkLen(len);
    const payloadCt = await reader.readN(len);
    const tag = await reader.readN(16);
    const polyKey = chacha20orig(this.#kMain, nonce, new Uint8Array(64)).subarray(0, 32);
    const expect = poly1305(concatBytes2(lenCt, payloadCt), polyKey);
    if (!timingSafeEqual2(tag, expect))
      throw new ProtocolError2("chacha20-poly1305: bad MAC");
    const body = chacha20orig(this.#kMain, nonce, concatBytes2(new Uint8Array(64), payloadCt)).subarray(64);
    return unwrapBody(body);
  }
}
async function createPacketCipher2(cipher, mac, keys) {
  switch (cipher) {
    case "aes128-gcm@openssh.com":
    case "aes256-gcm@openssh.com": {
      const key = await crypto.subtle.importKey("raw", keys.key, "AES-GCM", false, [
        "encrypt",
        "decrypt"
      ]);
      return new GcmCipher(key, keys.iv);
    }
    case "chacha20-poly1305@openssh.com":
      return new ChachaPolyCipher(keys.key);
    case "aes128-ctr":
    case "aes256-ctr": {
      const hash = HMAC_HASH[mac];
      const macLen = HMAC_LEN[mac];
      if (!hash || !macLen)
        throw new ProtocolError2(`unsupported mac ${mac}`);
      const key = await crypto.subtle.importKey("raw", keys.key, "AES-CTR", false, [
        "encrypt",
        "decrypt"
      ]);
      return new CtrHmacCipher(key, keys.iv, keys.macKey, hash, macLen);
    }
    default:
      throw new ProtocolError2(`unsupported cipher ${cipher}`);
  }
}

export { NoneCipher, cipherSizes2, createPacketCipher2 };

//# debugId=EFE5DE99AA86E3D564756E2164756E21
//# sourceMappingURL=chunk-gw5jd1sj.js.map
