import {
  __export
} from "./chunk-q4b9w8ze.js";
import {
  ConnectionError2,
  ProtocolError2
} from "./chunk-zmfftet9.js";

// src/ws/index.ts
var exports_ws = {};
__export(exports_ws, {
  _wrap: () => _wrap2,
  connect: () => connect19
});
var binaryDecoder = new TextDecoder;
function decodeTextJson(text) {
  try {
    return JSON.parse(text);
  } catch (cause) {
    throw new ProtocolError2("websocket text message is not valid json", { protocol: "ws", cause });
  }
}
function toWsMessage(data) {
  if (typeof data === "string") {
    return {
      type: "text",
      data,
      text: () => data,
      json: () => decodeTextJson(data)
    };
  }
  let bytes;
  if (data instanceof Uint8Array)
    bytes = data;
  else if (data instanceof ArrayBuffer)
    bytes = new Uint8Array(data);
  else if (ArrayBuffer.isView(data)) {
    const view = data;
    bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
  } else {
    throw new ProtocolError2("received a websocket message of an unsupported type", {
      protocol: "ws"
    });
  }
  return {
    type: "binary",
    data: bytes,
    text: () => binaryDecoder.decode(bytes),
    json: () => decodeTextJson(binaryDecoder.decode(bytes))
  };
}

class WsConnectionImpl {
  #ws;
  #buffer = [];
  #waiters = [];
  #done = false;
  #error;
  closed;
  #resolveClosed;
  constructor(ws) {
    this.#ws = ws;
    this.closed = new Promise((resolve) => {
      this.#resolveClosed = resolve;
    });
    ws.addEventListener("message", (event) => {
      if (this.#done)
        return;
      this.#push(toWsMessage(event.data));
    });
    ws.addEventListener("close", (event) => {
      this.#finish();
      this.#resolveClosed({ code: event.code ?? 1005, reason: event.reason ?? "" });
    });
    ws.addEventListener("error", (event) => {
      if (this.#done)
        return;
      const err = new ProtocolError2(event?.message ?? "websocket error", {
        protocol: "ws",
        cause: event?.error
      });
      const waiter = this.#waiters.shift();
      if (waiter)
        waiter.reject(err);
      else
        this.#error = err;
    });
  }
  #push(msg) {
    const waiter = this.#waiters.shift();
    if (waiter)
      waiter.resolve({ done: false, value: msg });
    else
      this.#buffer.push(msg);
  }
  #finish() {
    if (this.#done)
      return;
    this.#done = true;
    let waiter;
    while (waiter = this.#waiters.shift()) {
      waiter.resolve({ done: true, value: undefined });
    }
  }
  send(data) {
    this.#ws.send(data);
  }
  sendJson(value) {
    this.#ws.send(JSON.stringify(value));
  }
  close(code, reason) {
    this.#ws.close(code, reason);
  }
  [Symbol.asyncIterator]() {
    const next = () => {
      const buffered = this.#buffer.shift();
      if (buffered)
        return Promise.resolve({ done: false, value: buffered });
      if (this.#error) {
        const err = this.#error;
        this.#error = undefined;
        return Promise.reject(err);
      }
      if (this.#done)
        return Promise.resolve({ done: true, value: undefined });
      return new Promise((resolve, reject) => {
        this.#waiters.push({ resolve, reject });
      });
    };
    return {
      next,
      return: () => {
        this.close();
        this.#finish();
        return Promise.resolve({ done: true, value: undefined });
      }
    };
  }
  async[Symbol.asyncDispose]() {
    this.close();
  }
}
function _wrap2(ws) {
  ws.accept?.();
  return new WsConnectionImpl(ws);
}
async function connect19(url, opts = {}) {
  const headers = { Upgrade: "websocket", ...opts.headers };
  if (opts.protocols && opts.protocols.length > 0) {
    headers["Sec-WebSocket-Protocol"] = opts.protocols.join(", ");
  }
  const fetchUrl = url.replace(/^ws:/i, "http:").replace(/^wss:/i, "https:");
  let resp;
  try {
    resp = await fetch(fetchUrl, { headers });
  } catch (cause) {
    throw new ConnectionError2(`failed to open websocket to ${url}`, { protocol: "ws", cause });
  }
  const ws = resp.webSocket;
  if (!ws) {
    throw new ConnectionError2("server did not accept the websocket upgrade", { protocol: "ws" });
  }
  return _wrap2(ws);
}

export { _wrap2, connect19, exports_ws };

//# debugId=020B30A3B40B7E8964756E2164756E21
//# sourceMappingURL=chunk-9yqgsbmr.js.map
