import {
  SshWriter2,
  SshReader2
} from "./chunk-fpgcaa8a.js";
import {
  ProtocolError2,
  AuthError2
} from "./chunk-zmfftet9.js";

// src/crypto/openssh-key.ts
import bcrypt from "bcrypt-pbkdf";
var MAGIC = "openssh-key-v1\x00";
var KEY_CIPHER = {
  none: { keyLen: 0, ivLen: 0 },
  "aes128-ctr": { keyLen: 16, ivLen: 16 },
  "aes256-ctr": { keyLen: 32, ivLen: 16 }
};
function b64url(b) {
  let bin = "";
  for (const x of b)
    bin += String.fromCharCode(x);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function strip(b) {
  let i = 0;
  while (i < b.length - 1 && b[i] === 0)
    i++;
  return b.subarray(i);
}
function bytesToBn(b) {
  let n = 0n;
  for (const x of b)
    n = n << 8n | BigInt(x);
  return n;
}
function bnToBytes(n) {
  if (n === 0n)
    return new Uint8Array([0]);
  const out = [];
  while (n > 0n) {
    out.unshift(Number(n & 0xffn));
    n >>= 8n;
  }
  return new Uint8Array(out);
}
function leftPad(b, len) {
  if (b.length >= len)
    return b;
  const out = new Uint8Array(len);
  out.set(b, len - b.length);
  return out;
}
async function importPrivate(r) {
  const type = r.stringUtf8();
  switch (type) {
    case "ssh-ed25519": {
      const pub = r.string();
      const priv = r.string();
      const seed = priv.subarray(0, 32);
      return crypto.subtle.importKey("jwk", {
        kty: "OKP",
        crv: "Ed25519",
        d: b64url(seed),
        x: b64url(pub),
        key_ops: ["sign"],
        ext: true
      }, { name: "Ed25519" }, true, ["sign"]);
    }
    case "ecdsa-sha2-nistp256": {
      r.stringUtf8();
      const q = r.string();
      const d = leftPad(strip(r.mpint()), 32);
      return crypto.subtle.importKey("jwk", {
        kty: "EC",
        crv: "P-256",
        d: b64url(d),
        x: b64url(q.subarray(1, 33)),
        y: b64url(q.subarray(33, 65)),
        key_ops: ["sign"],
        ext: true
      }, { name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]);
    }
    case "ssh-rsa": {
      const n = bytesToBn(r.mpint());
      const e = bytesToBn(r.mpint());
      const d = bytesToBn(r.mpint());
      const iqmp = strip(r.mpint());
      const p = bytesToBn(r.mpint());
      const q = bytesToBn(r.mpint());
      const dp = d % (p - 1n);
      const dq = d % (q - 1n);
      return crypto.subtle.importKey("jwk", {
        kty: "RSA",
        n: b64url(strip(bnToBytes(n))),
        e: b64url(strip(bnToBytes(e))),
        d: b64url(strip(bnToBytes(d))),
        p: b64url(strip(bnToBytes(p))),
        q: b64url(strip(bnToBytes(q))),
        dp: b64url(strip(bnToBytes(dp))),
        dq: b64url(strip(bnToBytes(dq))),
        qi: b64url(iqmp),
        key_ops: ["sign"],
        ext: true
      }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-512" }, true, ["sign"]);
    }
    default:
      throw new AuthError2(`unsupported OpenSSH key type ${type}`);
  }
}
async function parseOpenSshKey(blob, passphrase) {
  const magic = new TextDecoder().decode(blob.subarray(0, MAGIC.length));
  if (magic !== MAGIC)
    throw new AuthError2("not an openssh-key-v1 private key");
  const r = new SshReader2(blob.subarray(MAGIC.length));
  const cipherName = r.stringUtf8();
  const kdfName = r.stringUtf8();
  const kdfOptions = r.string();
  r.uint32();
  r.string();
  let priv = r.string();
  const cipher = KEY_CIPHER[cipherName];
  if (!cipher)
    throw new AuthError2(`unsupported OpenSSH key cipher ${cipherName} (use none or aes256-ctr)`);
  if (cipherName !== "none") {
    if (kdfName !== "bcrypt")
      throw new AuthError2(`unsupported OpenSSH KDF ${kdfName}`);
    if (!passphrase)
      throw new AuthError2("this key is encrypted; a passphrase is required");
    const opts = new SshReader2(kdfOptions);
    const salt = opts.string();
    const rounds = opts.uint32();
    const material = new Uint8Array(cipher.keyLen + cipher.ivLen);
    const pass = new TextEncoder().encode(passphrase);
    bcrypt.pbkdf(pass, pass.length, salt, salt.length, material, material.length, rounds);
    const key = await crypto.subtle.importKey("raw", material.subarray(0, cipher.keyLen), "AES-CTR", false, ["decrypt"]);
    priv = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-CTR", counter: material.subarray(cipher.keyLen), length: 128 }, key, priv));
  }
  const pr = new SshReader2(priv);
  if (pr.uint32() !== pr.uint32()) {
    throw new AuthError2("could not decrypt OpenSSH key (wrong passphrase?)");
  }
  return importPrivate(pr);
}

// src/crypto/asn1.ts
var TAG = { INTEGER: 2, OCTET_STRING: 4, OID: 6, SEQUENCE: 48 };

class Der {
  #buf;
  #off;
  #end;
  constructor(buf, off = 0, end = buf.length) {
    this.#buf = buf;
    this.#off = off;
    this.#end = end;
  }
  hasMore() {
    return this.#off < this.#end;
  }
  peekTag() {
    return this.#buf[this.#off];
  }
  #byte() {
    if (this.#off >= this.#end)
      throw new AuthError2("der: unexpected end of data");
    return this.#buf[this.#off++];
  }
  #length() {
    let b = this.#byte();
    if (b < 128)
      return b;
    const n = b & 127;
    let len = 0;
    for (let i = 0;i < n; i++)
      len = len * 256 + this.#byte();
    return len;
  }
  #tlv(expected) {
    const tag = this.#byte();
    if (expected !== undefined && tag !== expected) {
      throw new AuthError2(`der: expected tag 0x${expected.toString(16)}, got 0x${tag.toString(16)}`);
    }
    const len = this.#length();
    const start = this.#off;
    this.#off += len;
    if (this.#off > this.#end)
      throw new AuthError2("der: length exceeds bounds");
    return {
      tag,
      value: new Der(this.#buf, start, start + len),
      raw: this.#buf.subarray(start, start + len)
    };
  }
  sequence() {
    return this.#tlv(TAG.SEQUENCE).value;
  }
  oid() {
    const raw = this.#tlv(TAG.OID).raw;
    const parts = [Math.floor(raw[0] / 40), raw[0] % 40];
    let v = 0;
    for (let i = 1;i < raw.length; i++) {
      v = v * 128 + (raw[i] & 127);
      if ((raw[i] & 128) === 0) {
        parts.push(v);
        v = 0;
      }
    }
    return parts.join(".");
  }
  octetString() {
    return this.#tlv(TAG.OCTET_STRING).raw;
  }
  integer() {
    const raw = this.#tlv(TAG.INTEGER).raw;
    let n = 0;
    for (const b of raw)
      n = n * 256 + b;
    return n;
  }
  skip() {
    this.#tlv();
  }
}

// src/crypto/pkcs8.ts
var OID_PBES2 = "1.2.840.113549.1.5.13";
var OID_PBKDF2 = "1.2.840.113549.1.5.12";
var PRF = {
  "1.2.840.113549.2.7": "SHA-1",
  "1.2.840.113549.2.9": "SHA-256",
  "1.2.840.113549.2.10": "SHA-384",
  "1.2.840.113549.2.11": "SHA-512"
};
var SCHEME = {
  "2.16.840.1.101.3.4.1.2": { name: "AES-CBC", keyLen: 16 },
  "2.16.840.1.101.3.4.1.22": { name: "AES-CBC", keyLen: 24 },
  "2.16.840.1.101.3.4.1.42": { name: "AES-CBC", keyLen: 32 },
  "2.16.840.1.101.3.4.1.6": { name: "AES-GCM", keyLen: 16 },
  "2.16.840.1.101.3.4.1.26": { name: "AES-GCM", keyLen: 24 },
  "2.16.840.1.101.3.4.1.46": { name: "AES-GCM", keyLen: 32 }
};
async function decryptPkcs8(der, passphrase) {
  const root = new Der(der).sequence();
  const algId = root.sequence();
  if (algId.oid() !== OID_PBES2)
    throw new AuthError2("unsupported encrypted key (only PBES2 PKCS#8)");
  const params = algId.sequence();
  const kdf = params.sequence();
  if (kdf.oid() !== OID_PBKDF2)
    throw new AuthError2("unsupported key derivation (only PBKDF2)");
  const kdfParams = kdf.sequence();
  const salt = kdfParams.octetString();
  const iterations = kdfParams.integer();
  let keyLenHint;
  let prf = "SHA-1";
  while (kdfParams.hasMore()) {
    const tag = kdfParams.peekTag();
    if (tag === 2)
      keyLenHint = kdfParams.integer();
    else if (tag === 48)
      prf = PRF[kdfParams.sequence().oid()] ?? "SHA-1";
    else
      kdfParams.skip();
  }
  const enc = params.sequence();
  const scheme = SCHEME[enc.oid()];
  if (!scheme)
    throw new AuthError2("unsupported PBES2 cipher (expected AES-CBC or AES-GCM)");
  const iv = scheme.name === "AES-CBC" ? enc.octetString() : enc.sequence().octetString();
  const encData = root.octetString();
  const baseKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash: prf }, baseKey, (keyLenHint ?? scheme.keyLen) * 8);
  const aesKey = await crypto.subtle.importKey("raw", bits, scheme.name, false, ["decrypt"]);
  try {
    const algo = scheme.name === "AES-CBC" ? { name: "AES-CBC", iv } : { name: "AES-GCM", iv, tagLength: 128 };
    return new Uint8Array(await crypto.subtle.decrypt(algo, aesKey, encData));
  } catch (cause) {
    throw new AuthError2("could not decrypt private key (wrong passphrase?)", { cause });
  }
}

// src/crypto/keys.ts
function stripLeadingZeros(b) {
  let i = 0;
  while (i < b.length - 1 && b[i] === 0)
    i++;
  return b.subarray(i);
}
function leftPad2(b, len) {
  if (b.length === len)
    return b;
  const out = new Uint8Array(len);
  out.set(b.subarray(Math.max(0, b.length - len)), Math.max(0, len - b.length));
  return out;
}
function b64url2(b) {
  let bin = "";
  for (const x of b)
    bin += String.fromCharCode(x);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function sshEcdsaToRaw(blob) {
  const r = new SshReader2(blob);
  const rr = leftPad2(stripLeadingZeros(r.mpint()), 32);
  const ss = leftPad2(stripLeadingZeros(r.mpint()), 32);
  const out = new Uint8Array(64);
  out.set(rr, 0);
  out.set(ss, 32);
  return out;
}
function rawToSshEcdsa(raw) {
  return new SshWriter2().mpint(raw.subarray(0, 32)).mpint(raw.subarray(32, 64)).bytes();
}
async function verifyHostSignature2(algorithm, hostKeyBlob, signatureBlob, data) {
  const sig = new SshReader2(signatureBlob);
  const sigType = sig.stringUtf8();
  const sigBytes = sig.string();
  switch (algorithm) {
    case "ssh-ed25519": {
      const k = new SshReader2(hostKeyBlob);
      if (k.stringUtf8() !== "ssh-ed25519")
        throw new ProtocolError2("host key type mismatch");
      const pub = k.string();
      const key = await crypto.subtle.importKey("raw", pub, { name: "Ed25519" }, false, ["verify"]);
      return crypto.subtle.verify({ name: "Ed25519" }, key, sigBytes, data);
    }
    case "ecdsa-sha2-nistp256": {
      const k = new SshReader2(hostKeyBlob);
      k.stringUtf8();
      k.stringUtf8();
      const point = k.string();
      const key = await crypto.subtle.importKey("raw", point, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
      return crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, sshEcdsaToRaw(sigBytes), data);
    }
    case "rsa-sha2-256":
    case "rsa-sha2-512": {
      const k = new SshReader2(hostKeyBlob);
      k.stringUtf8();
      const e = stripLeadingZeros(k.mpint());
      const n = stripLeadingZeros(k.mpint());
      const hash = algorithm === "rsa-sha2-512" ? "SHA-512" : "SHA-256";
      const key = await crypto.subtle.importKey("jwk", { kty: "RSA", n: b64url2(n), e: b64url2(e), ext: true }, { name: "RSASSA-PKCS1-v1_5", hash }, false, ["verify"]);
      if (sigType !== algorithm)
        throw new ProtocolError2(`host sig type ${sigType} != ${algorithm}`);
      return crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sigBytes, data);
    }
    default:
      throw new ProtocolError2(`unsupported host key algorithm ${algorithm}`);
  }
}
function pemToDer(pem) {
  const body = pem.replace(/-----BEGIN [^-]+-----/g, "").replace(/-----END [^-]+-----/g, "").replace(/\s+/g, "");
  const bin = atob(body);
  const der = new Uint8Array(bin.length);
  for (let i = 0;i < bin.length; i++)
    der[i] = bin.charCodeAt(i);
  return der;
}
function b64urlToBytes(s) {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(bin.length);
  for (let i = 0;i < bin.length; i++)
    out[i] = bin.charCodeAt(i);
  return out;
}
async function fromPrivateCryptoKey(priv, rsaHash = "SHA-512") {
  const jwk = await crypto.subtle.exportKey("jwk", priv);
  if (jwk.kty === "OKP" && jwk.crv === "Ed25519") {
    const pub = b64urlToBytes(jwk.x);
    const publicBlob = new SshWriter2().string("ssh-ed25519").string(pub).bytes();
    return {
      algorithm: "ssh-ed25519",
      publicBlob,
      async sign(data) {
        const raw = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, priv, data));
        return new SshWriter2().string("ssh-ed25519").string(raw).bytes();
      }
    };
  }
  if (jwk.kty === "EC" && jwk.crv === "P-256") {
    const point = new Uint8Array(65);
    point[0] = 4;
    point.set(leftPad2(b64urlToBytes(jwk.x), 32), 1);
    point.set(leftPad2(b64urlToBytes(jwk.y), 32), 33);
    const publicBlob = new SshWriter2().string("ecdsa-sha2-nistp256").string("nistp256").string(point).bytes();
    return {
      algorithm: "ecdsa-sha2-nistp256",
      publicBlob,
      async sign(data) {
        const raw = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, priv, data));
        const inner = rawToSshEcdsa(raw);
        return new SshWriter2().string("ecdsa-sha2-nistp256").string(inner).bytes();
      }
    };
  }
  if (jwk.kty === "RSA") {
    const e = b64urlToBytes(jwk.e);
    const n = b64urlToBytes(jwk.n);
    const publicBlob = new SshWriter2().string("ssh-rsa").mpint(e).mpint(n).bytes();
    const alg = rsaHash === "SHA-512" ? "rsa-sha2-512" : "rsa-sha2-256";
    return {
      algorithm: alg,
      publicBlob,
      async sign(data) {
        const raw = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", priv, data));
        return new SshWriter2().string(alg).string(raw).bytes();
      }
    };
  }
  throw new ProtocolError2(`unsupported private key type ${jwk.kty}`);
}
async function importPkcs8(der) {
  const attempts = [
    { name: "Ed25519", params: { name: "Ed25519" } },
    { name: "ECDSA", params: { name: "ECDSA", namedCurve: "P-256" } },
    { name: "RSA", params: { name: "RSASSA-PKCS1-v1_5", hash: "SHA-512" } }
  ];
  for (const a of attempts) {
    try {
      return await crypto.subtle.importKey("pkcs8", der, a.params, true, [
        "sign"
      ]);
    } catch {}
  }
  throw new AuthError2("could not parse private key (expected PKCS8 Ed25519, EC P-256, or RSA)");
}
async function loadUserKey2(input) {
  if (input instanceof CryptoKey)
    return fromPrivateCryptoKey(input);
  const { pem, passphrase } = input;
  const der = pemToDer(pem);
  let priv;
  if (/BEGIN OPENSSH PRIVATE KEY/.test(pem)) {
    priv = await parseOpenSshKey(der, passphrase);
  } else if (/BEGIN ENCRYPTED PRIVATE KEY/.test(pem)) {
    if (!passphrase)
      throw new AuthError2("this key is encrypted; a passphrase is required");
    priv = await importPkcs8(await decryptPkcs8(der, passphrase));
  } else {
    priv = await importPkcs8(der);
  }
  return fromPrivateCryptoKey(priv);
}

export { verifyHostSignature2, loadUserKey2 };

//# debugId=95DD585A9515ADE364756E2164756E21
//# sourceMappingURL=chunk-smjjdt7k.js.map
