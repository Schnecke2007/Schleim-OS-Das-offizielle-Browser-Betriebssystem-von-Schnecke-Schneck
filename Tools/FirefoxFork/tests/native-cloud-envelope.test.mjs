import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import test from "node:test";

const helperUrl = new URL("../../../extension/scripts/native-cloud-envelope.js", import.meta.url);
const helperSource = fs.readFileSync(helperUrl, "utf8");
const context = {
  TextDecoder,
  Uint8Array,
  atob,
};
vm.runInNewContext(helperSource, context, { filename: "native-cloud-envelope.js" });

const parse = context.SSOSNativeCloudEnvelope.parse;
const envelope = {
  format: "schleim-browser-encrypted-profile",
  schemaVersion: 1,
  cipher: "AES-256-GCM",
  kdf: "PBKDF2WithHmacSHA256",
  iterations: 180000,
  salt: "AAAAAAAAAAAAAAAAAAAAAA==",
  iv: "AAAAAAAAAAAAAAAA",
  ciphertext: "AAAAAAAAAAAAAAAAAAAAAA==",
};

test("accepts a raw encrypted Schleim Browser envelope", () => {
  assert.equal(JSON.stringify(parse(JSON.stringify(envelope))), JSON.stringify(envelope));
});

test("normalizes the GitHub Contents API Base64 file response", () => {
  const serialized = JSON.stringify(envelope);
  const wrapped = {
    type: "file",
    encoding: "base64",
    content: Buffer.from(serialized, "utf8").toString("base64").match(/.{1,60}/g).join("\n"),
  };

  assert.equal(JSON.stringify(parse(JSON.stringify(wrapped))), JSON.stringify(envelope));
});

test("rejects malformed or unrelated GitHub file responses", () => {
  assert.throws(() => parse("not-json"), /kein gültiges JSON/);
  assert.throws(() => parse(JSON.stringify({ encoding: "base64", content: "e30=" })), /unbekannte Antwort/);
  assert.throws(() => parse(JSON.stringify({ encoding: "base64", content: "!!" })), /Base64-Inhalt/);
});
