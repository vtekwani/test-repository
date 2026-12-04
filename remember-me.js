(function (root) {
  var STORAGE_KEY = "rememberedUsername";

  function getRemembered(storage) {
    return storage.getItem(STORAGE_KEY) || "";
  }

  function applyRememberMe(storage, username, remember) {
    var name = (username || "").trim();
    if (remember && name) {
      storage.setItem(STORAGE_KEY, name);
    } else {
      storage.removeItem(STORAGE_KEY);
    }
  }

  var api = { STORAGE_KEY: STORAGE_KEY, getRemembered: getRemembered, applyRememberMe: applyRememberMe };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.RememberMe = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
