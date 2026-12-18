import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import test from "node:test";

const scriptUrl = new URL("../schleim-account-preferences.js", import.meta.url);
const script = fs.readFileSync(scriptUrl, "utf8");

class FakeFrame {
  constructor() {
    this.dataset = {};
    this.attributes = {};
    this.listeners = new Map();
  }

  addEventListener(type, callback, options = {}) {
    const callbacks = this.listeners.get(type) || [];
    callbacks.push({ callback, once: Boolean(options.once) });
    this.listeners.set(type, callbacks);
  }

  setAttribute(name, value) {
    this.attributes[name] = value;
    if (name === "src") {
      queueMicrotask(() => this.dispatch("load"));
    }
  }

  dispatch(type) {
    const callbacks = this.listeners.get(type) || [];
    const remaining = [];
    for (const entry of callbacks) {
      entry.callback({ type, target: this });
      if (!entry.once) remaining.push(entry);
    }
    this.listeners.set(type, remaining);
  }
}

function createHarness({ getAddon, windowRegister = true, globalRegister = false } = {}) {
  const handlers = new Map();
  const modules = new Map();
  let frame = null;
  let mutationCallback = null;
  const errorNode = { hidden: true, textContent: "" };

  const document = {
    documentElement: {},
    addEventListener(type, callback) {
      const callbacks = handlers.get(type) || [];
      callbacks.push(callback);
      handlers.set(type, callbacks);
    },
    getElementById(id) {
      if (id === "schleimAccountFrame") return frame;
      if (id === "schleimAccountFrameError") return errorNode;
      return null;
    },
    dispatch(type, detail = {}) {
      for (const callback of handlers.get(type) || []) {
        callback({ type, detail });
      }
    },
  };

  const registerModule = (name, module) => modules.set(name, module);
  const window = {};
  if (windowRegister) window.register_module = registerModule;

  class MutationObserver {
    constructor(callback) {
      mutationCallback = callback;
    }
    observe() {}
  }

  const context = {
    document,
    window,
    ...(globalRegister ? { register_module: registerModule } : {}),
    MutationObserver,
    ChromeUtils: {
      importESModule() {
        return {
          AddonManager: {
            async getAddonByID(id) {
              assert.equal(id, "schleim-os-firefox@schneckeschneck.de");
              return getAddon ? getAddon() : {
                isActive: true,
                getResourceURI(path) {
                  assert.equal(path, "pages/account-preferences.html");
                  return { spec: "moz-extension://schleim-os/pages/account-preferences.html" };
                },
              };
            },
          },
        };
      },
    },
    console: { error() {} },
  };

  vm.runInNewContext(script, context, { filename: "schleim-account-preferences.js" });

  return {
    document,
    errorNode,
    modules,
    setFrame(value) {
      frame = value;
      if (mutationCallback) mutationCallback();
    },
  };
}

const flush = () => new Promise(resolve => setImmediate(resolve));

test("falls back to the global register_module function when window does not expose it", () => {
  const harness = createHarness({ windowRegister: false, globalRegister: true });
  assert.ok(harness.modules.has("paneSchleimAccount"));
});

test("registers the pane and loads the account page when Firefox initializes it", async () => {
  const harness = createHarness();
  const frame = new FakeFrame();
  harness.setFrame(frame);

  const pane = harness.modules.get("paneSchleimAccount");
  assert.ok(pane, "Firefox Preferences pane was registered");

  pane.init();
  await flush();

  assert.equal(frame.attributes.src, "moz-extension://schleim-os/pages/account-preferences.html");
  assert.equal(frame.dataset.schleimAccountState, "loaded");
  assert.equal(harness.errorNode.hidden, true);
});

test("retries account loading after a transient extension initialization failure", async () => {
  let calls = 0;
  const harness = createHarness({
    getAddon() {
      calls += 1;
      if (calls === 1) return null;
      return {
        isActive: true,
        getResourceURI() {
          return { spec: "moz-extension://schleim-os/pages/account-preferences.html" };
        },
      };
    },
  });
  const frame = new FakeFrame();
  harness.setFrame(frame);

  harness.document.dispatch("paneshown", { category: "paneSchleimAccount" });
  await flush();
  assert.equal(frame.dataset.schleimAccountState, "failed");
  assert.equal(harness.errorNode.hidden, false);

  harness.document.dispatch("paneshown", { category: "paneSchleimAccount" });
  await flush();

  assert.equal(calls, 2);
  assert.equal(frame.dataset.schleimAccountState, "loaded");
  assert.equal(harness.errorNode.hidden, true);
});

test("loads a replacement iframe created by Firefox when the pane is reopened", async () => {
  const harness = createHarness();
  const firstFrame = new FakeFrame();
  harness.setFrame(firstFrame);
  harness.modules.get("paneSchleimAccount").init();
  await flush();

  const replacementFrame = new FakeFrame();
  harness.setFrame(replacementFrame);
  await flush();

  assert.equal(replacementFrame.attributes.src, "moz-extension://schleim-os/pages/account-preferences.html");
  assert.equal(replacementFrame.dataset.schleimAccountState, "loaded");
});
