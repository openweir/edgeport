import {
  parseEmailAddress2,
  formatEmailAddress2
} from "./chunk-bf62k919.js";
import {
  randomHex2,
  randomId2
} from "./chunk-9b4ra4tv.js";
import {
  toHex2,
  fromHex2,
  toBase642,
  fromBase642
} from "./chunk-8fv8c29h.js";
import {
  withTimeout2
} from "./chunk-1a3t3b3d.js";
import {
  __export
} from "./chunk-q4b9w8ze.js";
import {
  ConnectionError2,
  ProtocolError2,
  TimeoutError2
} from "./chunk-zmfftet9.js";

// src/util/index.ts
var exports_util = {};
__export(exports_util, {
  decodeJson: () => decodeJson2,
  encodeJson: () => encodeJson2,
  formatEmailAddress: () => formatEmailAddress2,
  fromBase64: () => fromBase642,
  fromHex: () => fromHex2,
  fromUtf8: () => fromUtf82,
  parseEmailAddress: () => parseEmailAddress2,
  randomHex: () => randomHex2,
  randomId: () => randomId2,
  retry: () => retry2,
  toBase64: () => toBase642,
  toHex: () => toHex2,
  toUtf8: () => toUtf82,
  withTimeout: () => withTimeout2
});
// src/util/retry.ts
function defaultRetryable(err) {
  return err instanceof ConnectionError2 || err instanceof TimeoutError2;
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
async function retry2(fn, opts = {}) {
  const attempts = Math.max(1, opts.attempts ?? 3);
  const baseMs = opts.baseMs ?? 200;
  const maxMs = opts.maxMs ?? 5000;
  const retryable = opts.retryable ?? defaultRetryable;
  let lastErr;
  for (let attempt = 0;attempt < attempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt === attempts - 1 || !retryable(err))
        throw err;
      let delay = Math.min(maxMs, baseMs * 2 ** attempt);
      if (opts.jitter)
        delay = Math.random() * delay;
      if (delay > 0)
        await sleep(delay);
    }
  }
  throw lastErr;
}
// src/util/text.ts
var PROTO = "util";
var encoder = new TextEncoder;
var decoder = new TextDecoder;
function fromUtf82(s) {
  return encoder.encode(s);
}
function toUtf82(bytes) {
  return decoder.decode(bytes);
}
function encodeJson2(value, space) {
  return encoder.encode(JSON.stringify(value, null, space));
}
function decodeJson2(input) {
  const text = typeof input === "string" ? input : decoder.decode(input);
  try {
    return JSON.parse(text);
  } catch (cause) {
    throw new ProtocolError2("input is not valid json", { protocol: PROTO, cause });
  }
}
export { retry2, fromUtf82, toUtf82, encodeJson2, decodeJson2, exports_util };

//# debugId=2F933BA0A36B7DAD64756E2164756E21
//# sourceMappingURL=chunk-f4sbpsgq.js.map
