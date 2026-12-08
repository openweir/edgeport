import {
  ProtocolError2
} from "./chunk-zmfftet9.js";

// src/util/encoding.ts
var PROTO = "util";
function toHex2(bytes) {
  let out = "";
  for (const b of bytes)
    out += b.toString(16).padStart(2, "0");
  return out;
}
function fromHex2(hex) {
  const clean = hex.replace(/\s+/g, "");
  if (clean.length % 2 !== 0) {
    throw new ProtocolError2("hex string has an odd number of digits", { protocol: PROTO });
  }
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0;i < out.length; i++) {
    const byte = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    if (Number.isNaN(byte)) {
      throw new ProtocolError2("hex string has a non-hex character", { protocol: PROTO });
    }
    out[i] = byte;
  }
  return out;
}
function toBase642(bytes, opts = {}) {
  let bin = "";
  for (const b of bytes)
    bin += String.fromCharCode(b);
  let out = btoa(bin);
  if (opts.urlSafe)
    out = out.replace(/\+/g, "-").replace(/\//g, "_");
  const pad = opts.pad ?? !opts.urlSafe;
  if (!pad)
    out = out.replace(/=+$/, "");
  return out;
}
function fromBase642(input) {
  let s = input.replace(/^data:[^,]*;base64,/, "").replace(/\s+/g, "");
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  const remainder = s.length % 4;
  if (remainder === 1) {
    throw new ProtocolError2("base64 string has an invalid length", { protocol: PROTO });
  }
  if (remainder > 0)
    s += "=".repeat(4 - remainder);
  let bin;
  try {
    bin = atob(s);
  } catch (cause) {
    throw new ProtocolError2("input is not valid base64", { protocol: PROTO, cause });
  }
  const out = new Uint8Array(bin.length);
  for (let i = 0;i < bin.length; i++)
    out[i] = bin.charCodeAt(i);
  return out;
}

export { toHex2, fromHex2, toBase642, fromBase642 };

//# debugId=997D4F505164939464756E2164756E21
//# sourceMappingURL=chunk-8fv8c29h.js.map
