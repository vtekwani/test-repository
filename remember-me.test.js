const { test } = require("node:test");
const assert = require("node:assert");
const RememberMe = require("./remember-me.js");

function fakeStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

function fakeDocument() {
  const elements = {
    "login-form": {
      handlers: {},
      addEventListener(type, fn) {
        this.handlers[type] = fn;
      },
    },
    username: { value: "" },
    "remember-me": { checked: false },
  };
  return { elements, getElementById: (id) => elements[id] };
}

test("saveUsername stores the username when remember is checked", () => {
  const storage = fakeStorage();
  RememberMe.saveUsername(storage, "alice", true);
  assert.strictEqual(RememberMe.loadUsername(storage), "alice");
});

test("saveUsername clears the stored username when remember is unchecked", () => {
  const storage = fakeStorage();
  RememberMe.saveUsername(storage, "alice", true);
  RememberMe.saveUsername(storage, "alice", false);
  assert.strictEqual(RememberMe.loadUsername(storage), "");
});

test("saveUsername does not store an empty username", () => {
  const storage = fakeStorage();
  RememberMe.saveUsername(storage, "", true);
  assert.strictEqual(RememberMe.loadUsername(storage), "");
});

test("loadUsername returns an empty string when nothing is stored", () => {
  assert.strictEqual(RememberMe.loadUsername(fakeStorage()), "");
});

test("init prefills the username and checks the box when one is remembered", () => {
  const storage = fakeStorage();
  RememberMe.saveUsername(storage, "bob", true);
  const doc = fakeDocument();
  RememberMe.init(doc, storage);
  assert.strictEqual(doc.elements.username.value, "bob");
  assert.strictEqual(doc.elements["remember-me"].checked, true);
});

test("init leaves the form untouched when nothing is remembered", () => {
  const doc = fakeDocument();
  RememberMe.init(doc, fakeStorage());
  assert.strictEqual(doc.elements.username.value, "");
  assert.strictEqual(doc.elements["remember-me"].checked, false);
});

test("submitting with remember checked stores the trimmed username", () => {
  const storage = fakeStorage();
  const doc = fakeDocument();
  RememberMe.init(doc, storage);
  doc.elements.username.value = "  carol ";
  doc.elements["remember-me"].checked = true;
  doc.elements["login-form"].handlers.submit();
  assert.strictEqual(RememberMe.loadUsername(storage), "carol");
});

test("submitting with remember unchecked forgets the username", () => {
  const storage = fakeStorage();
  RememberMe.saveUsername(storage, "dave", true);
  const doc = fakeDocument();
  RememberMe.init(doc, storage);
  doc.elements["remember-me"].checked = false;
  doc.elements["login-form"].handlers.submit();
  assert.strictEqual(RememberMe.loadUsername(storage), "");
});
