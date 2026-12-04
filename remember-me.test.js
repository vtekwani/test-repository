const test = require("node:test");
const assert = require("node:assert");
const { STORAGE_KEY, getRemembered, applyRememberMe } = require("./remember-me");

function fakeStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

test("returns empty string when nothing is remembered", () => {
  assert.strictEqual(getRemembered(fakeStorage()), "");
});

test("stores the username when remember me is checked", () => {
  const s = fakeStorage();
  applyRememberMe(s, "alice", true);
  assert.strictEqual(s.getItem(STORAGE_KEY), "alice");
  assert.strictEqual(getRemembered(s), "alice");
});

test("trims the username before storing", () => {
  const s = fakeStorage();
  applyRememberMe(s, "  alice  ", true);
  assert.strictEqual(getRemembered(s), "alice");
});

test("clears the stored username when remember me is unchecked", () => {
  const s = fakeStorage();
  applyRememberMe(s, "alice", true);
  applyRememberMe(s, "alice", false);
  assert.strictEqual(getRemembered(s), "");
});

test("does not store an empty username", () => {
  const s = fakeStorage();
  applyRememberMe(s, "   ", true);
  assert.strictEqual(getRemembered(s), "");
});
