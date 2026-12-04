(function (root) {
  var STORAGE_KEY = 'rememberedUsername';

  function saveUsername(storage, username) {
    storage.setItem(STORAGE_KEY, username);
  }

  function clearUsername(storage) {
    storage.removeItem(STORAGE_KEY);
  }

  function getRememberedUsername(storage) {
    return storage.getItem(STORAGE_KEY);
  }

  // Prefills the username and ticks the checkbox if a username was remembered,
  // and updates storage whenever the form is submitted.
  function initRememberMe(doc, storage) {
    var form = doc.getElementById('login-form');
    var usernameInput = doc.getElementById('username');
    var rememberCheckbox = doc.getElementById('remember-me');

    var remembered = getRememberedUsername(storage);
    if (remembered) {
      usernameInput.value = remembered;
      rememberCheckbox.checked = true;
    }

    form.addEventListener('submit', function () {
      var username = usernameInput.value.trim();
      if (rememberCheckbox.checked && username) {
        saveUsername(storage, username);
      } else {
        clearUsername(storage);
      }
    });
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    saveUsername: saveUsername,
    clearUsername: clearUsername,
    getRememberedUsername: getRememberedUsername,
    initRememberMe: initRememberMe
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.RememberMe = api;
    root.document.addEventListener('DOMContentLoaded', function () {
      initRememberMe(root.document, root.localStorage);
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
