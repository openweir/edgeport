// src/crypto/primitives.ts
async function digest2(hash, data) {
  const out = await crypto.subtle.digest(hash, data);
  return new Uint8Array(out);
}
var sha2562 = (data) => digest2("SHA-256", data);
var sha3842 = (data) => digest2("SHA-384", data);
var sha5122 = (data) => digest2("SHA-512", data);
async function hmac2(hash, key, data) {
  const cryptoKey = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash }, false, ["sign"]);
  const out = await crypto.subtle.sign("HMAC", cryptoKey, data);
  return new Uint8Array(out);
}
function concatBytes2(...parts) {
  let total = 0;
  for (const p of parts)
    total += p.length;
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}
function randomBytes2(n) {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return b;
}
function timingSafeEqual2(a, b) {
  if (a.length !== b.length)
    return false;
  let diff = 0;
  for (let i = 0;i < a.length; i++)
    diff |= a[i] ^ b[i];
  return diff === 0;
}

export { digest2, sha2562, sha3842, sha5122, hmac2, concatBytes2, randomBytes2, timingSafeEqual2 };

//# debugId=F8F81829456D65A464756E2164756E21
//# sourceMappingURL=chunk-085ssnfh.js.map
