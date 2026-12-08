import {
  SshWriter2,
  SshReader2
} from "./chunk-fpgcaa8a.js";
import {
  loadUserKey2
} from "./chunk-smjjdt7k.js";
import {
  Msg
} from "./chunk-9s28zxn5.js";
import {
  ProtocolError2,
  AuthError2
} from "./chunk-zmfftet9.js";

// src/auth/index.ts
var SERVICE = "ssh-connection";
async function readAuthReply(t) {
  for (;; ) {
    const p = await t.read();
    if (p[0] === Msg.USERAUTH_BANNER)
      continue;
    return p;
  }
}
function canContinue(p) {
  if (p[0] !== Msg.USERAUTH_FAILURE)
    return;
  const r = new SshReader2(p);
  r.byte();
  return r.nameList();
}
async function tryPassword(t, user, password) {
  await t.send(new SshWriter2().byte(Msg.USERAUTH_REQUEST).string(user).string(SERVICE).string("password").boolean(false).string(password).bytes());
  return readAuthReply(t);
}
async function tryPublicKey(t, user, key) {
  const userKey = await loadUserKey2(key);
  const signed = new SshWriter2().string(t.sessionId).byte(Msg.USERAUTH_REQUEST).string(user).string(SERVICE).string("publickey").boolean(true).string(userKey.algorithm).string(userKey.publicBlob).bytes();
  const signature = await userKey.sign(signed);
  await t.send(new SshWriter2().byte(Msg.USERAUTH_REQUEST).string(user).string(SERVICE).string("publickey").boolean(true).string(userKey.algorithm).string(userKey.publicBlob).string(signature).bytes());
  return readAuthReply(t);
}
async function tryKeyboardInteractive(t, user, answer) {
  await t.send(new SshWriter2().byte(Msg.USERAUTH_REQUEST).string(user).string(SERVICE).string("keyboard-interactive").string("").string("").bytes());
  for (;; ) {
    const p = await readAuthReply(t);
    if (p[0] === Msg.USERAUTH_SUCCESS || p[0] === Msg.USERAUTH_FAILURE)
      return p;
    if (p[0] !== Msg.USERAUTH_INFO_REQUEST)
      throw new ProtocolError2(`unexpected auth reply ${p[0]}`);
    const r = new SshReader2(p);
    r.byte();
    r.stringUtf8();
    r.stringUtf8();
    r.stringUtf8();
    const count = r.uint32();
    const prompts = [];
    for (let i = 0;i < count; i++)
      prompts.push({ prompt: r.stringUtf8(), echo: r.boolean() });
    const responses = await answer(prompts);
    const w = new SshWriter2().byte(Msg.USERAUTH_INFO_RESPONSE).uint32(responses.length);
    for (const resp of responses)
      w.string(resp);
    await t.send(w.bytes());
  }
}
async function authenticate3(t, opts) {
  await t.send(new SshWriter2().byte(Msg.SERVICE_REQUEST).string("ssh-userauth").bytes());
  const accept = await t.read();
  if (accept[0] !== Msg.SERVICE_ACCEPT)
    throw new ProtocolError2("ssh-userauth service was not accepted");
  const tried = [];
  let methods;
  const succeeded = (reply) => {
    if (reply[0] === Msg.USERAUTH_SUCCESS)
      return true;
    methods = canContinue(reply) ?? methods;
    return false;
  };
  if (opts.privateKey) {
    tried.push("publickey");
    if (succeeded(await tryPublicKey(t, opts.username, opts.privateKey)))
      return;
  }
  if (opts.password !== undefined) {
    tried.push("password");
    if (succeeded(await tryPassword(t, opts.username, opts.password)))
      return;
  }
  if (opts.onKeyboardInteractive) {
    tried.push("keyboard-interactive");
    if (succeeded(await tryKeyboardInteractive(t, opts.username, opts.onKeyboardInteractive)))
      return;
  }
  if (tried.length === 0)
    throw new AuthError2("no authentication method provided");
  throw new AuthError2(`authentication failed (tried: ${tried.join(", ")})`, { methods });
}

export { authenticate3 };

//# debugId=2E6B5D5F93057C9264756E2164756E21
//# sourceMappingURL=chunk-cx0vazxf.js.map
