import {
  toBase642
} from "./chunk-8fv8c29h.js";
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

// src/irc/index.ts
var exports_irc = {};
__export(exports_irc, {
  CHANNEL_PREFIXES: () => CHANNEL_PREFIXES2,
  ERR_BADCHANNELKEY: () => ERR_BADCHANNELKEY2,
  ERR_BANNEDFROMCHAN: () => ERR_BANNEDFROMCHAN2,
  ERR_CHANNELISFULL: () => ERR_CHANNELISFULL2,
  ERR_ERRONEUSNICKNAME: () => ERR_ERRONEUSNICKNAME2,
  ERR_INVITEONLYCHAN: () => ERR_INVITEONLYCHAN2,
  ERR_NEEDMOREPARAMS: () => ERR_NEEDMOREPARAMS2,
  ERR_NICKCOLLISION: () => ERR_NICKCOLLISION2,
  ERR_NICKLOCKED: () => ERR_NICKLOCKED2,
  ERR_NICKNAMEINUSE: () => ERR_NICKNAMEINUSE2,
  ERR_NONICKNAMEGIVEN: () => ERR_NONICKNAMEGIVEN2,
  ERR_NOSUCHCHANNEL: () => ERR_NOSUCHCHANNEL2,
  ERR_NOSUCHNICK: () => ERR_NOSUCHNICK2,
  ERR_NOTREGISTERED: () => ERR_NOTREGISTERED2,
  ERR_PASSWDMISMATCH: () => ERR_PASSWDMISMATCH2,
  ERR_SASLABORTED: () => ERR_SASLABORTED2,
  ERR_SASLALREADY: () => ERR_SASLALREADY2,
  ERR_SASLFAIL: () => ERR_SASLFAIL2,
  ERR_SASLTOOLONG: () => ERR_SASLTOOLONG2,
  ERR_UNKNOWNCOMMAND: () => ERR_UNKNOWNCOMMAND2,
  ERR_YOUREBANNEDCREEP: () => ERR_YOUREBANNEDCREEP2,
  NUMERICS: () => NUMERICS2,
  RPL_AWAY: () => RPL_AWAY2,
  RPL_CHANNELMODEIS: () => RPL_CHANNELMODEIS2,
  RPL_CREATED: () => RPL_CREATED2,
  RPL_ENDOFMOTD: () => RPL_ENDOFMOTD2,
  RPL_ENDOFNAMES: () => RPL_ENDOFNAMES2,
  RPL_ENDOFWHOIS: () => RPL_ENDOFWHOIS2,
  RPL_ISUPPORT: () => RPL_ISUPPORT2,
  RPL_LIST: () => RPL_LIST2,
  RPL_LISTEND: () => RPL_LISTEND2,
  RPL_LISTSTART: () => RPL_LISTSTART2,
  RPL_LOGGEDIN: () => RPL_LOGGEDIN2,
  RPL_LOGGEDOUT: () => RPL_LOGGEDOUT2,
  RPL_MOTD: () => RPL_MOTD2,
  RPL_MOTDSTART: () => RPL_MOTDSTART2,
  RPL_MYINFO: () => RPL_MYINFO2,
  RPL_NAMREPLY: () => RPL_NAMREPLY2,
  RPL_NOTOPIC: () => RPL_NOTOPIC2,
  RPL_SASLSUCCESS: () => RPL_SASLSUCCESS2,
  RPL_TOPIC: () => RPL_TOPIC2,
  RPL_TOPICWHOTIME: () => RPL_TOPICWHOTIME2,
  RPL_UMODEIS: () => RPL_UMODEIS2,
  RPL_WELCOME: () => RPL_WELCOME2,
  RPL_WHOISACCOUNT: () => RPL_WHOISACCOUNT2,
  RPL_WHOISCHANNELS: () => RPL_WHOISCHANNELS2,
  RPL_WHOISIDLE: () => RPL_WHOISIDLE2,
  RPL_WHOISOPERATOR: () => RPL_WHOISOPERATOR2,
  RPL_WHOISSERVER: () => RPL_WHOISSERVER2,
  RPL_WHOISUSER: () => RPL_WHOISUSER2,
  RPL_YOURHOST: () => RPL_YOURHOST2,
  _connectOverSocket: () => _connectOverSocket4,
  connect: () => connect4,
  escapeTagValue: () => escapeTagValue2,
  formatMessage: () => formatMessage2,
  isChannelName: () => isChannelName2,
  parseCtcp: () => parseCtcp2,
  parseMessage: () => parseMessage2,
  unescapeTagValue: () => unescapeTagValue2
});

// src/irc/message.ts
var RPL_WELCOME2 = "001";
var RPL_YOURHOST2 = "002";
var RPL_CREATED2 = "003";
var RPL_MYINFO2 = "004";
var RPL_ISUPPORT2 = "005";
var RPL_UMODEIS2 = "221";
var RPL_AWAY2 = "301";
var RPL_WHOISUSER2 = "311";
var RPL_WHOISSERVER2 = "312";
var RPL_WHOISOPERATOR2 = "313";
var RPL_WHOISIDLE2 = "317";
var RPL_ENDOFWHOIS2 = "318";
var RPL_WHOISCHANNELS2 = "319";
var RPL_WHOISACCOUNT2 = "330";
var RPL_LISTSTART2 = "321";
var RPL_LIST2 = "322";
var RPL_LISTEND2 = "323";
var RPL_CHANNELMODEIS2 = "324";
var RPL_NOTOPIC2 = "331";
var RPL_TOPIC2 = "332";
var RPL_TOPICWHOTIME2 = "333";
var RPL_NAMREPLY2 = "353";
var RPL_ENDOFNAMES2 = "366";
var RPL_MOTD2 = "372";
var RPL_MOTDSTART2 = "375";
var RPL_ENDOFMOTD2 = "376";
var ERR_NOSUCHNICK2 = "401";
var ERR_NOSUCHCHANNEL2 = "403";
var ERR_UNKNOWNCOMMAND2 = "421";
var ERR_NONICKNAMEGIVEN2 = "431";
var ERR_ERRONEUSNICKNAME2 = "432";
var ERR_NICKNAMEINUSE2 = "433";
var ERR_NICKCOLLISION2 = "436";
var ERR_NOTREGISTERED2 = "451";
var ERR_NEEDMOREPARAMS2 = "461";
var ERR_PASSWDMISMATCH2 = "464";
var ERR_YOUREBANNEDCREEP2 = "465";
var ERR_CHANNELISFULL2 = "471";
var ERR_INVITEONLYCHAN2 = "473";
var ERR_BANNEDFROMCHAN2 = "474";
var ERR_BADCHANNELKEY2 = "475";
var RPL_LOGGEDIN2 = "900";
var RPL_LOGGEDOUT2 = "901";
var ERR_NICKLOCKED2 = "902";
var RPL_SASLSUCCESS2 = "903";
var ERR_SASLFAIL2 = "904";
var ERR_SASLTOOLONG2 = "905";
var ERR_SASLABORTED2 = "906";
var ERR_SASLALREADY2 = "907";
var NUMERICS2 = {
  RPL_WELCOME: RPL_WELCOME2,
  RPL_YOURHOST: RPL_YOURHOST2,
  RPL_CREATED: RPL_CREATED2,
  RPL_MYINFO: RPL_MYINFO2,
  RPL_ISUPPORT: RPL_ISUPPORT2,
  RPL_UMODEIS: RPL_UMODEIS2,
  RPL_AWAY: RPL_AWAY2,
  RPL_WHOISUSER: RPL_WHOISUSER2,
  RPL_WHOISSERVER: RPL_WHOISSERVER2,
  RPL_WHOISOPERATOR: RPL_WHOISOPERATOR2,
  RPL_WHOISIDLE: RPL_WHOISIDLE2,
  RPL_ENDOFWHOIS: RPL_ENDOFWHOIS2,
  RPL_WHOISCHANNELS: RPL_WHOISCHANNELS2,
  RPL_WHOISACCOUNT: RPL_WHOISACCOUNT2,
  RPL_LISTSTART: RPL_LISTSTART2,
  RPL_LIST: RPL_LIST2,
  RPL_LISTEND: RPL_LISTEND2,
  RPL_CHANNELMODEIS: RPL_CHANNELMODEIS2,
  RPL_NOTOPIC: RPL_NOTOPIC2,
  RPL_TOPIC: RPL_TOPIC2,
  RPL_TOPICWHOTIME: RPL_TOPICWHOTIME2,
  RPL_NAMREPLY: RPL_NAMREPLY2,
  RPL_ENDOFNAMES: RPL_ENDOFNAMES2,
  RPL_MOTD: RPL_MOTD2,
  RPL_MOTDSTART: RPL_MOTDSTART2,
  RPL_ENDOFMOTD: RPL_ENDOFMOTD2,
  ERR_NOSUCHNICK: ERR_NOSUCHNICK2,
  ERR_NOSUCHCHANNEL: ERR_NOSUCHCHANNEL2,
  ERR_UNKNOWNCOMMAND: ERR_UNKNOWNCOMMAND2,
  ERR_NONICKNAMEGIVEN: ERR_NONICKNAMEGIVEN2,
  ERR_ERRONEUSNICKNAME: ERR_ERRONEUSNICKNAME2,
  ERR_NICKNAMEINUSE: ERR_NICKNAMEINUSE2,
  ERR_NICKCOLLISION: ERR_NICKCOLLISION2,
  ERR_NOTREGISTERED: ERR_NOTREGISTERED2,
  ERR_NEEDMOREPARAMS: ERR_NEEDMOREPARAMS2,
  ERR_PASSWDMISMATCH: ERR_PASSWDMISMATCH2,
  ERR_YOUREBANNEDCREEP: ERR_YOUREBANNEDCREEP2,
  ERR_CHANNELISFULL: ERR_CHANNELISFULL2,
  ERR_INVITEONLYCHAN: ERR_INVITEONLYCHAN2,
  ERR_BANNEDFROMCHAN: ERR_BANNEDFROMCHAN2,
  ERR_BADCHANNELKEY: ERR_BADCHANNELKEY2,
  RPL_LOGGEDIN: RPL_LOGGEDIN2,
  RPL_LOGGEDOUT: RPL_LOGGEDOUT2,
  ERR_NICKLOCKED: ERR_NICKLOCKED2,
  RPL_SASLSUCCESS: RPL_SASLSUCCESS2,
  ERR_SASLFAIL: ERR_SASLFAIL2,
  ERR_SASLTOOLONG: ERR_SASLTOOLONG2,
  ERR_SASLABORTED: ERR_SASLABORTED2,
  ERR_SASLALREADY: ERR_SASLALREADY2
};
var CHANNEL_PREFIXES2 = "#&+!";
function escapeTagValue2(value) {
  let out = "";
  for (const ch of value) {
    if (ch === ";")
      out += "\\:";
    else if (ch === " ")
      out += "\\s";
    else if (ch === "\\")
      out += "\\\\";
    else if (ch === "\r")
      out += "\\r";
    else if (ch === `
`)
      out += "\\n";
    else
      out += ch;
  }
  return out;
}
function unescapeTagValue2(value) {
  let out = "";
  for (let i = 0;i < value.length; i++) {
    if (value[i] !== "\\") {
      out += value[i];
      continue;
    }
    const next = value[++i];
    if (next === undefined)
      break;
    if (next === ":")
      out += ";";
    else if (next === "s")
      out += " ";
    else if (next === "\\")
      out += "\\";
    else if (next === "r")
      out += "\r";
    else if (next === "n")
      out += `
`;
    else
      out += next;
  }
  return out;
}
function parseTags(raw) {
  const tags = {};
  for (const part of raw.split(";")) {
    if (part === "")
      continue;
    const eq = part.indexOf("=");
    if (eq === -1)
      tags[part] = "";
    else
      tags[part.slice(0, eq)] = unescapeTagValue2(part.slice(eq + 1));
  }
  return tags;
}
function formatTags(tags) {
  const parts = [];
  for (const [key, value] of Object.entries(tags)) {
    parts.push(value === "" ? key : `${key}=${escapeTagValue2(value)}`);
  }
  return parts.join(";");
}
function parsePrefix(raw) {
  const prefix = { raw };
  const at = raw.indexOf("@");
  let namePart = raw;
  if (at !== -1) {
    prefix.host = raw.slice(at + 1);
    namePart = raw.slice(0, at);
  }
  const bang = namePart.indexOf("!");
  if (bang !== -1) {
    prefix.nick = namePart.slice(0, bang);
    prefix.user = namePart.slice(bang + 1);
  } else if (at !== -1) {
    prefix.nick = namePart;
  } else if (!namePart.includes(".")) {
    prefix.nick = namePart;
  }
  return prefix;
}
function parseMessage2(line) {
  let rest = line;
  const msg = { command: "", params: [] };
  if (rest.startsWith("@")) {
    const sp = rest.indexOf(" ");
    const tagStr = sp === -1 ? rest.slice(1) : rest.slice(1, sp);
    msg.tags = parseTags(tagStr);
    rest = sp === -1 ? "" : rest.slice(sp + 1);
  }
  rest = rest.replace(/^ +/, "");
  if (rest.startsWith(":")) {
    const sp = rest.indexOf(" ");
    const prefixStr = sp === -1 ? rest.slice(1) : rest.slice(1, sp);
    msg.prefix = parsePrefix(prefixStr);
    rest = sp === -1 ? "" : rest.slice(sp + 1);
  }
  rest = rest.replace(/^ +/, "");
  {
    const sp = rest.indexOf(" ");
    if (sp === -1) {
      msg.command = rest.toUpperCase();
      return msg;
    }
    msg.command = rest.slice(0, sp).toUpperCase();
    rest = rest.slice(sp + 1);
  }
  for (;; ) {
    rest = rest.replace(/^ +/, "");
    if (rest === "")
      break;
    if (rest.startsWith(":")) {
      msg.params.push(rest.slice(1));
      break;
    }
    const sp = rest.indexOf(" ");
    if (sp === -1) {
      msg.params.push(rest);
      break;
    }
    msg.params.push(rest.slice(0, sp));
    rest = rest.slice(sp + 1);
  }
  return msg;
}
function formatPrefix(prefix) {
  if (typeof prefix === "string")
    return prefix;
  if (prefix.raw)
    return prefix.raw;
  let s = prefix.nick ?? "";
  if (prefix.user)
    s += `!${prefix.user}`;
  if (prefix.host)
    s += `@${prefix.host}`;
  return s;
}
function formatMessage2(msg) {
  let out = "";
  if (msg.tags && Object.keys(msg.tags).length > 0)
    out += `@${formatTags(msg.tags)} `;
  if (msg.prefix !== undefined)
    out += `:${formatPrefix(msg.prefix)} `;
  out += msg.command;
  const params = msg.params ?? [];
  for (let i = 0;i < params.length; i++) {
    const p = params[i];
    const last = i === params.length - 1;
    if (last && (p === "" || p.includes(" ") || p.startsWith(":")))
      out += ` :${p}`;
    else
      out += ` ${p}`;
  }
  return out;
}
function isChannelName2(target) {
  return target.length > 0 && CHANNEL_PREFIXES2.includes(target[0]);
}
function parseCtcp2(text) {
  const X = "\x01";
  if (text.length < 2 || text[0] !== X)
    return;
  let inner = text.slice(1);
  if (inner.endsWith(X))
    inner = inner.slice(0, -1);
  const sp = inner.indexOf(" ");
  if (sp === -1)
    return { command: inner.toUpperCase(), args: "" };
  return { command: inner.slice(0, sp).toUpperCase(), args: inner.slice(sp + 1) };
}

// src/irc/index.ts
var PROTO = "irc";
var DEFAULT_PORT = 6667;
var DEFAULT_TLS_PORT = 6697;
var DEFAULT_TIMEOUT_MS = 15000;
var MAX_LINE_PAYLOAD = 400;
var decoder = new TextDecoder;
var encoder = new TextEncoder;
var MEMBERSHIP_PREFIXES = "~&@%+";

class Queue {
  #items = [];
  #waiters = [];
  #done = false;
  push(item) {
    if (this.#done)
      return;
    const w = this.#waiters.shift();
    if (w)
      w({ value: item, done: false });
    else
      this.#items.push(item);
  }
  end() {
    if (this.#done)
      return;
    this.#done = true;
    for (const w of this.#waiters)
      w({ value: undefined, done: true });
    this.#waiters = [];
  }
  next() {
    const item = this.#items.shift();
    if (item !== undefined)
      return Promise.resolve({ value: item, done: false });
    if (this.#done)
      return Promise.resolve({ value: undefined, done: true });
    return new Promise((r) => this.#waiters.push(r));
  }
}

class Fanout {
  #consumers = new Set;
  push(item) {
    for (const q of this.#consumers)
      q.push(item);
  }
  end() {
    for (const q of this.#consumers)
      q.end();
    this.#consumers.clear();
  }
  consumer() {
    const q = new Queue;
    this.#consumers.add(q);
    const remove = () => {
      this.#consumers.delete(q);
      q.end();
    };
    return {
      [Symbol.asyncIterator]: () => ({
        next: () => q.next(),
        return: () => {
          remove();
          return Promise.resolve({ value: undefined, done: true });
        }
      })
    };
  }
}
function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

class IrcSessionImpl {
  #nick;
  #socket;
  #writer;
  #reader;
  #opts;
  #timeoutMs;
  #messages = new Fanout;
  #events = new Fanout;
  #channels = new Set;
  #names = new Map;
  #topicWaiters = new Map;
  #whois = new Map;
  #nickChange = null;
  #closed = false;
  #pumpError = null;
  constructor(socket, opts, registeredNick) {
    this.#socket = socket;
    this.#writer = socket.writer;
    this.#reader = socket.reader;
    this.#opts = opts;
    this.#timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.#nick = registeredNick;
  }
  get nick() {
    return this.#nick;
  }
  startPump() {
    this.#pump();
  }
  async#pump() {
    try {
      for (;; ) {
        const raw = await this.#reader.readLine();
        await this.#dispatch(raw);
      }
    } catch (err) {
      if (!this.#closed)
        this.#pumpError = err;
    } finally {
      this.#endAll();
    }
  }
  async#dispatch(raw) {
    if (raw === "")
      return;
    const msg = parseMessage2(raw);
    const cmd = msg.command;
    if (cmd === "PING") {
      const token = msg.params[msg.params.length - 1];
      await this.#writer.writeLine(token !== undefined ? `PONG :${token}` : "PONG").catch(() => {});
      return;
    }
    if (cmd === "ERROR") {
      this.#pumpError = classifyError(msg.params.join(" "));
      throw this.#pumpError;
    }
    if (cmd === "PRIVMSG" || cmd === "NOTICE") {
      this.#routeChat(msg, cmd);
      return;
    }
    this.#handleStateful(msg);
    this.#events.push({
      command: cmd,
      prefix: msg.prefix,
      params: msg.params,
      tags: msg.tags ?? {},
      raw
    });
  }
  #routeChat(msg, cmd) {
    const target = msg.params[0] ?? "";
    const rawText = msg.params[1] ?? "";
    const ctcp = parseCtcp2(rawText);
    this.#messages.push({
      from: msg.prefix?.nick ?? msg.prefix?.raw ?? "",
      target,
      text: ctcp ? ctcp.args : rawText,
      type: cmd === "NOTICE" ? "notice" : "privmsg",
      isChannel: isChannelName2(target),
      tags: msg.tags ?? {},
      ctcp,
      element: msg
    });
  }
  #handleStateful(msg) {
    switch (msg.command) {
      case "NICK": {
        const from = msg.prefix?.nick;
        const to = msg.params[0];
        if (to === undefined)
          return;
        if (from !== undefined && from === this.#nick)
          this.#nick = to;
        if (this.#nickChange && from === this.#nickChange.target) {
          this.#nick = to;
          const w = this.#nickChange.waiter;
          this.#nickChange = null;
          w.resolve();
        }
        return;
      }
      case "KICK": {
        const channel = msg.params[0];
        const who = msg.params[1];
        if (channel && who === this.#nick) {
          this.#channels.delete(channel.toLowerCase());
          if (this.#opts.autoRejoin && !this.#closed) {
            this.#writer.writeLine(`JOIN ${channel}`).catch(() => {});
            this.#channels.add(channel.toLowerCase());
          }
        }
        return;
      }
      case RPL_NAMREPLY2: {
        const channel = msg.params[2];
        const list = msg.params[msg.params.length - 1] ?? "";
        if (!channel)
          return;
        const pending = this.#namesFor(channel.toLowerCase());
        for (const raw of list.split(" ")) {
          if (raw)
            pending.names.push(stripMembershipPrefix(raw));
        }
        return;
      }
      case RPL_ENDOFNAMES2: {
        const channel = msg.params[1];
        if (!channel)
          return;
        const key = channel.toLowerCase();
        const pending = this.#names.get(key);
        if (!pending)
          return;
        this.#names.delete(key);
        for (const w of pending.waiters)
          w.resolve(pending.names);
        return;
      }
      case RPL_TOPIC2: {
        this.#resolveTopic(msg.params[1], msg.params[msg.params.length - 1] ?? "");
        return;
      }
      case RPL_NOTOPIC2: {
        this.#resolveTopic(msg.params[1], "");
        return;
      }
      case RPL_WHOISUSER2: {
        const w = this.#whoisFor(msg.params[1]);
        if (!w)
          return;
        w.info.user = msg.params[2];
        w.info.host = msg.params[3];
        w.info.realname = msg.params[msg.params.length - 1];
        return;
      }
      case RPL_WHOISSERVER2: {
        const w = this.#whoisFor(msg.params[1]);
        if (!w)
          return;
        w.info.server = msg.params[2];
        w.info.serverInfo = msg.params[msg.params.length - 1];
        return;
      }
      case RPL_WHOISOPERATOR2: {
        const w = this.#whoisFor(msg.params[1]);
        if (w)
          w.info.operator = true;
        return;
      }
      case RPL_WHOISIDLE2: {
        const w = this.#whoisFor(msg.params[1]);
        if (w) {
          const idle = Number(msg.params[2]);
          if (Number.isFinite(idle))
            w.info.idleSeconds = idle;
        }
        return;
      }
      case RPL_WHOISCHANNELS2: {
        const w = this.#whoisFor(msg.params[1]);
        if (!w)
          return;
        const chans = (msg.params[msg.params.length - 1] ?? "").split(" ").filter(Boolean).map(stripMembershipPrefix);
        w.info.channels = [...w.info.channels ?? [], ...chans];
        return;
      }
      case RPL_WHOISACCOUNT2: {
        const w = this.#whoisFor(msg.params[1]);
        if (w)
          w.info.account = msg.params[2];
        return;
      }
      case RPL_ENDOFWHOIS2: {
        const key = (msg.params[1] ?? "").toLowerCase();
        const w = this.#whois.get(key);
        if (!w)
          return;
        this.#whois.delete(key);
        w.waiter.resolve(w.info);
        return;
      }
      case ERR_NICKNAMEINUSE2:
      case ERR_NICKCOLLISION2:
      case ERR_ERRONEUSNICKNAME2: {
        if (this.#nickChange) {
          const w = this.#nickChange.waiter;
          this.#nickChange = null;
          w.reject(new AuthError2(`nick change rejected (${msg.command}): ${msg.params.join(" ")}`, {
            protocol: PROTO
          }));
        }
        return;
      }
      default:
        return;
    }
  }
  #namesFor(key) {
    let pending = this.#names.get(key);
    if (!pending) {
      pending = { names: [], waiters: [] };
      this.#names.set(key, pending);
    }
    return pending;
  }
  #whoisFor(nick) {
    if (nick === undefined)
      return;
    return this.#whois.get(nick.toLowerCase());
  }
  #resolveTopic(channel, topic) {
    if (!channel)
      return;
    const key = channel.toLowerCase();
    const waiters = this.#topicWaiters.get(key);
    if (!waiters || waiters.length === 0)
      return;
    this.#topicWaiters.delete(key);
    for (const w of waiters)
      w.resolve(topic);
  }
  #endAll() {
    const reason = this.#pumpError ?? new ConnectionError2("irc connection closed", { protocol: PROTO });
    this.#messages.end();
    this.#events.end();
    for (const pending of this.#names.values()) {
      for (const w of pending.waiters)
        w.reject(reason);
    }
    this.#names.clear();
    for (const waiters of this.#topicWaiters.values()) {
      for (const w of waiters)
        w.reject(reason);
    }
    this.#topicWaiters.clear();
    for (const w of this.#whois.values())
      w.waiter.reject(reason);
    this.#whois.clear();
    if (this.#nickChange) {
      this.#nickChange.waiter.reject(reason);
      this.#nickChange = null;
    }
  }
  #assertOpen() {
    if (this.#closed)
      throw new ConnectionError2("irc session is closed", { protocol: PROTO });
    if (this.#pumpError)
      throw this.#pumpError;
  }
  #withTimeout(p, what) {
    const ms = this.#timeoutMs;
    let timer;
    const t = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new TimeoutError2(`${what} timed out`, { protocol: PROTO })), ms);
    });
    return Promise.race([p, t]).finally(() => clearTimeout(timer));
  }
  async join(channel, key) {
    this.#assertOpen();
    this.#channels.add(channel.toLowerCase());
    await this.#writer.writeLine(key ? `JOIN ${channel} ${key}` : `JOIN ${channel}`);
  }
  async part(channel, reason) {
    this.#assertOpen();
    this.#channels.delete(channel.toLowerCase());
    await this.#writer.writeLine(reason ? `PART ${channel} :${reason}` : `PART ${channel}`);
  }
  say(target, text) {
    return this.#sendText("PRIVMSG", target, text);
  }
  notice(target, text) {
    return this.#sendText("NOTICE", target, text);
  }
  async action(target, text) {
    this.#assertOpen();
    const body = `\x01ACTION ${text.replace(/[\r\n]+/g, " ")}\x01`;
    await this.#writer.writeLine(`PRIVMSG ${target} :${body}`);
  }
  async#sendText(command, target, text) {
    this.#assertOpen();
    for (const line of text.split(/\r\n|\r|\n/)) {
      let remaining = line;
      do {
        const chunk = remaining.slice(0, MAX_LINE_PAYLOAD);
        remaining = remaining.slice(MAX_LINE_PAYLOAD);
        await this.#writer.writeLine(`${command} ${target} :${chunk}`);
      } while (remaining.length > 0);
    }
  }
  messages() {
    return this.#messages.consumer();
  }
  events() {
    return this.#events.consumer();
  }
  async names(channel) {
    this.#assertOpen();
    const key = channel.toLowerCase();
    const pending = this.#namesFor(key);
    const d = deferred();
    pending.waiters.push(d);
    await this.#writer.writeLine(`NAMES ${channel}`);
    return this.#withTimeout(d.promise, `names(${channel})`);
  }
  async topic(channel, text) {
    this.#assertOpen();
    if (text !== undefined) {
      await this.#writer.writeLine(`TOPIC ${channel} :${text}`);
      return;
    }
    const key = channel.toLowerCase();
    const d = deferred();
    const waiters = this.#topicWaiters.get(key) ?? [];
    waiters.push(d);
    this.#topicWaiters.set(key, waiters);
    await this.#writer.writeLine(`TOPIC ${channel}`);
    return this.#withTimeout(d.promise, `topic(${channel})`);
  }
  async changeNick(newNick) {
    this.#assertOpen();
    if (this.#nickChange) {
      throw new ProtocolError2("a nick change is already in flight", { protocol: PROTO });
    }
    const d = deferred();
    this.#nickChange = { target: this.#nick, waiter: d };
    await this.#writer.writeLine(`NICK ${newNick}`);
    return this.#withTimeout(d.promise, `changeNick(${newNick})`);
  }
  async whois(target) {
    this.#assertOpen();
    const key = target.toLowerCase();
    const d = deferred();
    this.#whois.set(key, { info: { nick: target }, waiter: d });
    await this.#writer.writeLine(`WHOIS ${target}`);
    return this.#withTimeout(d.promise, `whois(${target})`);
  }
  async send(command, ...params) {
    this.#assertOpen();
    await this.#writer.writeLine(formatMessage2({ command, params }));
  }
  async sendRaw(line) {
    this.#assertOpen();
    await this.#writer.writeLine(line);
  }
  async close(reason) {
    if (this.#closed)
      return;
    this.#closed = true;
    if (!this.#pumpError) {
      await this.#writer.writeLine(reason ? `QUIT :${reason}` : "QUIT").catch(() => {});
    }
    this.#endAll();
    await this.#socket.close();
  }
  [Symbol.asyncDispose]() {
    return this.close();
  }
}
function stripMembershipPrefix(nick) {
  return nick.length > 0 && MEMBERSHIP_PREFIXES.includes(nick[0]) ? nick.slice(1) : nick;
}
function classifyError(text) {
  const lower = text.toLowerCase();
  const authy = lower.includes("password") || lower.includes("sasl") || lower.includes("authenticat") || lower.includes("banned") || lower.includes("not authorized") || lower.includes("access denied");
  const msg = `irc ERROR: ${text}`;
  return authy ? new AuthError2(msg, { protocol: PROTO }) : new ProtocolError2(msg, { protocol: PROTO });
}
async function readHandshake(reader, writer, timeoutMs) {
  for (;; ) {
    const line = await reader.readLine(timeoutMs);
    if (line === "")
      continue;
    const msg = parseMessage2(line);
    if (msg.command === "PING") {
      const token = msg.params[msg.params.length - 1];
      await writer.writeLine(token !== undefined ? `PONG :${token}` : "PONG");
      continue;
    }
    return msg;
  }
}
async function negotiateCaps(reader, writer, opts, timeoutMs) {
  await writer.writeLine("CAP LS 302");
  const offered = new Set;
  for (;; ) {
    const msg = await readHandshake(reader, writer, timeoutMs);
    if (msg.command !== "CAP")
      continue;
    if (msg.params[1] !== "LS")
      continue;
    const more = msg.params[2] === "*";
    const capStr = msg.params[msg.params.length - 1] ?? "";
    for (const tok of capStr.split(" ")) {
      if (tok)
        offered.add(tok.split("=")[0]);
    }
    if (!more)
      break;
  }
  const wantSasl = opts.sasl !== undefined;
  if (wantSasl && !offered.has("sasl")) {
    throw new AuthError2("server does not offer the sasl capability", { protocol: PROTO });
  }
  const desired = [];
  if (wantSasl)
    desired.push("sasl");
  for (const c of opts.caps ?? []) {
    if (offered.has(c) && !desired.includes(c))
      desired.push(c);
  }
  if (desired.length > 0) {
    await writer.writeLine(`CAP REQ :${desired.join(" ")}`);
    const ack = await readHandshake(reader, writer, timeoutMs);
    if (ack.command !== "CAP" || ack.params[1] !== "ACK" && ack.params[1] !== "NAK") {
      throw new ProtocolError2(`expected CAP ACK/NAK, got ${ack.command} ${ack.params.join(" ")}`, {
        protocol: PROTO
      });
    }
    if (ack.params[1] === "NAK") {
      throw new ProtocolError2(`server refused capabilities: ${ack.params[ack.params.length - 1]}`, {
        protocol: PROTO
      });
    }
  }
  if (wantSasl)
    await runSaslPlain(reader, writer, opts.sasl, timeoutMs);
  await writer.writeLine("CAP END");
}
async function runSaslPlain(reader, writer, sasl, timeoutMs) {
  const mechanism = sasl.mechanism ?? "PLAIN";
  if (mechanism !== "PLAIN") {
    throw new ProtocolError2(`unsupported SASL mechanism: ${mechanism}`, { protocol: PROTO });
  }
  await writer.writeLine("AUTHENTICATE PLAIN");
  for (;; ) {
    const msg = await readHandshake(reader, writer, timeoutMs);
    if (msg.command === "AUTHENTICATE") {
      if (msg.params[0] !== "+") {
        throw new ProtocolError2(`unexpected AUTHENTICATE reply: ${msg.params.join(" ")}`, {
          protocol: PROTO
        });
      }
      break;
    }
    if (isSaslFailure(msg.command))
      throw saslError(msg);
  }
  const payload = toBase642(encoder.encode(`\x00${sasl.user}\x00${sasl.password}`));
  await writer.writeLine(`AUTHENTICATE ${payload}`);
  for (;; ) {
    const msg = await readHandshake(reader, writer, timeoutMs);
    if (msg.command === RPL_LOGGEDIN2)
      continue;
    if (msg.command === RPL_SASLSUCCESS2)
      return;
    if (isSaslFailure(msg.command))
      throw saslError(msg);
  }
}
function isSaslFailure(command) {
  return command === ERR_SASLFAIL2 || command === ERR_SASLTOOLONG2 || command === ERR_SASLABORTED2 || command === "902";
}
function saslError(msg) {
  return new AuthError2(`SASL authentication failed (${msg.command}): ${msg.params.join(" ")}`, {
    protocol: PROTO
  });
}
async function connect4(opts) {
  const port = opts.port ?? (opts.tls === "implicit" ? DEFAULT_TLS_PORT : DEFAULT_PORT);
  const socket = await connect21({
    hostname: opts.hostname,
    port,
    tls: opts.tls === "implicit" ? "on" : "off",
    connectTimeoutMs: opts.timeoutMs
  });
  try {
    return await _connectOverSocket4(socket, opts);
  } catch (err) {
    await socket.close().catch(() => {});
    throw err;
  }
}
async function _connectOverSocket4(socket, opts) {
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const { reader, writer } = socket;
  const username = opts.username ?? opts.nick;
  const realname = opts.realname ?? opts.nick;
  if (opts.password !== undefined)
    await writer.writeLine(`PASS ${opts.password}`);
  if (opts.sasl !== undefined || opts.caps && opts.caps.length > 0) {
    await negotiateCaps(reader, writer, opts, timeoutMs);
  }
  await writer.writeLine(`NICK ${opts.nick}`);
  await writer.writeLine(`USER ${username} 0 * :${realname}`);
  let registeredNick = opts.nick;
  for (;; ) {
    const msg = await readHandshake(reader, writer, timeoutMs);
    if (msg.command === RPL_WELCOME2) {
      if (msg.params[0])
        registeredNick = msg.params[0];
      break;
    }
    if (msg.command === "ERROR")
      throw classifyError(msg.params.join(" "));
    if (msg.command === ERR_NICKNAMEINUSE2 || msg.command === ERR_NICKCOLLISION2 || msg.command === ERR_YOUREBANNEDCREEP2 || msg.command === ERR_PASSWDMISMATCH2) {
      throw new AuthError2(`irc registration rejected (${msg.command}): ${msg.params.join(" ")}`, {
        protocol: PROTO
      });
    }
    if (msg.command === ERR_ERRONEUSNICKNAME2) {
      throw new ProtocolError2(`irc rejected the nickname (${msg.command}): ${msg.params.join(" ")}`, {
        protocol: PROTO
      });
    }
  }
  const session = new IrcSessionImpl(socket, opts, registeredNick);
  session.startPump();
  return session;
}

export { RPL_WELCOME2, RPL_YOURHOST2, RPL_CREATED2, RPL_MYINFO2, RPL_ISUPPORT2, RPL_UMODEIS2, RPL_AWAY2, RPL_WHOISUSER2, RPL_WHOISSERVER2, RPL_WHOISOPERATOR2, RPL_WHOISIDLE2, RPL_ENDOFWHOIS2, RPL_WHOISCHANNELS2, RPL_WHOISACCOUNT2, RPL_LISTSTART2, RPL_LIST2, RPL_LISTEND2, RPL_CHANNELMODEIS2, RPL_NOTOPIC2, RPL_TOPIC2, RPL_TOPICWHOTIME2, RPL_NAMREPLY2, RPL_ENDOFNAMES2, RPL_MOTD2, RPL_MOTDSTART2, RPL_ENDOFMOTD2, ERR_NOSUCHNICK2, ERR_NOSUCHCHANNEL2, ERR_UNKNOWNCOMMAND2, ERR_NONICKNAMEGIVEN2, ERR_ERRONEUSNICKNAME2, ERR_NICKNAMEINUSE2, ERR_NICKCOLLISION2, ERR_NOTREGISTERED2, ERR_NEEDMOREPARAMS2, ERR_PASSWDMISMATCH2, ERR_YOUREBANNEDCREEP2, ERR_CHANNELISFULL2, ERR_INVITEONLYCHAN2, ERR_BANNEDFROMCHAN2, ERR_BADCHANNELKEY2, RPL_LOGGEDIN2, RPL_LOGGEDOUT2, ERR_NICKLOCKED2, RPL_SASLSUCCESS2, ERR_SASLFAIL2, ERR_SASLTOOLONG2, ERR_SASLABORTED2, ERR_SASLALREADY2, NUMERICS2, CHANNEL_PREFIXES2, escapeTagValue2, unescapeTagValue2, parseMessage2, formatMessage2, isChannelName2, parseCtcp2, connect4, _connectOverSocket4, exports_irc };

//# debugId=F53AE555476D342764756E2164756E21
//# sourceMappingURL=chunk-v4c0c72n.js.map
