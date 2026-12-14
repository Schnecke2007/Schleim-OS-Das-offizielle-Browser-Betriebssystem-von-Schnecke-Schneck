import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import test from "node:test";

const adapterPath = new URL("../../../extension/experiments/schleimNative/parent.js", import.meta.url);
const adapterSource = fs.readFileSync(adapterPath, "utf8");

test("Android updatedAt is converted and newer passwords replace older Firefox logins", async () => {
  const local = {
    origin: "https://example.test",
    formActionOrigin: "https://example.test/login",
    httpRealm: "",
    username: "schnecke",
    password: "old-firefox-password",
    usernameField: "user",
    passwordField: "pass",
    timePasswordChanged: 1_700_000_000_000
  };
  const services = {
    logins: {
      async getAllLoginsAsync() { return [local]; },
      async addLoginAsync(login) { this.items.push(login); },
      async modifyLoginAsync(oldLogin, newLogin) { Object.assign(oldLogin, newLogin); },
      items: [local]
    }
  };
  class ExtensionAPI {}
  const context = {
    ExtensionAPI,
    Services: services,
    Ci: { nsILoginMetaInfo: {} },
    CC: function () {
      return class {
        constructor(origin, formActionOrigin, httpRealm, username, password, usernameField, passwordField) {
          Object.assign(this, { origin, formActionOrigin, httpRealm, username, password, usernameField, passwordField });
        }
        QueryInterface() { return this; }
      };
    },
    console
  };
  vm.runInNewContext(adapterSource, context, { filename: "parent.js" });
  const api = new context.schleimNative().getAPI({});
  const result = await api.schleimNative.mergePasswords([{
    origin: "https://example.test",
    formActionOrigin: "https://example.test/login",
    httpRealm: "",
    username: "schnecke",
    password: "new-android-password",
    usernameField: "user",
    passwordField: "pass",
    updatedAt: 1_800_000_000_000
  }]);
  assert.equal(result.updated, 1);
  assert.equal(result.rejected, 0);
  assert.equal(local.password, "new-android-password");
  assert.equal(local.timePasswordChanged, 1_800_000_000_000);\n  assert.ok(local.timePasswordChanged < 8_640_000_000_000_000, "Firefox Login Manager timestamps must remain within its supported millisecond range");
});
