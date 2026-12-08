import {
  parseEmailAddress2
} from "./chunk-bf62k919.js";
import {
  connect21
} from "./chunk-29h58yw2.js";
import {
  __export
} from "./chunk-q4b9w8ze.js";
import {
  ProtocolError2,
  AuthError2
} from "./chunk-zmfftet9.js";

// src/smtp/index.ts
var exports_smtp = {};
__export(exports_smtp, {
  CarrierGateways: () => CarrierGateways2,
  _sessionFromSocket: () => _sessionFromSocket4,
  connect: () => connect16,
  send: () => send3,
  sendSms: () => sendSms2,
  smsAddress: () => smsAddress2
});

// src/smtp/mime.ts
var encoder = new TextEncoder;
function toList(value) {
  if (value === undefined)
    return [];
  return Array.isArray(value) ? value : [value];
}
function messageId(from) {
  const domain = (parseEmailAddress2(from).domain ?? "").replace(/[>\s].*$/, "").trim() || "localhost";
  return `<${crypto.randomUUID()}@${domain}>`;
}
function header(name, value) {
  return `${clean(name, "header name")}: ${clean(value, `header ${name}`)}`;
}
function clean(value, what) {
  const text = String(value ?? "");
  if (/[\r\n\0]/.test(text)) {
    throw new ProtocolError2(`${what} contains a line break or NUL, which would inject a header or a body`);
  }
  return text;
}
function quoted(value) {
  return `"${String(value ?? "").replace(/([\\"])/g, "\\$1")}"`;
}
function base64Lines(data) {
  let bin = "";
  for (const b of data)
    bin += String.fromCharCode(b);
  const b64 = btoa(bin);
  const out = [];
  for (let i = 0;i < b64.length; i += 76)
    out.push(b64.slice(i, i + 76));
  return out.length ? out : [""];
}
function renderBody(text, html) {
  if (text !== undefined && html !== undefined) {
    const boundary = `=_alt_${crypto.randomUUID().replace(/-/g, "")}`;
    return {
      headerLines: [header("Content-Type", `multipart/alternative; boundary="${boundary}"`)],
      contentLines: [
        `--${boundary}`,
        header("Content-Type", "text/plain; charset=utf-8"),
        "",
        ...text.split(/\r\n|\n/),
        `--${boundary}`,
        header("Content-Type", "text/html; charset=utf-8"),
        "",
        ...html.split(/\r\n|\n/),
        `--${boundary}--`
      ]
    };
  }
  if (html !== undefined) {
    return {
      headerLines: [header("Content-Type", "text/html; charset=utf-8")],
      contentLines: html.split(/\r\n|\n/)
    };
  }
  return {
    headerLines: [header("Content-Type", "text/plain; charset=utf-8")],
    contentLines: (text ?? "").split(/\r\n|\n/)
  };
}
function buildMime(mail) {
  if (mail.raw)
    return mail.raw;
  const to = toList(mail.to);
  const cc = toList(mail.cc);
  const lines = [];
  lines.push(header("From", mail.from));
  if (to.length)
    lines.push(header("To", to.join(", ")));
  if (cc.length)
    lines.push(header("Cc", cc.join(", ")));
  lines.push(header("Subject", mail.subject));
  lines.push(header("Date", new Date().toUTCString()));
  lines.push(header("Message-ID", messageId(mail.from)));
  lines.push(header("MIME-Version", "1.0"));
  if (mail.headers) {
    for (const [name, value] of Object.entries(mail.headers)) {
      lines.push(header(name, value));
    }
  }
  const body = renderBody(mail.text, mail.html);
  const attachments = mail.attachments ?? [];
  if (attachments.length === 0) {
    lines.push(...body.headerLines, "", ...body.contentLines);
  } else {
    const boundary = `=_mixed_${crypto.randomUUID().replace(/-/g, "")}`;
    lines.push(header("Content-Type", `multipart/mixed; boundary="${boundary}"`));
    lines.push("", `--${boundary}`, ...body.headerLines, "", ...body.contentLines);
    for (const att of attachments) {
      lines.push(`--${boundary}`);
      const filename = quoted(att.filename);
      lines.push(header("Content-Type", `${att.contentType ?? "application/octet-stream"}; name=${filename}`));
      lines.push(header("Content-Transfer-Encoding", "base64"));
      lines.push(header("Content-Disposition", `attachment; filename=${filename}`));
      lines.push("");
      lines.push(...base64Lines(att.content));
    }
    lines.push(`--${boundary}--`);
  }
  return encoder.encode(lines.join(`\r
`));
}

// src/smtp/sms.ts
var PROTOCOL = "smtp";
var CarrierGateways2 = {
  att: { sms: "txt.att.net", mms: "mms.att.net" },
  tmobile: { sms: "tmomail.net" },
  verizon: { sms: "vtext.com", mms: "vzwpix.com" },
  sprint: { sms: "messaging.sprintpcs.com", mms: "pm.sprint.com" },
  cricket: { sms: "sms.cricketwireless.net", mms: "mms.cricketwireless.net" },
  uscellular: { sms: "email.uscc.net", mms: "mms.uscc.net" },
  metropcs: { sms: "mymetropcs.com" },
  boost: { sms: "sms.myboostmobile.com", mms: "myboostmobile.com" },
  virgin: { sms: "vmobl.com", mms: "vmpix.com" },
  googlefi: { sms: "msg.fi.google.com" },
  xfinity: { sms: "vtext.com" },
  straighttalk: { sms: "vtext.com", mms: "mypixmessages.com" },
  pageplus: { sms: "vtext.com" },
  ting: { sms: "message.ting.com" },
  consumercellular: { sms: "mailmymobile.net" },
  republicwireless: { sms: "text.republicwireless.com" },
  simplemobile: { sms: "smtext.com" },
  rogers: { sms: "pcs.rogers.com" },
  bell: { sms: "txt.bell.ca" },
  telus: { sms: "msg.telus.com" },
  fido: { sms: "fido.ca" },
  koodo: { sms: "msg.telus.com" },
  sasktel: { sms: "sms.sasktel.com" }
};
function smsAddress2(number, carrier, opts = {}) {
  const digits = number.replace(/\D+/g, "");
  if (digits.length === 0) {
    throw new ProtocolError2("SMS phone number is empty after normalization", {
      protocol: PROTOCOL
    });
  }
  const gateway = CarrierGateways2[carrier];
  if (gateway) {
    const domain = opts.type === "mms" ? gateway.mms ?? gateway.sms : gateway.sms;
    return `${digits}@${domain}`;
  }
  if (carrier.includes("."))
    return `${digits}@${carrier}`;
  throw new ProtocolError2(`unknown SMS carrier: ${JSON.stringify(carrier)} (pass a known key or a raw gateway domain)`, { protocol: PROTOCOL });
}
async function sendSms2(opts) {
  const recipient = smsAddress2(opts.to.number, opts.to.carrier, { type: opts.type });
  return send3({ ...opts, to: recipient, text: opts.text, subject: opts.subject ?? "" });
}

// src/smtp/index.ts
var PROTOCOL2 = "smtp";
var DEFAULT_SUBMISSION_PORT = 587;
var IMPLICIT_TLS_PORT = 465;
var DOT_CRLF_DOT = new Uint8Array([13, 10, 46, 13, 10]);
var encoder2 = new TextEncoder;
async function readReply(reader, timeoutMs) {
  const lines = [];
  let code = -1;
  for (;; ) {
    const line = await reader.readLine(timeoutMs);
    if (line.length < 3 || !/^\d{3}/.test(line)) {
      throw new ProtocolError2(`malformed SMTP reply: ${JSON.stringify(line)}`, {
        protocol: PROTOCOL2
      });
    }
    code = Number(line.slice(0, 3));
    lines.push(line.length > 4 ? line.slice(4) : "");
    if (line[3] !== "-")
      break;
  }
  return { code, text: lines.join(`
`) };
}
async function command(writer, reader, line, timeoutMs) {
  await writer.writeLine(line);
  return readReply(reader, timeoutMs);
}
function expect(reply, expected, what) {
  if (!expected.includes(reply.code)) {
    throw new ProtocolError2(`SMTP ${what} failed: ${reply.code} ${reply.text}`, {
      protocol: PROTOCOL2
    });
  }
}
function b64(s) {
  let bin = "";
  for (const byte of encoder2.encode(s))
    bin += String.fromCharCode(byte);
  return btoa(bin);
}
function parseCapabilities(reply) {
  const caps = new Set;
  for (const line of reply.text.split(`
`)) {
    const token = line.trim().split(/\s+/)[0];
    if (token)
      caps.add(token.toUpperCase());
  }
  return caps;
}
async function ehlo(writer, reader, clientName, timeoutMs) {
  const reply = await command(writer, reader, `EHLO ${clientName}`, timeoutMs);
  expect(reply, [250], "EHLO");
  return parseCapabilities(reply);
}
async function authenticate(writer, reader, auth, timeoutMs) {
  const mechanism = auth.mechanism ?? "PLAIN";
  if (mechanism === "PLAIN") {
    const token = b64(`\x00${auth.username}\x00${auth.password}`);
    const reply = await command(writer, reader, `AUTH PLAIN ${token}`, timeoutMs);
    assertAuth(reply);
    return;
  }
  const start = await command(writer, reader, "AUTH LOGIN", timeoutMs);
  if (start.code !== 334)
    assertAuth(start);
  const userReply = await command(writer, reader, b64(auth.username), timeoutMs);
  if (userReply.code !== 334)
    assertAuth(userReply);
  const passReply = await command(writer, reader, b64(auth.password), timeoutMs);
  assertAuth(passReply);
}
function assertAuth(reply) {
  if (reply.code === 235)
    return;
  if (reply.code === 535 || reply.code === 530) {
    throw new AuthError2(`SMTP authentication rejected: ${reply.code} ${reply.text}`, {
      protocol: PROTOCOL2
    });
  }
  throw new ProtocolError2(`unexpected AUTH reply: ${reply.code} ${reply.text}`, {
    protocol: PROTOCOL2
  });
}
function bareAddress(addr) {
  return parseEmailAddress2(addr).address;
}
function frameData(body) {
  const text = new TextDecoder().decode(body);
  const normalized = text.replace(/\r\n|\r|\n/g, `\r
`);
  const stuffed = normalized.replace(/^\./gm, "..");
  const payload = encoder2.encode(stuffed);
  const endsCrlf = payload.length >= 2 && payload[payload.length - 2] === 13 && payload[payload.length - 1] === 10;
  const out = new Uint8Array(payload.length + (endsCrlf ? DOT_CRLF_DOT.length - 2 : DOT_CRLF_DOT.length));
  out.set(payload, 0);
  if (endsCrlf) {
    out.set(new Uint8Array([46, 13, 10]), payload.length);
  } else {
    out.set(DOT_CRLF_DOT, payload.length);
  }
  return out;
}
function makeSession(socket, getIo, timeoutMs) {
  let closed = false;
  const send = async (mail) => {
    const { reader, writer } = getIo();
    const mailFrom = await command(writer, reader, `MAIL FROM:<${bareAddress(mail.from)}>`, timeoutMs);
    expect(mailFrom, [250], "MAIL FROM");
    const recipients = [
      ...Array.isArray(mail.to) ? mail.to : [mail.to],
      ...mail.cc ?? [],
      ...mail.bcc ?? []
    ];
    const accepted = [];
    for (const rcpt of recipients) {
      const reply = await command(writer, reader, `RCPT TO:<${bareAddress(rcpt)}>`, timeoutMs);
      if (reply.code === 250 || reply.code === 251) {
        accepted.push(rcpt);
      }
    }
    if (accepted.length === 0) {
      throw new ProtocolError2("SMTP RCPT TO: no recipients were accepted", {
        protocol: PROTOCOL2
      });
    }
    const data = await command(writer, reader, "DATA", timeoutMs);
    expect(data, [354], "DATA");
    await writer.write(frameData(buildMime(mail)));
    const final = await readReply(reader, timeoutMs);
    expect(final, [250], "message");
    return { accepted, response: final.text };
  };
  const close = async () => {
    if (closed)
      return;
    closed = true;
    const { reader, writer } = getIo();
    try {
      await command(writer, reader, "QUIT", timeoutMs);
    } catch {}
    await socket.close();
  };
  return {
    send,
    close,
    [Symbol.asyncDispose]: close
  };
}
async function _sessionFromSocket4(socket, opts) {
  const tls = opts.tls ?? "starttls";
  const clientName = "edgeport";
  const timeoutMs = opts.timeoutMs;
  let active = socket;
  const getIo = () => ({ reader: active.reader, writer: active.writer });
  const greeting = await readReply(active.reader, timeoutMs);
  expect(greeting, [220], "greeting");
  await ehlo(active.writer, active.reader, clientName, timeoutMs);
  if (tls === "starttls") {
    const reply = await command(active.writer, active.reader, "STARTTLS", timeoutMs);
    expect(reply, [220], "STARTTLS");
    active = active.startTls({ expectedServerHostname: opts.hostname });
    await ehlo(active.writer, active.reader, clientName, timeoutMs);
  }
  if (opts.auth) {
    await authenticate(active.writer, active.reader, opts.auth, timeoutMs);
  }
  return makeSession(active, getIo, timeoutMs);
}
async function connect16(opts) {
  const tls = opts.tls ?? "starttls";
  const port = opts.port ?? (tls === "implicit" ? IMPLICIT_TLS_PORT : DEFAULT_SUBMISSION_PORT);
  const coreTls = tls === "implicit" ? "on" : tls === "off" ? "off" : "starttls";
  const socket = await connect21({
    hostname: opts.hostname,
    port,
    tls: coreTls,
    connectTimeoutMs: opts.timeoutMs
  });
  return _sessionFromSocket4(socket, opts);
}
async function send3(opts) {
  const session = await connect16(opts);
  try {
    return await session.send(opts);
  } finally {
    await session.close();
  }
}

export { CarrierGateways2, smsAddress2, sendSms2, _sessionFromSocket4, connect16, send3, exports_smtp };

//# debugId=FB3B05615FF9980D64756E2164756E21
//# sourceMappingURL=chunk-kx0h7dky.js.map
