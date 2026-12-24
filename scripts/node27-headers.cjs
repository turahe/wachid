"use strict";

// Node 27 makes HTTP/1 IncomingMessage headers a null-prototype object.
// Next.js 16.5 still calls headers.hasOwnProperty(), which throws on that shape.
const http = require("node:http");

function restoreObjectPrototype(value) {
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === null) {
    Object.setPrototypeOf(value, Object.prototype);
  }
}

function restoreRequestHeaders(req) {
  if (!req) return;
  restoreObjectPrototype(req.headers);
  restoreObjectPrototype(req.trailers);
}

const originalEmit = http.Server.prototype.emit;
http.Server.prototype.emit = function emitWithObjectHeaders(event, ...args) {
  if (event === "request") {
    restoreRequestHeaders(args[0]);
  }
  return originalEmit.call(this, event, ...args);
};
