const STORAGE_KEY = "rememberedUsername";

function saveRememberedUser(storage, username, remember) {
  const name = (username || "").trim();
  if (remember && name) {
    storage.setItem(STORAGE_KEY, name);
  } else {
    storage.removeItem(STORAGE_KEY);
  }
}

function loadRememberedUser(storage) {
  const username = storage.getItem(STORAGE_KEY);
  return { username: username || "", remember: Boolean(username) };
}

function initLoginForm(form, storage) {
  const username = form.elements.username;
  const remember = form.elements.remember;

  const saved = loadRememberedUser(storage);
  username.value = saved.username;
  remember.checked = saved.remember;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    // Only the username is remembered; the password is never stored.
    saveRememberedUser(storage, username.value, remember.checked);
  });
}

if (typeof module !== "undefined") {
  module.exports = { STORAGE_KEY, saveRememberedUser, loadRememberedUser, initLoginForm };
}
if (typeof document !== "undefined") {
  initLoginForm(document.getElementById("login-form"), window.localStorage);
}
