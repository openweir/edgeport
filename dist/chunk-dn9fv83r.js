import {
  connect21
} from "./chunk-29h58yw2.js";
import {
  __export
} from "./chunk-q4b9w8ze.js";
import {
  ProtocolError2
} from "./chunk-zmfftet9.js";

// src/syslog/index.ts
var exports_syslog = {};
__export(exports_syslog, {
  Facility: () => Facility2,
  Severity: () => Severity2,
  _formatRfc5424: () => _formatRfc54242,
  _frame: () => _frame2,
  _sessionFromSocket: () => _sessionFromSocket2,
  computePri: () => computePri2,
  connect: () => connect11,
  resolveFacility: () => resolveFacility2,
  resolveSeverity: () => resolveSeverity2,
  send: () => send2
});
var PROTOCOL = "syslog";
var DEFAULT_PORT = 514;
var VERSION = 1;
var NIL = "-";
var encoder = new TextEncoder;
var Severity2;
((Severity) => {
  Severity[Severity["emerg"] = 0] = "emerg";
  Severity[Severity["alert"] = 1] = "alert";
  Severity[Severity["crit"] = 2] = "crit";
  Severity[Severity["error"] = 3] = "error";
  Severity[Severity["warning"] = 4] = "warning";
  Severity[Severity["notice"] = 5] = "notice";
  Severity[Severity["info"] = 6] = "info";
  Severity[Severity["debug"] = 7] = "debug";
})(Severity2 ||= {});
var Facility2;
((Facility) => {
  Facility[Facility["kern"] = 0] = "kern";
  Facility[Facility["user"] = 1] = "user";
  Facility[Facility["mail"] = 2] = "mail";
  Facility[Facility["daemon"] = 3] = "daemon";
  Facility[Facility["auth"] = 4] = "auth";
  Facility[Facility["syslog"] = 5] = "syslog";
  Facility[Facility["lpr"] = 6] = "lpr";
  Facility[Facility["news"] = 7] = "news";
  Facility[Facility["uucp"] = 8] = "uucp";
  Facility[Facility["cron"] = 9] = "cron";
  Facility[Facility["authpriv"] = 10] = "authpriv";
  Facility[Facility["ftp"] = 11] = "ftp";
  Facility[Facility["ntp"] = 12] = "ntp";
  Facility[Facility["audit"] = 13] = "audit";
  Facility[Facility["alert"] = 14] = "alert";
  Facility[Facility["clock"] = 15] = "clock";
  Facility[Facility["local0"] = 16] = "local0";
  Facility[Facility["local1"] = 17] = "local1";
  Facility[Facility["local2"] = 18] = "local2";
  Facility[Facility["local3"] = 19] = "local3";
  Facility[Facility["local4"] = 20] = "local4";
  Facility[Facility["local5"] = 21] = "local5";
  Facility[Facility["local6"] = 22] = "local6";
  Facility[Facility["local7"] = 23] = "local7";
})(Facility2 ||= {});
function resolveSeverity2(input) {
  return resolveCode(input, Severity2, 7, "severity");
}
function resolveFacility2(input) {
  return resolveCode(input, Facility2, 23, "facility");
}
function resolveCode(input, table, max, what) {
  if (typeof input === "number") {
    if (!Number.isInteger(input) || input < 0 || input > max) {
      throw new ProtocolError2(`invalid ${what}: ${input} (expected 0..${max})`, {
        protocol: PROTOCOL
      });
    }
    return input;
  }
  const mapped = table[input];
  if (typeof mapped !== "number") {
    throw new ProtocolError2(`unknown ${what} name: ${JSON.stringify(input)}`, {
      protocol: PROTOCOL
    });
  }
  return mapped;
}
function computePri2(facility, severity) {
  return resolveFacility2(facility) * 8 + resolveSeverity2(severity);
}
function escapeSdValue(value) {
  return value.replace(/([\\\]"])/g, "\\$1");
}
function renderStructuredData(elements) {
  if (!elements || elements.length === 0)
    return NIL;
  let out = "";
  for (const el of elements) {
    out += `[${el.id}`;
    for (const [name, value] of Object.entries(el.params)) {
      out += ` ${name}="${escapeSdValue(value)}"`;
    }
    out += "]";
  }
  return out;
}
function renderTimestamp(timestamp) {
  if (timestamp === undefined)
    return new Date().toISOString();
  if (timestamp instanceof Date)
    return timestamp.toISOString();
  return timestamp;
}
function field(value) {
  return value === undefined || value === "" ? NIL : value;
}
function _formatRfc54242(opts) {
  const pri = computePri2(opts.facility ?? 1 /* user */, opts.severity);
  const timestamp = renderTimestamp(opts.timestamp);
  const hostname = field(opts.hostname);
  const appName = field(opts.appName);
  const procId = field(opts.procId);
  const msgId = field(opts.msgId);
  const sd = renderStructuredData(opts.structuredData);
  const header = `<${pri}>${VERSION} ${timestamp} ${hostname} ${appName} ${procId} ${msgId} ${sd}`;
  return `${header} ${opts.message}`;
}
function _frame2(line, framing) {
  const body = encoder.encode(line);
  if (framing === "lf") {
    const out = new Uint8Array(body.length + 1);
    out.set(body, 0);
    out[body.length] = 10;
    return out;
  }
  const prefix = encoder.encode(`${body.length} `);
  const out = new Uint8Array(prefix.length + body.length);
  out.set(prefix, 0);
  out.set(body, prefix.length);
  return out;
}
function makeSession(socket, writer, opts) {
  const framing = opts.framing ?? "octet-counting";
  let closed = false;
  const emit = async (rawLine) => {
    await writer.write(_frame2(rawLine, framing));
  };
  const log = async (logOpts) => {
    const line = _formatRfc54242({
      ...logOpts,
      appName: logOpts.appName ?? opts.appName,
      procId: logOpts.procId ?? opts.procId,
      hostname: logOpts.hostname ?? opts.hostnameField
    });
    await emit(line);
  };
  const at = (severity) => (message, logOpts) => log({ ...logOpts, severity, message });
  const close = async () => {
    if (closed)
      return;
    closed = true;
    await socket.close();
  };
  return {
    log,
    info: at(6 /* info */),
    notice: at(5 /* notice */),
    warn: at(4 /* warning */),
    error: at(3 /* error */),
    debug: at(7 /* debug */),
    emit,
    close,
    [Symbol.asyncDispose]: close
  };
}
function _sessionFromSocket2(socket, opts) {
  let active = socket;
  if ((opts.tls ?? "off") === "starttls") {
    active = active.startTls({ expectedServerHostname: opts.hostname });
  }
  return makeSession(active, active.writer, opts);
}
async function connect11(opts) {
  const tls = opts.tls ?? "off";
  const port = opts.port ?? DEFAULT_PORT;
  const socket = await connect21({
    hostname: opts.hostname,
    port,
    tls: tls === "implicit" ? "on" : tls === "starttls" ? "starttls" : "off",
    connectTimeoutMs: opts.timeoutMs
  });
  return _sessionFromSocket2(socket, opts);
}
async function send2(opts) {
  const session = await connect11(opts);
  try {
    await session.log(opts);
  } finally {
    await session.close();
  }
}

export { Severity2, Facility2, resolveSeverity2, resolveFacility2, computePri2, _formatRfc54242, _frame2, _sessionFromSocket2, connect11, send2, exports_syslog };

//# debugId=6233FF65AF89039964756E2164756E21
//# sourceMappingURL=chunk-dn9fv83r.js.map
