// src/util/address.ts
function stripQuotes(name) {
  if (name.length >= 2 && name.startsWith('"') && name.endsWith('"')) {
    return name.slice(1, -1).replace(/\\(.)/g, "$1");
  }
  return name;
}
function parseEmailAddress2(input) {
  const trimmed = String(input ?? "").trim();
  let name;
  let address = trimmed;
  const angle = trimmed.match(/<([^>]*)>/);
  if (angle) {
    address = (angle[1] ?? "").trim();
    const namePart = trimmed.slice(0, trimmed.indexOf("<")).trim();
    const unquoted = stripQuotes(namePart).trim();
    if (unquoted)
      name = unquoted;
  }
  const at = address.lastIndexOf("@");
  const local = at >= 0 ? address.slice(0, at) : address;
  const result = { address, local };
  if (name !== undefined)
    result.name = name;
  if (at >= 0)
    result.domain = address.slice(at + 1);
  return result;
}
function formatEmailAddress2(addr) {
  const address = addr.address.trim();
  const name = addr.name?.trim();
  if (!name)
    return address;
  const needsQuote = /[",<>@()]/.test(name);
  const display = needsQuote ? `"${name.replace(/(["\\])/g, "\\$1")}"` : name;
  return `${display} <${address}>`;
}

export { parseEmailAddress2, formatEmailAddress2 };

//# debugId=4E60B1B9DC986F5B64756E2164756E21
//# sourceMappingURL=chunk-bf62k919.js.map
