'use strict';

const $ = selector => document.querySelector(selector);
let deviceFlow = null;
let pollTimer = null;

async function native(payload) {
  const response = await browser.runtime.sendNativeMessage('schleim-browser', payload);
  if (!response || response.ok !== true) throw new Error(response?.error || 'Native Host hat keine gültige Antwort geliefert.');
  return response;
}

function status(selector, message, error = false) {
  const node = $(selector);
  node.textContent = message || '';
  node.classList.toggle('error', Boolean(error));
}

function isHttpUrl(value) {
  try {
    const protocol = new URL(value).protocol;
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

function extensionSettingsSnapshot() {
  const result = {};
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key || !key.startsWith('ssos-')) continue;
    if (/account|session|token|password|passphrase|profile-(active|registry|guest)/i.test(key)) continue;
    const value = localStorage.getItem(key);
    if (value !== null && value.length < 500000) result[key] = value;
  }
  return result;
}

const SENSITIVE_STORAGE_KEY = /(token|password|secret|session|auth|oauth|private.?key)/i;

function collectSafeExtensionLocalStorage() {
  const values = {};
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key || SENSITIVE_STORAGE_KEY.test(key)) continue;
    const value = localStorage.getItem(key);
    if (value !== null) values[key] = value;
  }
  return values;
}

async function collectBrowserData() {
  const [bookmarks, history, tabs] = await Promise.all([
    browser.bookmarks.getTree(),
    browser.history.search({ text: '', startTime: 0, maxResults: 5000 }),
    browser.tabs.query({ currentWindow: true })
  ]);
  return {
    bookmarks: flattenBookmarks(bookmarks),
    history: history.map(item => ({
      url: item.url,
      title: item.title || item.url,
      visitedAt: item.lastVisitTime || 0,
      visitCount: item.visitCount || 0
    })).filter(item => isHttpUrl(item.url)),
    tabs: tabs.filter(tab => isHttpUrl(tab.url)).map(tab => ({
      url: tab.url,
      title: tab.title || tab.url,
      active: Boolean(tab.active)
    })),
    extensionData: extensionSettingsSnapshot(),
    activeTabIndex: Math.max(0, tabs.filter(tab => isHttpUrl(tab.url)).findIndex(tab => tab.active)),
    desktopMode: true
  };
}

function flattenBookmarks(nodes, output = []) {
  for (const node of Array.isArray(nodes) ? nodes : []) {
    if (node.url && isHttpUrl(node.url)) {
      output.push({ url: node.url, title: node.title || node.url });
    }
    if (Array.isArray(node.children)) flattenBookmarks(node.children, output);
  }
  return output;
}

async function importBookmarks(tree) {
  const saved = flattenBookmarks(tree);
  if (!saved.length) return 0;
  let folder = (await browser.bookmarks.search({ title: 'Schleim Browser Cloud Import' }))
    .find(item => !item.url);
  if (!folder) folder = await browser.bookmarks.create({ title: 'Schleim Browser Cloud Import' });

  const existing = new Set((await browser.bookmarks.getChildren(folder.id)).filter(item => item.url).map(item => item.url));
  let created = 0;
  for (const item of saved) {
    if (existing.has(item.url)) continue;
    await browser.bookmarks.create({ parentId: folder.id, title: item.title, url: item.url });
    existing.add(item.url);
    created += 1;
  }
  return created;
}

async function importHistory(items) {
  let created = 0;
  const seen = new Set();
  for (const item of (Array.isArray(items) ? items : []).slice(0, 1500)) {
    if (!isHttpUrl(item.url) || seen.has(item.url)) continue;
    seen.add(item.url);
    try {
      await browser.history.addUrl({ url: item.url });
      created += 1;
    } catch {}
  }
  return created;
}

async function restoreExtensionSettings(settings) {
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) return 0;
  let restored = 0;
  for (const [key, value] of Object.entries(settings)) {
    if (!key.startsWith('ssos-') || /account|session|token|password|passphrase|profile-(active|registry|guest)/i.test(key)) continue;
    if (typeof value !== 'string' || value.length > 500000) continue;
    localStorage.setItem(key, value);
    restored += 1;
  }
  return restored;
}

async function refreshAccount() {
  const result = await native({ action: 'account.status' });
  const account = result.account;
  $('#account-state').textContent = account ? 'Verbunden als @' + account.login : 'Nicht angemeldet';
  $('#account-detail').textContent = account
    ? 'Privates Repository: ' + account.repository + (account.lastBackupAt ? ' · Letzte Sicherung: ' + new Date(account.lastBackupAt).toLocaleString() : '')
    : 'Verbinde dein GitHub-Konto, um gemeinsame Browser-Backups zu verwenden.';
  $('#login').hidden = Boolean(account);
  $('#signout').hidden = !account;
  $('#passphrase-state').textContent = result.hasPassphrase
    ? 'Cloud-Passwort ist DPAPI-verschlüsselt auf diesem Windows-Profil gespeichert.'
    : 'Noch kein Cloud-Passwort gespeichert.';
  $('#backup').disabled = !account || !result.hasPassphrase;
  $('#restore').disabled = !account || !result.hasPassphrase;
  $('#vpn-backup').disabled = !account || !result.hasPassphrase;
  $('#vpn-restore').disabled = !account || !result.hasPassphrase;
  $('#save-passphrase').disabled = !account;
  return result;
}

async function refreshVault() {
  const result = await native({ action: 'passwords.list' });
  const list = $('#vault-list');
  list.replaceChildren();
  for (const item of result.items || []) {
    const row = document.createElement('div');
    row.className = 'item';
    const label = document.createElement('div');
    const strong = document.createElement('strong');
    strong.textContent = item.username;
    const small = document.createElement('small');
    small.textContent = item.origin;
    label.append(strong, small);
    const remove = document.createElement('button');
    remove.className = 'danger';
    remove.textContent = 'Löschen';
    remove.addEventListener('click', async () => {
      if (!confirm('Diesen Login aus dem DPAPI-geschützten Windows-Passwortspeicher entfernen?')) return;
      await native({ action: 'passwords.remove', id: item.id });
      await refreshVault();
    });
    row.append(label, remove);
    list.appendChild(row);
  }
  status('#vault-state', (result.items || []).length + ' verschlüsselte Logins gespeichert.');
}

async function refreshVpn() {
  const result = await native({ action: 'vpn.list' });
  const list = $('#vpn-list');
  list.replaceChildren();
  for (const item of result.profiles || []) {
    const row = document.createElement('div');
    row.className = 'item';
    const label = document.createElement('div');
    const strong = document.createElement('strong');
    strong.textContent = item.name;
    const small = document.createElement('small');
    small.textContent = item.connected ? 'Tunnel aktiv' : 'Getrennt';
    label.append(strong, small);

    const actions = document.createElement('div');
    actions.className = 'actions';
    const toggle = document.createElement('button');
    toggle.textContent = item.connected ? 'Trennen' : 'Verbinden';
    toggle.addEventListener('click', async () => {
      toggle.disabled = true;
      try {
        await native({ action: item.connected ? 'vpn.disconnect' : 'vpn.connect', id: item.id });
        await refreshVpn();
      } catch (error) {
        status('#vpn-state', error.message, true);
        toggle.disabled = false;
      }
    });
    const remove = document.createElement('button');
    remove.className = 'danger';
    remove.textContent = 'Entfernen';
    remove.addEventListener('click', async () => {
      if (!confirm('Dieses WireGuard-Profil wirklich entfernen?')) return;
      try {
        await native({ action: 'vpn.remove', id: item.id });
        await refreshVpn();
      } catch (error) { status('#vpn-state', error.message, true); }
    });
    actions.append(toggle, remove);
    row.append(label, actions);
    list.appendChild(row);
  }
  status('#vpn-state', (result.profiles || []).length + ' verschlüsselte WireGuard-Profile lokal gespeichert.');
}

async function refreshEngine() {
  const result = await native({ action: 'engine.status' });
  $('#engine-state').textContent = 'Gecko ' + result.version + ' · Windows ' + result.architecture;
  $('#engine-detail').textContent = 'Firefox-Quellrevision: ' + result.sourceRevision;
  $('#engine-updates').disabled = false;
}

async function refreshAll() {
  try {
    await Promise.all([refreshEngine(), refreshAccount(), refreshVault(), refreshVpn()]);
  } catch (error) {
    status('#account-message', error.message, true);
  }
}

async function pollDeviceFlow() {
  if (!deviceFlow) return;
  try {
    const result = await native({ action: 'account.poll-login' });
    if (result.pending) {
      status('#account-message', 'Warte auf die Bestätigung bei GitHub …');
      clearTimeout(pollTimer);
      pollTimer = setTimeout(pollDeviceFlow, Math.max(5000, (Number(result.intervalSeconds) || 5) * 1000));
      return;
    }
    deviceFlow = null;
    clearTimeout(pollTimer);
    $('#device-area').hidden = true;
    status('#account-message', 'GitHub-Konto erfolgreich verbunden.');
    await refreshAll();
  } catch (error) {
    if (/abgelaufen|expired/i.test(error.message)) {
      deviceFlow = null;
      clearTimeout(pollTimer);
    }
    status('#account-message', error.message, true);
  }
}

$('#login').addEventListener('click', async () => {
  try {
    const flow = await native({ action: 'account.begin-login' });
    deviceFlow = flow;
    $('#device-code').textContent = flow.userCode;
    $('#device-area').hidden = false;
    await browser.tabs.create({ url: flow.verificationUri });
    status('#account-message', 'Bestätige den einmaligen Code bei GitHub.');
    clearTimeout(pollTimer);
    pollTimer = setTimeout(pollDeviceFlow, Math.max(5000, Number(flow.intervalSeconds || 5) * 1000));
  } catch (error) {
    status('#account-message', error.message, true);
  }
});

$('#open-github').addEventListener('click', async () => {
  if (deviceFlow?.verificationUri) await browser.tabs.create({ url: deviceFlow.verificationUri });
});
$('#check-login').addEventListener('click', pollDeviceFlow);

$('#save-passphrase').addEventListener('click', async () => {
  try {
    const value = $('#passphrase').value;
    await native({ action: 'account.set-passphrase', value });
    $('#passphrase').value = '';
    status('#passphrase-state', 'Cloud-Passwort wurde mit Windows DPAPI verschlüsselt gespeichert.');
    await refreshAccount();
  } catch (error) {
    status('#passphrase-state', error.message, true);
  }
});

$('#backup').addEventListener('click', async () => {
  if (!confirm('Das gemeinsame Browserprofil wird verschlüsselt in deinem privaten GitHub-Repository aktualisiert. Fortfahren?')) return;
  try {
    status('#cloud-state', 'Lese Firefox-Lesezeichen, Verlauf und Tabs …');
    const browserData = await collectBrowserData();
    const result = await native({ action: 'cloud.backup', browserData });
    status('#cloud-state', 'Cloud-Backup erstellt: ' + result.bookmarks + ' Lesezeichen, ' + result.history + ' Verlaufseinträge, ' + result.tabs + ' Tabs, ' + result.passwordsImported + ' Passwörter importiert (' + result.passwordsTotal + ' gesamt) und ' + result.vpnUploaded + ' VPN-Profile. Archivgröße: ' + Math.round(result.bytes / 1024) + ' KB.');
    await refreshAccount();
  } catch (error) {
    status('#cloud-state', error.message, true);
  }
});

$('#restore').addEventListener('click', async () => {
  if (!confirm('Das Cloud-Backup wird in dieses Firefox-Profil übernommen. Lesezeichen werden in einen separaten Importordner gelegt, vorhandene Einträge bleiben erhalten. Verlauf, Schleim-Einstellungen und Passwortspeicher werden ergänzt bzw. ersetzt. Fortfahren?')) return;
  try {
    status('#cloud-state', 'Lade verschlüsselte Sicherung …');
    const result = await native({ action: 'cloud.restore' });
    const bookmarks = await importBookmarks(result.bookmarks);
    const history = await importHistory(result.history);
    const settings = await restoreExtensionSettings(result.extensionData);
    const tabs = (result.tabs || []).filter(item => isHttpUrl(item.url)).slice(0, 25);
    let restoredActiveTab = null;
    for (let index = 0; index < tabs.length; index += 1) {
      const created = await browser.tabs.create({
        url: tabs[index].url,
        active: index === Math.min(result.activeTabIndex || 0, Math.max(0, tabs.length - 1))
      });
      if (created.active) restoredActiveTab = created.id;
    }
    status('#cloud-state', 'Wiederhergestellt: ' + bookmarks + ' neue Lesezeichen, ' + history + ' Verlaufseinträge, ' + tabs.length + ' Tabs, ' + result.passwords + ' Passwörter, ' + settings + ' Schleim-Einstellungen. VPN: ' + result.vpnImported + ' neu, ' + result.vpnReplaced + ' aktualisiert.');
    await refreshAccount();
    await refreshVault();
    await refreshVpn();
  } catch (error) {
    status('#cloud-state', error.message, true);
  }
});

$('#signout').addEventListener('click', async () => {
  if (!confirm('Vom Schleim-Konto abmelden? Das private GitHub-Backup bleibt erhalten.')) return;
  try {
    await native({ action: 'account.sign-out' });
    await refreshAccount();
    status('#account-message', 'Abgemeldet. Die Cloud-Dateien wurden nicht gelöscht.');
  } catch (error) { status('#account-message', error.message, true); }
});

$('#vault-save').addEventListener('click', async () => {
  try {
    await native({
      action: 'passwords.save',
      item: {
        origin: $('#vault-origin').value,
        username: $('#vault-username').value,
        password: $('#vault-password').value
      }
    });
    $('#vault-password').value = '';
    await refreshVault();
    status('#vault-state', 'Login wurde DPAPI-verschlüsselt gespeichert.');
  } catch (error) { status('#vault-state', error.message, true); }
});
$('#vault-refresh').addEventListener('click', () => refreshVault().catch(error => status('#vault-state', error.message, true)));

$('#vpn-import').addEventListener('click', async () => {
  const file = $('#vpn-file').files?.[0];
  if (!file) {
    status('#vpn-state', 'Wähle zuerst eine WireGuard-.conf-Datei aus.', true);
    return;
  }
  try {
    const config = await file.text();
    await native({ action: 'vpn.import', name: file.name.replace(/\.conf$/i, ''), config });
    $('#vpn-file').value = '';
    await refreshVpn();
    status('#vpn-state', 'WireGuard-Profil wurde geprüft und DPAPI-verschlüsselt gespeichert.');
  } catch (error) { status('#vpn-state', error.message, true); }
});
$('#vpn-refresh').addEventListener('click', () => refreshVpn().catch(error => status('#vpn-state', error.message, true)));
$('#vpn-backup').addEventListener('click', async () => {
  try {
    const result = await native({ action: 'cloud.backup-vpn' });
    status('#vpn-state', result.uploaded + ' VPN-Profile wurden verschlüsselt gesichert.');
  } catch (error) { status('#vpn-state', error.message, true); }
});
$('#vpn-restore').addEventListener('click', async () => {
  if (!confirm('Cloud-VPN-Profile werden importiert. Gleichnamige lokale Profile werden durch die Cloud-Version ersetzt. Fortfahren?')) return;
  try {
    const result = await native({ action: 'cloud.restore-vpn' });
    status('#vpn-state', result.imported + ' Profile importiert, ' + result.replaced + ' Profile aktualisiert.');
    await refreshVpn();
  } catch (error) { status('#vpn-state', error.message, true); }
});

refreshAll();

$('#engine-updates').addEventListener('click', () => {
  browser.tabs.create({ url: 'https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases' });
});
