import {
  SshWriter2,
  SshReader2
} from "./chunk-fpgcaa8a.js";
import {
  Msg
} from "./chunk-9s28zxn5.js";
import {
  digest2,
  concatBytes2,
  randomBytes2
} from "./chunk-085ssnfh.js";
import {
  __export
} from "./chunk-q4b9w8ze.js";
import {
  ProtocolError2
} from "./chunk-zmfftet9.js";

// src/kex/curve25519.ts
var exports_curve25519 = {};
__export(exports_curve25519, {
  deriveShared: () => deriveShared,
  generateKeyPair: () => generateKeyPair
});

// src/kex/nistp256.ts
var exports_nistp256 = {};
__export(exports_nistp256, {
  deriveShared: () => deriveShared2,
  generateKeyPair: () => generateKeyPair2
});

// src/kex/exchange-hash.ts
async function computeExchangeHash2(hash, x) {
  const w = new SshWriter2().string(x.vClient).string(x.vServer).string(x.iClient).string(x.iServer).string(x.hostKey).string(x.qClient).string(x.qServer).mpint(x.sharedSecret);
  return digest2(hash, w.bytes());
}
var LETTER = { ivC2S: 65, ivS2C: 66, keyC2S: 67, keyS2C: 68, macC2S: 69, macS2C: 70 };
async function expand(hash, kEnc, h, sessionId, letter, needed) {
  let out = await digest2(hash, concatBytes2(kEnc, h, Uint8Array.of(letter), sessionId));
  while (out.length < needed) {
    out = concatBytes2(out, await digest2(hash, concatBytes2(kEnc, h, out)));
  }
  return out.subarray(0, needed);
}
async function deriveSessionKeys2(hash, sharedSecret, h, sessionId, sizes) {
  const kEnc = new SshWriter2().mpint(sharedSecret).bytes();
  const mk = (letter, n) => expand(hash, kEnc, h, sessionId, letter, n);
  return {
    c2s: {
      iv: await mk(LETTER.ivC2S, sizes.ivLen),
      key: await mk(LETTER.keyC2S, sizes.keyLen),
      macKey: await mk(LETTER.macC2S, sizes.macKeyLen)
    },
    s2c: {
      iv: await mk(LETTER.ivS2C, sizes.ivLen),
      key: await mk(LETTER.keyS2C, sizes.keyLen),
      macKey: await mk(LETTER.macS2C, sizes.macKeyLen)
    }
  };
}

// src/kex/curve25519.ts
async function generateKeyPair() {
  const pair = await crypto.subtle.generateKey({ name: "X25519" }, true, [
    "deriveBits"
  ]);
  const publicKey = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  return { privateKey: pair.privateKey, publicKey };
}
async function deriveShared(privateKey, peerPublicKey) {
  const peer = await crypto.subtle.importKey("raw", peerPublicKey, { name: "X25519" }, false, []);
  const bits = await crypto.subtle.deriveBits({ name: "X25519", public: peer }, privateKey, 256);
  const shared = new Uint8Array(bits);
  if (shared.every((b) => b === 0)) {
    throw new ProtocolError2("curve25519: derived shared secret is all zero");
  }
  return shared;
}

// src/kex/nistp256.ts
async function generateKeyPair2() {
  const pair = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, [
    "deriveBits"
  ]);
  const publicKey = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  return { privateKey: pair.privateKey, publicKey };
}
async function deriveShared2(privateKey, peerPublicKey) {
  let peer;
  try {
    peer = await crypto.subtle.importKey("raw", peerPublicKey, { name: "ECDH", namedCurve: "P-256" }, false, []);
  } catch (cause) {
    throw new ProtocolError2("nistp256: invalid server public point", { protocol: "ssh", cause });
  }
  const bits = await crypto.subtle.deriveBits({ name: "ECDH", public: peer }, privateKey, 256);
  return new Uint8Array(bits);
}
// src/kex/kexinit.ts
var CLIENT_ALGORITHMS2 = {
  kex: ["curve25519-sha256", "curve25519-sha256@libssh.org", "ecdh-sha2-nistp256"],
  hostKey: ["ssh-ed25519", "ecdsa-sha2-nistp256", "rsa-sha2-512", "rsa-sha2-256"],
  cipher: [
    "aes256-gcm@openssh.com",
    "aes128-gcm@openssh.com",
    "chacha20-poly1305@openssh.com",
    "aes256-ctr",
    "aes128-ctr"
  ],
  mac: ["hmac-sha2-256", "hmac-sha2-512"],
  compression: ["none"]
};
function buildKexInit2(prefs = {}) {
  const kex = prefs.kex ?? [...CLIENT_ALGORITHMS2.kex];
  const hostKey = prefs.hostKey ?? [...CLIENT_ALGORITHMS2.hostKey];
  const cipher = prefs.cipher ?? [...CLIENT_ALGORITHMS2.cipher];
  const mac = prefs.mac ?? [...CLIENT_ALGORITHMS2.mac];
  const comp = [...CLIENT_ALGORITHMS2.compression];
  return new SshWriter2().byte(Msg.KEXINIT).raw(randomBytes2(16)).nameList(kex).nameList(hostKey).nameList(cipher).nameList(cipher).nameList(mac).nameList(mac).nameList(comp).nameList(comp).nameList([]).nameList([]).boolean(false).uint32(0).bytes();
}
function parseKexInit2(payload) {
  const r = new SshReader2(payload);
  if (r.byte() !== Msg.KEXINIT)
    throw new ProtocolError2("expected SSH_MSG_KEXINIT");
  r.raw(16);
  const lists = {
    kex: r.nameList(),
    hostKey: r.nameList(),
    cipherC2S: r.nameList(),
    cipherS2C: r.nameList(),
    macC2S: r.nameList(),
    macS2C: r.nameList(),
    compC2S: r.nameList(),
    compS2C: r.nameList()
  };
  r.nameList();
  r.nameList();
  return lists;
}
function pick(category, client, server) {
  const match = client.find((name) => server.includes(name));
  if (!match) {
    throw new ProtocolError2(`no common ${category}: offered [${client.join(", ")}], server has [${server.join(", ")}]`);
  }
  return match;
}
function isAead(cipher) {
  return cipher.endsWith("-gcm@openssh.com") || cipher === "chacha20-poly1305@openssh.com";
}
function negotiate2(server, prefs = {}) {
  const cKex = prefs.kex ?? CLIENT_ALGORITHMS2.kex;
  const cHost = prefs.hostKey ?? CLIENT_ALGORITHMS2.hostKey;
  const cCipher = prefs.cipher ?? CLIENT_ALGORITHMS2.cipher;
  const cMac = prefs.mac ?? CLIENT_ALGORITHMS2.mac;
  const cipherC2S = pick("cipher c2s", cCipher, server.cipherC2S);
  const cipherS2C = pick("cipher s2c", cCipher, server.cipherS2C);
  return {
    kex: pick("kex", cKex, server.kex),
    hostKey: pick("host key", cHost, server.hostKey),
    cipherC2S,
    cipherS2C,
    macC2S: isAead(cipherC2S) ? "" : pick("mac c2s", cMac, server.macC2S),
    macS2C: isAead(cipherS2C) ? "" : pick("mac s2c", cMac, server.macS2C),
    compC2S: pick("compression c2s", CLIENT_ALGORITHMS2.compression, server.compC2S),
    compS2C: pick("compression s2c", CLIENT_ALGORITHMS2.compression, server.compS2C)
  };
}
// src/kex/index.ts
async function createKex2(name) {
  switch (name) {
    case "curve25519-sha256":
    case "curve25519-sha256@libssh.org": {
      const pair = await generateKeyPair();
      return {
        hash: "SHA-256",
        publicKey: pair.publicKey,
        deriveSecret: (peer) => deriveShared(pair.privateKey, peer)
      };
    }
    case "ecdh-sha2-nistp256": {
      const pair = await generateKeyPair2();
      return {
        hash: "SHA-256",
        publicKey: pair.publicKey,
        deriveSecret: (peer) => deriveShared2(pair.privateKey, peer)
      };
    }
    default:
      throw new ProtocolError2(`unsupported kex ${name}`);
  }
}

export { computeExchangeHash2, deriveSessionKeys2, exports_curve25519, exports_nistp256, CLIENT_ALGORITHMS2, buildKexInit2, parseKexInit2, negotiate2, createKex2 };

//# debugId=1203DA855E52D36564756E2164756E21
//# sourceMappingURL=chunk-txzte6v2.js.map
