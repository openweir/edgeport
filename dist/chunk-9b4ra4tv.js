import {
  toHex2
} from "./chunk-8fv8c29h.js";

// src/util/random.ts
function randomHex2(byteLength = 8) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toHex2(bytes);
}
function randomId2(prefix, byteLength = 8) {
  return `${prefix}-${randomHex2(byteLength)}`;
}

export { randomHex2, randomId2 };

//# debugId=8086E0763584A48864756E2164756E21
//# sourceMappingURL=chunk-9b4ra4tv.js.map
