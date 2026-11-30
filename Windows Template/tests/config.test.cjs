const test = require("node:test");
const assert = require("node:assert/strict");
const config = require("../app-config.json");

test("browser template has a valid product identity and HTTPS homepage", () => {
  assert.match(config.appId, /^[a-z0-9]+([.-][a-z0-9]+)+$/);
  assert.ok(config.productName.length > 0);
  assert.equal(new URL(config.homepage).protocol, "https:");
});
