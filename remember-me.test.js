const test = require("node:test");
const assert = require("node:assert/strict");
const { STORAGE_KEY, saveRememberedUser, loadRememberedUser, initLoginForm } = require("./remember-me.js");

function fakeStorage() {
  const data = new Map();
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
  };
}

function fakeForm() {
  const handlers = {};
  return {
    elements: { username: { value: "" }, password: { value: "" }, remember: { checked: false } },
    addEventListener: (type, fn) => { handlers[type] = fn; },
    submit() { handlers.submit({ preventDefault() {} }); },
  };
}

test("saves the username when remember is checked", () => {
  const s = fakeStorage();
  saveRememberedUser(s, "  alice ", true);
  assert.equal(s.getItem(STORAGE_KEY), "alice");
});

test("clears the stored username when remember is unchecked", () => {
  const s = fakeStorage();
  saveRememberedUser(s, "alice", true);
  saveRememberedUser(s, "alice", false);
  assert.equal(s.getItem(STORAGE_KEY), null);
});

test("does not store an empty username", () => {
  const s = fakeStorage();
  saveRememberedUser(s, "   ", true);
  assert.equal(s.getItem(STORAGE_KEY), null);
});

test("loads defaults when nothing is stored", () => {
  assert.deepEqual(loadRememberedUser(fakeStorage()), { username: "", remember: false });
});

test("loads the stored username and ticks remember", () => {
  const s = fakeStorage();
  s.setItem(STORAGE_KEY, "bob");
  assert.deepEqual(loadRememberedUser(s), { username: "bob", remember: true });
});

test("form is prefilled from storage", () => {
  const s = fakeStorage();
  s.setItem(STORAGE_KEY, "bob");
  const form = fakeForm();
  initLoginForm(form, s);
  assert.equal(form.elements.username.value, "bob");
  assert.equal(form.elements.remember.checked, true);
});

test("submitting with remember checked stores only the username", () => {
  const s = fakeStorage();
  const form = fakeForm();
  initLoginForm(form, s);
  form.elements.username.value = "carol";
  form.elements.password.value = "secret";
  form.elements.remember.checked = true;
  form.submit();
  assert.equal(s.getItem(STORAGE_KEY), "carol");
  assert.equal(s.getItem("password"), null);
});

test("submitting with remember unchecked forgets the user", () => {
  const s = fakeStorage();
  s.setItem(STORAGE_KEY, "bob");
  const form = fakeForm();
  initLoginForm(form, s);
  form.elements.remember.checked = false;
  form.submit();
  assert.equal(s.getItem(STORAGE_KEY), null);
});
