import {
  TimeoutError2
} from "./chunk-zmfftet9.js";

// src/util/timeout.ts
function withTimeout2(promise, ms, label) {
  if (ms === undefined || ms === Infinity)
    return promise;
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new TimeoutError2(`${label ?? "operation"} timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export { withTimeout2 };

//# debugId=DCFE5D42454CFACF64756E2164756E21
//# sourceMappingURL=chunk-1a3t3b3d.js.map
