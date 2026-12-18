import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import test from "node:test";

const scriptUrl = new URL("../../../extension/scripts/schleim-account.js", import.meta.url);
const script = fs.readFileSync(scriptUrl, "utf8");

function createHarness(fetchImpl) {
  const sessionKey = "ssos-schleim-account-session-v1:default";
  const storedSession = {
    accessToken: "test-access-token",
    refreshToken: "test-refresh-token",
    expiresAt: Date.now() + 60 * 60 * 1000,
    refreshExpiresAt: Date.now() + 24 * 60 * 60 * 1000,
    user: { id: 7, login: "test-user", name: "Test User" },
    repo: { full_name: "test-user/schleim-os-cloud", default_branch: "main", private: true }
  };
  const removed = [];
  const browser = {
    storage: {
      local: {
        async get(keys) { return { [sessionKey]: storedSession }; },
        async remove(key) { removed.push(key); }
      }
    }
  };
  const window = {
    dispatchEvent() {},
    SSOS_PROFILE_BOOTSTRAP: { nativeFirefox: true }
  };
  const document = {
    readyState: "complete",
    body: null,
    querySelectorAll() { return []; },
    addEventListener() {}
  };
  class MutationObserver {
    observe() {}
  }
  const context = {
    browser,
    window,
    document,
    localStorage: { getItem() { return null; }, get length() { return 0; }, key() { return null; } },
    fetch: fetchImpl,
    Event: class Event { constructor(type) { this.type = type; } },
    MutationObserver,
    console: { error() {}, warn() {}, log() {} }
  };
  vm.runInNewContext(script, context, { filename: "schleim-account.js" });
  return { window, removed, sessionKey };
}

const flush = () => new Promise(resolve => setImmediate(resolve));

test("temporary GitHub network failure does not delete a recoverable saved session", async () => {
  const harness = createHarness(async () => {
    throw new TypeError("Failed to fetch");
  });
  await flush();
  await flush();

  assert.deepEqual(harness.removed, []);
  assert.equal(harness.window.SSOSCloudAccount.getState().authenticated, true);
  assert.equal(harness.window.SSOSCloudAccount.getAccount().login, "test-user");
});

test("an explicit HTTP 401 clears a revoked or invalid saved session", async () => {
  const harness = createHarness(async () => ({
    ok: false,
    status: 401,
    async text() { return JSON.stringify({ message: "Bad credentials" }); }
  }));
  await flush();
  await flush();

  assert.deepEqual(harness.removed, [harness.sessionKey]);
  assert.equal(harness.window.SSOSCloudAccount.getState().authenticated, false);
  assert.equal(harness.window.SSOSCloudAccount.getAccount(), null);
});
