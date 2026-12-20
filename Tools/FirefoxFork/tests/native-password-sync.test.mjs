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
      async getAllLogins() { return [local]; },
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
  assert.equal(local.timePasswordChanged, 1_800_000_000_000);
  assert.ok(local.timePasswordChanged < 8_640_000_000_000_000, "Firefox timestamp remains inside its supported range");
});


test("imports legacy Android logins that only contain an origin", async () => {
  const services = {
    logins: {
      added: [],
      async getAllLogins() { return []; },
      async addLoginAsync(login) { this.added.push(login); },
      async modifyLoginAsync() {}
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
    origin: "https://legacy.example",
    username: "legacy-user",
    password: "legacy-password",
    updatedAt: 1_800_000_000_000
  }]);

  assert.equal(result.added, 1);
  assert.equal(result.rejected, 0);
  assert.equal(services.logins.added.length, 1);
  assert.equal(services.logins.added[0].formActionOrigin, "https://legacy.example");
  assert.equal(services.logins.added[0].httpRealm, null);
});


test("uses the Firefox 161 getAllLogins Promise API without the obsolete Async-suffixed name", async () => {
  const local = {
    origin: "https://example.test",
    formActionOrigin: "https://example.test/login",
    httpRealm: "",
    username: "schnecke",
    password: "same-password",
    usernameField: "user",
    passwordField: "pass",
    timePasswordChanged: 1_800_000_000_000
  };
  const services = {
    logins: {
      async getAllLogins() { return [local]; },
      async getAllLoginsAsync() { throw new Error("The obsolete API must not be used when getAllLogins exists."); },
      async addLoginAsync() { throw new Error("No login should be added."); },
      async modifyLoginAsync() { throw new Error("No login should be modified."); }
    }
  };
  class ExtensionAPI {}
  const context = {
    ExtensionAPI,
    Services: services,
    Ci: { nsILoginMetaInfo: {} },
    CC: function () { throw new Error("No LoginInfo should be constructed."); },
    console
  };
  vm.runInNewContext(adapterSource, context, { filename: "parent.js" });
  const api = new context.schleimNative().getAPI({});
  const passwords = await api.schleimNative.getPasswords();
  assert.equal(passwords.length, 1);
  assert.equal(passwords[0].password, "same-password");
});

test("reports a useful password-store error when Firefox cannot unlock its native logins", async () => {
  const services = {
    logins: {
      async getAllLogins() {
        throw new Error("Primary password locked");
      }
    }
  };
  class ExtensionAPI {}
  const context = {
    ExtensionAPI,
    Services: services,
    Ci: { nsILoginMetaInfo: {} },
    CC: function () { throw new Error("No LoginInfo should be constructed."); },
    console
  };
  vm.runInNewContext(adapterSource, context, { filename: "parent.js" });
  const api = new context.schleimNative().getAPI({});
  await assert.rejects(
    api.schleimNative.getPasswords(),
    /Firefox konnte den nativen Passwortspeicher nicht lesen.*Primary password locked/
  );
});


test("refuses to truncate a native Firefox password snapshot above the supported limit", async () => {
  const local = {
    origin: "https://example.test",
    formActionOrigin: "https://example.test/login",
    httpRealm: "",
    username: "user",
    password: "pass",
    usernameField: "user",
    passwordField: "password",
    timePasswordChanged: 1
  };
  const services = {
    logins: {
      async getAllLogins() { return Array.from({ length: 20001 }, (_, index) => ({ ...local, guid: String(index) })); }
    }
  };
  class ExtensionAPI {}
  const context = {
    ExtensionAPI,
    Services: services,
    Ci: { nsILoginMetaInfo: {} },
    CC: function () { throw new Error("No LoginInfo should be constructed."); },
    console
  };
  vm.runInNewContext(adapterSource, context, { filename: "parent.js" });
  const api = new context.schleimNative().getAPI({});
  await assert.rejects(
    api.schleimNative.getPasswords(),
    /mehr als 20\.000 Web-Logins.*nicht gekürzt gesichert/
  );
});
