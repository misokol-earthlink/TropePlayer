'use strict';
(() => {
  const COOKIE = 'GitHubAccountName';
  const MAX_AGE = 365 * 24 * 60 * 60;
  const form = document.getElementById('accountForm');
  const field = document.getElementById('accountName');
  const status = document.getElementById('status');
  const cancel = document.getElementById('cancel');
  let finished = false;

  function readAccount() {
    const prefix = COOKIE + '=';
    const entry = document.cookie.split(';').map(s => s.trim())
      .find(s => s.startsWith(prefix));
    if (!entry) return '';
    try { return decodeURIComponent(entry.slice(prefix.length)); }
    catch { return ''; }
  }

  function saveAccount(name) {
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${COOKIE}=${encodeURIComponent(name)}; Max-Age=${MAX_AGE}; Path=/; SameSite=Lax${secure}`;
    if (readAccount() !== name) throw new Error('The browser did not retain the account cookie. Check cookie permissions.');
  }

  function finish(result, name) {
    if (finished) return;
    finished = true;
    if (window.opener && !window.opener.closed) {
      window.opener.postMessage({ type: 'TropePlayer.GitHubAccount', status: result, accountName: name }, location.origin);
      window.close();
    }
    status.textContent = result === 'confirmed'
      ? `Account name saved: ${name}. You may close this page.`
      : 'Cancelled. The stored account name has not been changed.';
    field.disabled = true;
    form.querySelector('button[type="submit"]').disabled = true;
    cancel.disabled = true;
  }

  try { field.value = readAccount(); }
  catch { status.textContent = 'Browser cookie access is unavailable.'; }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = field.value.trim();
    // Syntax check only; GitHub existence and access checks belong to TropePlayer.
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(name) || name.length > 39) {
      status.textContent = 'Enter a GitHub username of 1–39 letters, digits or single hyphens, with no leading or trailing hyphen.';
      field.focus();
      return;
    }
    try { saveAccount(name); }
    catch (error) { status.textContent = error.message; return; }
    finish('confirmed', name);
  });
  cancel.addEventListener('click', () => finish('cancelled', null));
  field.focus();
})();
