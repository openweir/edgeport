import {
  encodeFilter2,
  parseFilter2,
  connect10,
  search3
} from "./chunk-cerx0wea.js";
import {
  __export
} from "./chunk-q4b9w8ze.js";

// src/ldaps/index.ts
var exports_ldaps = {};
__export(exports_ldaps, {
  _withDefaults: () => _withDefaults2,
  connect: () => connect9,
  encodeFilter: () => encodeFilter2,
  parseFilter: () => parseFilter2,
  search: () => search2
});
var DEFAULT_LDAPS_PORT = 636;
function _withDefaults2(opts) {
  return { ...opts, tls: opts.tls ?? "implicit", port: opts.port ?? DEFAULT_LDAPS_PORT };
}
function connect9(opts) {
  return connect10(_withDefaults2(opts));
}
function search2(opts) {
  return search3(_withDefaults2(opts));
}

export { _withDefaults2, connect9, search2, exports_ldaps };

//# debugId=3F6AE40104D1F52964756E2164756E21
//# sourceMappingURL=chunk-z7pdkecm.js.map
