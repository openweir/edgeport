// src/core/errors.ts
class EdgeportError2 extends Error {
  protocol;
  constructor(message, options = {}) {
    super(message, options.cause !== undefined ? { cause: options.cause } : undefined);
    this.name = new.target.name;
    this.protocol = options.protocol;
  }
}

class ConnectionError2 extends EdgeportError2 {
}

class ProtocolError2 extends EdgeportError2 {
}

class AuthError2 extends EdgeportError2 {
  methods;
  constructor(message, options = {}) {
    super(message, options);
    this.methods = options.methods;
  }
}

class TimeoutError2 extends EdgeportError2 {
}

export { EdgeportError2, ConnectionError2, ProtocolError2, AuthError2, TimeoutError2 };

//# debugId=B7C30B11A843E2DE64756E2164756E21
//# sourceMappingURL=chunk-zmfftet9.js.map
