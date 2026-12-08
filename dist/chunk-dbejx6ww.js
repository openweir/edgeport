import {
  connect21
} from "./chunk-29h58yw2.js";
import {
  __export
} from "./chunk-q4b9w8ze.js";
import {
  ConnectionError2,
  ProtocolError2,
  AuthError2,
  TimeoutError2
} from "./chunk-zmfftet9.js";

// src/smpp/index.ts
var exports_smpp = {};
__export(exports_smpp, {
  Command: () => Command2,
  CommandStatus: () => CommandStatus2,
  DataCoding: () => DataCoding2,
  ESM_DELIVERY_RECEIPT: () => ESM_DELIVERY_RECEIPT2,
  HEADER_LENGTH: () => HEADER_LENGTH3,
  INTERFACE_VERSION_34: () => INTERFACE_VERSION_342,
  MAX_PDU_LENGTH: () => MAX_PDU_LENGTH2,
  MAX_SHORT_MESSAGE: () => MAX_SHORT_MESSAGE2,
  Npi: () => Npi2,
  Tag: () => Tag2,
  Ton: () => Ton2,
  _connectOverSocket: () => _connectOverSocket8,
  connect: () => connect12,
  decodeHeader: () => decodeHeader2,
  decodePdu: () => decodePdu2,
  encodeBind: () => encodeBind2,
  encodeDeliverSmResp: () => encodeDeliverSmResp2,
  encodeEmpty: () => encodeEmpty2,
  encodeGenericNack: () => encodeGenericNack2,
  encodePdu: () => encodePdu2,
  encodeSubmitSm: () => encodeSubmitSm2,
  encodeTlv: () => encodeTlv2,
  parseDeliveryReceipt: () => parseDeliveryReceipt2,
  sendMessage: () => sendMessage2
});

// src/smpp/pdu.ts
var PROTO = "smpp";
var encoder = new TextEncoder;
var decoder = new TextDecoder;
var HEADER_LENGTH3 = 16;
var INTERFACE_VERSION_342 = 52;
var MAX_PDU_LENGTH2 = 131072;
var MAX_SHORT_MESSAGE2 = 254;
var Command2;
((Command) => {
  Command[Command["GenericNack"] = 2147483648] = "GenericNack";
  Command[Command["BindReceiver"] = 1] = "BindReceiver";
  Command[Command["BindReceiverResp"] = 2147483649] = "BindReceiverResp";
  Command[Command["BindTransmitter"] = 2] = "BindTransmitter";
  Command[Command["BindTransmitterResp"] = 2147483650] = "BindTransmitterResp";
  Command[Command["QuerySm"] = 3] = "QuerySm";
  Command[Command["QuerySmResp"] = 2147483651] = "QuerySmResp";
  Command[Command["SubmitSm"] = 4] = "SubmitSm";
  Command[Command["SubmitSmResp"] = 2147483652] = "SubmitSmResp";
  Command[Command["DeliverSm"] = 5] = "DeliverSm";
  Command[Command["DeliverSmResp"] = 2147483653] = "DeliverSmResp";
  Command[Command["Unbind"] = 6] = "Unbind";
  Command[Command["UnbindResp"] = 2147483654] = "UnbindResp";
  Command[Command["BindTransceiver"] = 9] = "BindTransceiver";
  Command[Command["BindTransceiverResp"] = 2147483657] = "BindTransceiverResp";
  Command[Command["EnquireLink"] = 21] = "EnquireLink";
  Command[Command["EnquireLinkResp"] = 2147483669] = "EnquireLinkResp";
})(Command2 ||= {});
var CommandStatus2;
((CommandStatus) => {
  CommandStatus[CommandStatus["ESME_ROK"] = 0] = "ESME_ROK";
  CommandStatus[CommandStatus["ESME_RINVMSGLEN"] = 1] = "ESME_RINVMSGLEN";
  CommandStatus[CommandStatus["ESME_RINVCMDLEN"] = 2] = "ESME_RINVCMDLEN";
  CommandStatus[CommandStatus["ESME_RINVCMDID"] = 3] = "ESME_RINVCMDID";
  CommandStatus[CommandStatus["ESME_RINVBNDSTS"] = 4] = "ESME_RINVBNDSTS";
  CommandStatus[CommandStatus["ESME_RALYBND"] = 5] = "ESME_RALYBND";
  CommandStatus[CommandStatus["ESME_RSYSERR"] = 8] = "ESME_RSYSERR";
  CommandStatus[CommandStatus["ESME_RINVSRCADR"] = 10] = "ESME_RINVSRCADR";
  CommandStatus[CommandStatus["ESME_RINVDSTADR"] = 11] = "ESME_RINVDSTADR";
  CommandStatus[CommandStatus["ESME_RBINDFAIL"] = 13] = "ESME_RBINDFAIL";
  CommandStatus[CommandStatus["ESME_RINVPASWD"] = 14] = "ESME_RINVPASWD";
  CommandStatus[CommandStatus["ESME_RINVSYSID"] = 15] = "ESME_RINVSYSID";
  CommandStatus[CommandStatus["ESME_RSUBMITFAIL"] = 69] = "ESME_RSUBMITFAIL";
  CommandStatus[CommandStatus["ESME_RTHROTTLED"] = 88] = "ESME_RTHROTTLED";
  CommandStatus[CommandStatus["ESME_RUNKNOWNERR"] = 255] = "ESME_RUNKNOWNERR";
})(CommandStatus2 ||= {});
var Ton2;
((Ton) => {
  Ton[Ton["Unknown"] = 0] = "Unknown";
  Ton[Ton["International"] = 1] = "International";
  Ton[Ton["National"] = 2] = "National";
  Ton[Ton["NetworkSpecific"] = 3] = "NetworkSpecific";
  Ton[Ton["Subscriber"] = 4] = "Subscriber";
  Ton[Ton["Alphanumeric"] = 5] = "Alphanumeric";
  Ton[Ton["Abbreviated"] = 6] = "Abbreviated";
})(Ton2 ||= {});
var Npi2;
((Npi) => {
  Npi[Npi["Unknown"] = 0] = "Unknown";
  Npi[Npi["Isdn"] = 1] = "Isdn";
  Npi[Npi["Data"] = 3] = "Data";
  Npi[Npi["Telex"] = 4] = "Telex";
  Npi[Npi["LandMobile"] = 6] = "LandMobile";
  Npi[Npi["National"] = 8] = "National";
  Npi[Npi["Private"] = 9] = "Private";
})(Npi2 ||= {});
var DataCoding2;
((DataCoding) => {
  DataCoding[DataCoding["Default"] = 0] = "Default";
  DataCoding[DataCoding["Ia5"] = 1] = "Ia5";
  DataCoding[DataCoding["Latin1"] = 3] = "Latin1";
  DataCoding[DataCoding["Jis"] = 5] = "Jis";
  DataCoding[DataCoding["Cyrillic"] = 6] = "Cyrillic";
  DataCoding[DataCoding["LatinHebrew"] = 7] = "LatinHebrew";
  DataCoding[DataCoding["Ucs2"] = 8] = "Ucs2";
})(DataCoding2 ||= {});
var ESM_DELIVERY_RECEIPT2 = 4;
var Tag2;
((Tag) => {
  Tag[Tag["MessagePayload"] = 1060] = "MessagePayload";
  Tag[Tag["ReceiptedMessageId"] = 30] = "ReceiptedMessageId";
  Tag[Tag["MessageState"] = 1063] = "MessageState";
  Tag[Tag["ScInterfaceVersion"] = 528] = "ScInterfaceVersion";
})(Tag2 ||= {});
function concat(chunks) {
  let total = 0;
  for (const c of chunks)
    total += c.length;
  const out = new Uint8Array(total);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}
function cOctetString(s) {
  const body = encoder.encode(s);
  const out = new Uint8Array(body.length + 1);
  out.set(body, 0);
  return out;
}
function u8(n) {
  return new Uint8Array([n & 255]);
}
function encodeTlv2(tlv) {
  if (tlv.value.length > 65535) {
    throw new ProtocolError2(`tlv value too long: ${tlv.value.length} bytes`, { protocol: PROTO });
  }
  const out = new Uint8Array(4 + tlv.value.length);
  const dv = new DataView(out.buffer);
  dv.setUint16(0, tlv.tag & 65535, false);
  dv.setUint16(2, tlv.value.length, false);
  out.set(tlv.value, 4);
  return out;
}
function encodePdu2(command, status, sequence, body) {
  const length = HEADER_LENGTH3 + body.length;
  const out = new Uint8Array(length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, length, false);
  dv.setUint32(4, command >>> 0, false);
  dv.setUint32(8, status >>> 0, false);
  dv.setUint32(12, sequence >>> 0, false);
  out.set(body, HEADER_LENGTH3);
  return out;
}
function encodeBind2(command, sequence, params) {
  const body = concat([
    cOctetString(params.systemId),
    cOctetString(params.password ?? ""),
    cOctetString(params.systemType ?? ""),
    u8(params.interfaceVersion ?? INTERFACE_VERSION_342),
    u8(params.addrTon ?? 0),
    u8(params.addrNpi ?? 0),
    cOctetString(params.addressRange ?? "")
  ]);
  return encodePdu2(command, 0, sequence, body);
}
function encodeSubmitSm2(sequence, params) {
  const sm = params.shortMessage ?? new Uint8Array(0);
  if (sm.length > MAX_SHORT_MESSAGE2) {
    throw new ProtocolError2(`short_message is ${sm.length} octets, max ${MAX_SHORT_MESSAGE2}`, {
      protocol: PROTO
    });
  }
  const chunks = [
    cOctetString(params.serviceType ?? ""),
    u8(params.sourceAddrTon ?? 0),
    u8(params.sourceAddrNpi ?? 0),
    cOctetString(params.sourceAddr ?? ""),
    u8(params.destAddrTon ?? 0),
    u8(params.destAddrNpi ?? 0),
    cOctetString(params.destinationAddr),
    u8(params.esmClass ?? 0),
    u8(params.protocolId ?? 0),
    u8(params.priorityFlag ?? 0),
    cOctetString(params.scheduleDeliveryTime ?? ""),
    cOctetString(params.validityPeriod ?? ""),
    u8(params.registeredDelivery ?? 0),
    u8(params.replaceIfPresentFlag ?? 0),
    u8(params.dataCoding ?? 0),
    u8(params.smDefaultMsgId ?? 0),
    u8(sm.length),
    sm
  ];
  for (const tlv of params.tlvs ?? [])
    chunks.push(encodeTlv2(tlv));
  return encodePdu2(4 /* SubmitSm */, 0, sequence, concat(chunks));
}
function encodeDeliverSmResp2(sequence, status = 0 /* ESME_ROK */) {
  return encodePdu2(2147483653 /* DeliverSmResp */, status, sequence, cOctetString(""));
}
function encodeEmpty2(command, sequence, status = 0 /* ESME_ROK */) {
  return encodePdu2(command, status, sequence, new Uint8Array(0));
}
function encodeGenericNack2(sequence, status) {
  return encodePdu2(2147483648 /* GenericNack */, status, sequence, new Uint8Array(0));
}

class Reader {
  #bytes;
  #view;
  #off;
  #end;
  constructor(bytes, off, end) {
    this.#bytes = bytes;
    this.#view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    this.#off = off;
    this.#end = end;
  }
  get remaining() {
    return this.#end - this.#off;
  }
  u8() {
    if (this.#off + 1 > this.#end) {
      throw new ProtocolError2("smpp pdu truncated reading a byte", { protocol: PROTO });
    }
    return this.#view.getUint8(this.#off++);
  }
  u16() {
    if (this.#off + 2 > this.#end) {
      throw new ProtocolError2("smpp pdu truncated reading a uint16", { protocol: PROTO });
    }
    const v = this.#view.getUint16(this.#off, false);
    this.#off += 2;
    return v;
  }
  octets(n) {
    if (this.#off + n > this.#end) {
      throw new ProtocolError2("smpp pdu truncated reading octets", { protocol: PROTO });
    }
    const out = this.#bytes.slice(this.#off, this.#off + n);
    this.#off += n;
    return out;
  }
  cString() {
    let i = this.#off;
    while (i < this.#end && this.#bytes[i] !== 0)
      i++;
    if (i >= this.#end) {
      throw new ProtocolError2("smpp c-octet string missing NUL terminator", { protocol: PROTO });
    }
    const value = decoder.decode(this.#bytes.subarray(this.#off, i));
    this.#off = i + 1;
    return value;
  }
}
function decodeHeader2(bytes) {
  if (bytes.length < HEADER_LENGTH3) {
    throw new ProtocolError2("smpp pdu shorter than the 16-byte header", { protocol: PROTO });
  }
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    commandLength: dv.getUint32(0, false),
    command: dv.getUint32(4, false),
    status: dv.getUint32(8, false),
    sequence: dv.getUint32(12, false)
  };
}
function decodeTlvs(r) {
  const tlvs = [];
  while (r.remaining >= 4) {
    const tag = r.u16();
    const length = r.u16();
    const value = r.octets(length);
    tlvs.push({ tag, value });
  }
  return tlvs;
}
function decodeSmBody(r) {
  const serviceType = r.cString();
  const sourceAddrTon = r.u8();
  const sourceAddrNpi = r.u8();
  const sourceAddr = r.cString();
  const destAddrTon = r.u8();
  const destAddrNpi = r.u8();
  const destinationAddr = r.cString();
  const esmClass = r.u8();
  const protocolId = r.u8();
  const priorityFlag = r.u8();
  const scheduleDeliveryTime = r.cString();
  const validityPeriod = r.cString();
  const registeredDelivery = r.u8();
  const replaceIfPresentFlag = r.u8();
  const dataCoding = r.u8();
  const smDefaultMsgId = r.u8();
  const smLength = r.u8();
  const shortMessage = r.octets(smLength);
  const tlvs = decodeTlvs(r);
  return {
    serviceType,
    sourceAddrTon,
    sourceAddrNpi,
    sourceAddr,
    destAddrTon,
    destAddrNpi,
    destinationAddr,
    esmClass,
    protocolId,
    priorityFlag,
    scheduleDeliveryTime,
    validityPeriod,
    registeredDelivery,
    replaceIfPresentFlag,
    dataCoding,
    smDefaultMsgId,
    shortMessage,
    tlvs
  };
}
function decodePdu2(bytes) {
  const header = decodeHeader2(bytes);
  const bodyEnd = Math.min(header.commandLength, bytes.length);
  const r = new Reader(bytes, HEADER_LENGTH3, bodyEnd);
  switch (header.command) {
    case 2147483650 /* BindTransmitterResp */:
    case 2147483649 /* BindReceiverResp */:
    case 2147483657 /* BindTransceiverResp */: {
      const systemId = r.remaining > 0 ? r.cString() : "";
      const tlvs = decodeTlvs(r);
      const command = header.command;
      return { ...header, command, systemId, tlvs };
    }
    case 2147483652 /* SubmitSmResp */: {
      const messageId = r.remaining > 0 ? r.cString() : "";
      return { ...header, command: 2147483652 /* SubmitSmResp */, messageId };
    }
    case 4 /* SubmitSm */:
      return { ...header, command: 4 /* SubmitSm */, ...decodeSmBody(r) };
    case 5 /* DeliverSm */:
      return { ...header, command: 5 /* DeliverSm */, ...decodeSmBody(r) };
    case 2147483653 /* DeliverSmResp */: {
      const messageId = r.remaining > 0 ? r.cString() : "";
      return { ...header, command: 2147483653 /* DeliverSmResp */, messageId };
    }
    case 21 /* EnquireLink */:
      return { ...header, command: 21 /* EnquireLink */ };
    case 2147483669 /* EnquireLinkResp */:
      return { ...header, command: 2147483669 /* EnquireLinkResp */ };
    case 6 /* Unbind */:
      return { ...header, command: 6 /* Unbind */ };
    case 2147483654 /* UnbindResp */:
      return { ...header, command: 2147483654 /* UnbindResp */ };
    case 2147483648 /* GenericNack */:
      return { ...header, command: 2147483648 /* GenericNack */ };
    default:
      throw new ProtocolError2(`unsupported or unexpected smpp command: 0x${header.command.toString(16)}`, { protocol: PROTO });
  }
}
function parseDeliveryReceipt2(text) {
  const receipt = {};
  const grab = (re) => text.match(re)?.[1];
  receipt.id = grab(/\bid:(\S+)/i);
  receipt.sub = grab(/\bsub:(\S+)/i);
  receipt.dlvrd = grab(/\bdlvrd:(\S+)/i);
  receipt.submitDate = grab(/\bsubmit date:(\S+)/i);
  receipt.doneDate = grab(/\bdone date:(\S+)/i);
  receipt.stat = grab(/\bstat:(\S+)/i);
  receipt.err = grab(/\berr:(\S+)/i);
  receipt.text = text.match(/\btext:(.*)$/i)?.[1];
  return receipt;
}

// src/smpp/index.ts
var PROTO2 = "smpp";
var DEFAULT_SMPP_PORT = 2775;
var DEFAULT_ENQUIRE_LINK_SECONDS = 30;
var decoder2 = new TextDecoder;
var defaultScheduler = {
  set: (fn, ms) => setInterval(fn, ms),
  clear: (handle) => clearInterval(handle)
};
function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

class MessageQueue {
  #queue = [];
  #waiters = [];
  #done = false;
  push(item) {
    if (this.#done)
      return;
    const waiter = this.#waiters.shift();
    if (waiter)
      waiter({ value: item, done: false });
    else
      this.#queue.push(item);
  }
  end() {
    if (this.#done)
      return;
    this.#done = true;
    for (const waiter of this.#waiters)
      waiter({ value: undefined, done: true });
    this.#waiters = [];
  }
  next() {
    const item = this.#queue.shift();
    if (item !== undefined)
      return Promise.resolve({ value: item, done: false });
    if (this.#done)
      return Promise.resolve({ value: undefined, done: true });
    return new Promise((resolve) => this.#waiters.push(resolve));
  }
}
function withTimeout(promise, ms) {
  if (ms === undefined)
    return promise;
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new TimeoutError2("smpp response timed out", { protocol: PROTO2 })), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
function encodeMessage(text, dataCoding) {
  if (dataCoding === 8 /* Ucs2 */) {
    const out = new Uint8Array(text.length * 2);
    const dv = new DataView(out.buffer);
    for (let i = 0;i < text.length; i++)
      dv.setUint16(i * 2, text.charCodeAt(i), false);
    return out;
  }
  const out = new Uint8Array(text.length);
  for (let i = 0;i < text.length; i++)
    out[i] = text.charCodeAt(i) & 255;
  return out;
}
function decodeMessage(payload, dataCoding) {
  if (dataCoding === 8 /* Ucs2 */) {
    const dv = new DataView(payload.buffer, payload.byteOffset, payload.byteLength);
    let out = "";
    for (let i = 0;i + 1 < payload.length; i += 2)
      out += String.fromCharCode(dv.getUint16(i, false));
    return out;
  }
  return decoder2.decode(payload);
}
async function readRawPdu(reader, timeoutMs) {
  try {
    const lenBytes = await reader.readN(4, timeoutMs);
    const commandLength = new DataView(lenBytes.buffer, lenBytes.byteOffset, lenBytes.byteLength).getUint32(0, false);
    if (commandLength < HEADER_LENGTH3 || commandLength > MAX_PDU_LENGTH2) {
      throw new ProtocolError2(`invalid smpp command_length ${commandLength}`, { protocol: PROTO2 });
    }
    const rest = commandLength > 4 ? await reader.readN(commandLength - 4, timeoutMs) : new Uint8Array(0);
    const full = new Uint8Array(commandLength);
    full.set(lenBytes, 0);
    full.set(rest, 4);
    return full;
  } catch (err) {
    if (err instanceof ConnectionError2)
      return null;
    throw err;
  }
}
function bindStatusError(status) {
  if (status === 14 /* ESME_RINVPASWD */ || status === 15 /* ESME_RINVSYSID */ || status === 13 /* ESME_RBINDFAIL */) {
    return new AuthError2(`smpp bind rejected (status 0x${status.toString(16)})`, {
      protocol: PROTO2
    });
  }
  return new ProtocolError2(`smpp bind failed (status 0x${status.toString(16)})`, {
    protocol: PROTO2
  });
}
function statusError(what, status) {
  return new ProtocolError2(`smpp ${what} failed (status 0x${status.toString(16)})`, {
    protocol: PROTO2
  });
}

class SmppSessionImpl {
  systemId;
  bindMode;
  #socket;
  #reader;
  #writer;
  #enquireLinkSeconds;
  #scheduler;
  #timeoutMs;
  #pending = new Map;
  #queue = new MessageQueue;
  #sequence = 1;
  #closed = false;
  #pumpError = null;
  #keepAliveHandle = null;
  constructor(socket, config) {
    this.#socket = socket;
    this.#reader = socket.reader;
    this.#writer = socket.writer;
    this.systemId = config.systemId;
    this.bindMode = config.bindMode;
    this.#enquireLinkSeconds = config.enquireLinkSeconds;
    this.#scheduler = config.scheduler;
    this.#timeoutMs = config.timeoutMs;
  }
  #nextSequence() {
    for (let i = 0;i < 2147483647; i++) {
      this.#sequence = this.#sequence >= 2147483647 ? 1 : this.#sequence + 1;
      if (!this.#pending.has(this.#sequence))
        return this.#sequence;
    }
    throw new ProtocolError2("exhausted smpp sequence numbers", { protocol: PROTO2 });
  }
  #assertOpen() {
    if (this.#closed)
      throw new ConnectionError2("smpp session is closed", { protocol: PROTO2 });
    if (this.#pumpError)
      throw this.#pumpError;
  }
  #write(bytes) {
    return this.#writer.write(bytes);
  }
  #awaitResponse(sequence) {
    const d = deferred();
    this.#pending.set(sequence, d);
    return d.promise;
  }
  #resolve(sequence, pdu2) {
    const waiter = this.#pending.get(sequence);
    if (waiter) {
      this.#pending.delete(sequence);
      waiter.resolve(pdu2);
    }
  }
  #reject(sequence, err) {
    const waiter = this.#pending.get(sequence);
    if (waiter) {
      this.#pending.delete(sequence);
      waiter.reject(err);
    }
  }
  _start() {
    this.#pump();
    if (this.#enquireLinkSeconds > 0) {
      this.#keepAliveHandle = this.#scheduler.set(() => {
        if (this.#closed)
          return;
        this.#write(encodeEmpty2(21 /* EnquireLink */, this.#nextSequence())).catch(() => {});
      }, this.#enquireLinkSeconds * 1000);
    }
  }
  async#pump() {
    try {
      for (;; ) {
        const raw = await readRawPdu(this.#reader);
        if (raw === null)
          break;
        let pdu2;
        try {
          pdu2 = decodePdu2(raw);
        } catch (err) {
          if (err instanceof ProtocolError2) {
            const header = decodeHeader2(raw);
            await this.#write(encodeGenericNack2(header.sequence, 3 /* ESME_RINVCMDID */)).catch(() => {});
            continue;
          }
          throw err;
        }
        await this.#dispatch(pdu2);
      }
    } catch (err) {
      if (!this.#closed)
        this.#pumpError = err;
    } finally {
      const reason = this.#pumpError ?? new ConnectionError2("smpp connection closed", { protocol: PROTO2 });
      for (const waiter of this.#pending.values())
        waiter.reject(reason);
      this.#pending.clear();
      this.#queue.end();
    }
  }
  async#dispatch(pdu2) {
    switch (pdu2.command) {
      case 2147483652 /* SubmitSmResp */:
      case 2147483654 /* UnbindResp */:
      case 2147483669 /* EnquireLinkResp */:
        this.#resolve(pdu2.sequence, pdu2);
        return;
      case 2147483648 /* GenericNack */:
        this.#reject(pdu2.sequence, new ProtocolError2(`smsc returned generic_nack (status 0x${pdu2.status.toString(16)})`, {
          protocol: PROTO2
        }));
        return;
      case 5 /* DeliverSm */: {
        await this.#write(encodeDeliverSmResp2(pdu2.sequence, 0 /* ESME_ROK */));
        this.#queue.push(toDeliverMessage(pdu2));
        return;
      }
      case 21 /* EnquireLink */:
        await this.#write(encodeEmpty2(2147483669 /* EnquireLinkResp */, pdu2.sequence));
        return;
      case 6 /* Unbind */:
        await this.#write(encodeEmpty2(2147483654 /* UnbindResp */, pdu2.sequence));
        this.#queue.end();
        return;
      default:
        await this.#write(encodeGenericNack2(pdu2.sequence, 3 /* ESME_RINVCMDID */));
        return;
    }
  }
  async submit(opts) {
    this.#assertOpen();
    if (this.bindMode === "receiver") {
      throw new ProtocolError2("cannot submit on a receiver-only bind", { protocol: PROTO2 });
    }
    const dataCoding = opts.dataCoding ?? 0 /* Default */;
    const body = typeof opts.message === "string" ? encodeMessage(opts.message, dataCoding) : opts.message;
    const tlvs = [...opts.tlvs ?? []];
    let shortMessage = body;
    if (body.length > MAX_SHORT_MESSAGE2) {
      tlvs.push({ tag: 1060 /* MessagePayload */, value: body });
      shortMessage = new Uint8Array(0);
    }
    const registeredDelivery = typeof opts.registeredDelivery === "boolean" ? opts.registeredDelivery ? 1 : 0 : opts.registeredDelivery ?? 0;
    const sequence = this.#nextSequence();
    const response = this.#awaitResponse(sequence);
    await this.#write(encodeSubmitSm2(sequence, {
      serviceType: opts.serviceType,
      sourceAddrTon: opts.sourceTon ?? 1 /* International */,
      sourceAddrNpi: opts.sourceNpi ?? 1 /* Isdn */,
      sourceAddr: opts.source ?? "",
      destAddrTon: opts.destTon ?? 1 /* International */,
      destAddrNpi: opts.destNpi ?? 1 /* Isdn */,
      destinationAddr: opts.destination,
      esmClass: opts.esmClass ?? 0,
      priorityFlag: opts.priorityFlag ?? 0,
      scheduleDeliveryTime: opts.scheduleDeliveryTime,
      validityPeriod: opts.validityPeriod,
      registeredDelivery,
      dataCoding,
      shortMessage,
      tlvs
    }));
    const resp = await withTimeout(response, this.#timeoutMs);
    if (resp.command !== 2147483652 /* SubmitSmResp */) {
      throw new ProtocolError2(`expected submit_sm_resp, got 0x${resp.command.toString(16)}`, {
        protocol: PROTO2
      });
    }
    if (resp.status !== 0 /* ESME_ROK */)
      throw statusError("submit_sm", resp.status);
    return resp.messageId;
  }
  messages() {
    const queue = this.#queue;
    return {
      [Symbol.asyncIterator]() {
        return { next: () => queue.next() };
      }
    };
  }
  async enquireLink() {
    this.#assertOpen();
    const sequence = this.#nextSequence();
    const response = this.#awaitResponse(sequence);
    await this.#write(encodeEmpty2(21 /* EnquireLink */, sequence));
    await withTimeout(response, this.#timeoutMs);
  }
  async unbind() {
    if (this.#closed)
      return;
    const sequence = this.#nextSequence();
    const response = this.#awaitResponse(sequence);
    await this.#write(encodeEmpty2(6 /* Unbind */, sequence));
    try {
      await withTimeout(response, this.#timeoutMs);
    } catch {}
  }
  async close() {
    if (this.#closed)
      return;
    this.#closed = true;
    if (this.#keepAliveHandle !== null)
      this.#scheduler.clear(this.#keepAliveHandle);
    this.#queue.end();
    try {
      await this.#write(encodeEmpty2(6 /* Unbind */, this.#nextSequence()));
    } catch {}
    await this.#socket.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
function toDeliverMessage(pdu2) {
  const mp = pdu2.tlvs.find((t) => t.tag === 1060 /* MessagePayload */);
  const payload = mp ? mp.value : pdu2.shortMessage;
  const text = () => decodeMessage(payload, pdu2.dataCoding);
  return {
    source: pdu2.sourceAddr,
    destination: pdu2.destinationAddr,
    dataCoding: pdu2.dataCoding,
    esmClass: pdu2.esmClass,
    payload,
    isDeliveryReceipt: (pdu2.esmClass & ESM_DELIVERY_RECEIPT2) !== 0,
    sequence: pdu2.sequence,
    tlvs: pdu2.tlvs,
    text,
    receipt: () => parseDeliveryReceipt2(text())
  };
}
async function _connectOverSocket8(socket, opts) {
  const bindMode = opts.bindMode ?? "transceiver";
  const command = bindMode === "transmitter" ? 2 /* BindTransmitter */ : bindMode === "receiver" ? 1 /* BindReceiver */ : 9 /* BindTransceiver */;
  const expected = bindMode === "transmitter" ? 2147483650 /* BindTransmitterResp */ : bindMode === "receiver" ? 2147483649 /* BindReceiverResp */ : 2147483657 /* BindTransceiverResp */;
  await socket.writer.write(encodeBind2(command, 1, {
    systemId: opts.systemId,
    password: opts.password,
    systemType: opts.systemType,
    interfaceVersion: opts.interfaceVersion,
    addrTon: opts.addrTon,
    addrNpi: opts.addrNpi,
    addressRange: opts.addressRange
  }));
  const raw = await readRawPdu(socket.reader, opts.timeoutMs);
  if (raw === null) {
    throw new ConnectionError2("smpp connection closed before the bind response", {
      protocol: PROTO2
    });
  }
  const resp = decodePdu2(raw);
  if (resp.command === 2147483648 /* GenericNack */)
    throw statusError("bind", resp.status);
  if (resp.command !== expected) {
    throw new ProtocolError2(`expected bind response 0x${expected.toString(16)}, got 0x${resp.command.toString(16)}`, { protocol: PROTO2 });
  }
  if (resp.status !== 0 /* ESME_ROK */)
    throw bindStatusError(resp.status);
  const session = new SmppSessionImpl(socket, {
    bindMode,
    systemId: resp.systemId,
    enquireLinkSeconds: opts.enquireLinkSeconds ?? DEFAULT_ENQUIRE_LINK_SECONDS,
    scheduler: opts.scheduler ?? defaultScheduler,
    timeoutMs: opts.timeoutMs
  });
  session._start();
  return session;
}
async function connect12(opts) {
  const port = opts.port ?? DEFAULT_SMPP_PORT;
  const socket = await connect21({
    hostname: opts.hostname,
    port,
    tls: opts.tls === "implicit" ? "on" : "off",
    connectTimeoutMs: opts.timeoutMs
  });
  try {
    return await _connectOverSocket8(socket, opts);
  } catch (err) {
    await socket.close().catch(() => {});
    throw err;
  }
}
async function sendMessage2(opts) {
  const session = await connect12({ ...opts, bindMode: opts.bindMode ?? "transmitter" });
  try {
    return await session.submit(opts);
  } finally {
    await session.close();
  }
}

export { HEADER_LENGTH3, INTERFACE_VERSION_342, MAX_PDU_LENGTH2, MAX_SHORT_MESSAGE2, Command2, CommandStatus2, Ton2, Npi2, DataCoding2, ESM_DELIVERY_RECEIPT2, Tag2, encodeTlv2, encodePdu2, encodeBind2, encodeSubmitSm2, encodeDeliverSmResp2, encodeEmpty2, encodeGenericNack2, decodeHeader2, decodePdu2, parseDeliveryReceipt2, _connectOverSocket8, connect12, sendMessage2, exports_smpp };

//# debugId=92D0C1231005D1F464756E2164756E21
//# sourceMappingURL=chunk-dbejx6ww.js.map
