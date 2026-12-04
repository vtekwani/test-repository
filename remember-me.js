(function (root) {
  var STORAGE_KEY = "rememberedUsername";

  function saveUsername(storage, username, remember) {
    if (remember && username) {
      storage.setItem(STORAGE_KEY, username);
    } else {
      storage.removeItem(STORAGE_KEY);
    }
  }

  function loadUsername(storage) {
    return storage.getItem(STORAGE_KEY) || "";
  }

  function init(doc, storage) {
    var form = doc.getElementById("login-form");
    var username = doc.getElementById("username");
    var remember = doc.getElementById("remember-me");

    var saved = loadUsername(storage);
    if (saved) {
      username.value = saved;
      remember.checked = true;
    }

    form.addEventListener("submit", function () {
      saveUsername(storage, username.value.trim(), remember.checked);
    });
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    saveUsername: saveUsername,
    loadUsername: loadUsername,
    init: init,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.RememberMe = api;
  }
})(this);
