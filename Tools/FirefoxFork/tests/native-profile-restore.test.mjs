import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const accountPath = new URL("../../../extension/scripts/schleim-account.js", import.meta.url);
const accountSource = fs.readFileSync(accountPath, "utf8");

function extractAsyncFunction(name) {
  const pattern = new RegExp(`async function ${name}\\([^)]*\\) \\{[\\s\\S]*?\\n  \\\}`);
  const match = accountSource.match(pattern);
  assert.ok(match, `Could not find ${name} in the account script`);
  return match[0];
}

test("history restore continues after one Firefox History API entry fails", async () => {
  const calls = [];
  const browser = {
    history: {
      async getVisits() { return []; },
      async addUrl(details) {
        calls.push(details);
        if (details.url === "https://bad.example/") {
          throw new Error("An unexpected error occurred");
        }
      }
    }
  };
  const mergeNativeHistory = new Function(
    "browser",
    "NATIVE_HISTORY_LIMIT",
    "nativeSafeUrl",
    "console",
    `return (${extractAsyncFunction("mergeNativeHistory")});`
  )(
    browser,
    5000,
    url => String(url || "").startsWith("http://") || String(url || "").startsWith("https://"),
    { error() {} }
  );

  const result = await mergeNativeHistory([
    { url: "https://bad.example/", title: "Bad", lastVisitTime: 1700000000000, visits: [] },
    { url: "https://good.example/", title: "Good", lastVisitTime: 1700000000000, visits: [] }
  ]);

  assert.equal(result.added, 1);
  assert.equal(result.rejected, 1);
  assert.equal(calls.length, 2);
  assert.equal(calls[1].url, "https://good.example/");
  assert.equal(result.errors[0].url, "https://bad.example/");
});

test("one failed data category does not block password, tab, or history restore", async () => {
  const calls = [];
  const mergeNativeFirefoxData = new Function(
    "validateNativeFirefoxPayload",
    "nativeProfileArray",
    "mergeNativeBookmarks",
    "mergeNativeHistory",
    "mergeNativeTabs",
    "browser",
    "console",
    `return (${extractAsyncFunction("mergeNativeFirefoxData")});`
  )(
    () => {},
    () => [],
    async () => { throw new Error("bookmark import failed"); },
    async () => { throw new Error("history import failed"); },
    async () => { calls.push("tabs"); return { opened: 1, skipped: 0 }; },
    {
      schleimNative: {
        async mergePasswords() {
          calls.push("passwords");
          return { added: 1, updated: 0, unchanged: 0, rejected: 0 };
        }
      }
    },
    { error() {} }
  );

  const result = await mergeNativeFirefoxData({
    preferences: { saved_active_tab: 0 },
    passwords: [],
    firefoxData: { bookmarkTree: [{ id: "root", children: [] }] }
  });

  assert.deepEqual(calls, ["passwords", "tabs"]);
  assert.equal(result.bookmarks.rejected, 1);
  assert.equal(result.passwords.added, 1);
  assert.equal(result.tabs.opened, 1);
  assert.equal(result.history.rejected, 1);
});

test("bookmark restore skips a broken item and continues with later bookmarks", async () => {
  const created = [];
  const browser = {
    bookmarks: {
      async getTree() {
        return [{ id: "root________", children: [{ id: "unfiled_____", title: "Other Bookmarks", children: [] }] }];
      },
      async search() { return []; },
      async getChildren() { return []; },
      async create(details) {
        if (details.url === "https://bad-bookmark.example/") {
          throw new Error("bookmark rejected");
        }
        created.push(details);
        return { id: `created-${created.length}` };
      }
    }
  };
  const mergeNativeBookmarks = new Function(
    "browser",
    "nativeSafeUrl",
    "console",
    `return (${extractAsyncFunction("mergeNativeBookmarks")});`
  )(
    browser,
    url => String(url || "").startsWith("http://") || String(url || "").startsWith("https://"),
    { error() {} }
  );

  const result = await mergeNativeBookmarks([{
    id: "android-root",
    children: [
      { title: "Broken", url: "https://bad-bookmark.example/" },
      { title: "Working", url: "https://good-bookmark.example/" }
    ]
  }]);

  assert.equal(result.added, 1);
  assert.equal(result.rejected, 1);
  assert.equal(created.length, 1);
  assert.equal(created[0].url, "https://good-bookmark.example/");
});
