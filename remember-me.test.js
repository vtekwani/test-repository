const fs = require('fs');
const path = require('path');
const { STORAGE_KEY, initRememberMe } = require('./remember-me');

function loadPage() {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  document.body.innerHTML = html.match(/<body>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/, '');
}

function submit() {
  const form = document.getElementById('login-form');
  form.addEventListener('submit', (e) => e.preventDefault());
  form.dispatchEvent(new Event('submit', { cancelable: true }));
}

beforeEach(() => {
  localStorage.clear();
  loadPage();
});

test('renders an unchecked remember me checkbox by default', () => {
  initRememberMe(document, localStorage);
  expect(document.getElementById('remember-me').checked).toBe(false);
  expect(document.getElementById('username').value).toBe('');
});

test('stores the username on submit when remember me is checked', () => {
  initRememberMe(document, localStorage);
  document.getElementById('username').value = 'alice';
  document.getElementById('remember-me').checked = true;
  submit();
  expect(localStorage.getItem(STORAGE_KEY)).toBe('alice');
});

test('does not store the username when remember me is unchecked', () => {
  initRememberMe(document, localStorage);
  document.getElementById('username').value = 'alice';
  submit();
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
});

test('never stores the password', () => {
  initRememberMe(document, localStorage);
  document.getElementById('username').value = 'alice';
  document.getElementById('password').value = 'secret';
  document.getElementById('remember-me').checked = true;
  submit();
  expect(JSON.stringify(localStorage)).not.toContain('secret');
});

test('prefills the username and checks the box on the next visit', () => {
  localStorage.setItem(STORAGE_KEY, 'bob');
  initRememberMe(document, localStorage);
  expect(document.getElementById('username').value).toBe('bob');
  expect(document.getElementById('remember-me').checked).toBe(true);
});

test('forgets the username when the box is unchecked on submit', () => {
  localStorage.setItem(STORAGE_KEY, 'bob');
  initRememberMe(document, localStorage);
  document.getElementById('remember-me').checked = false;
  submit();
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
});
