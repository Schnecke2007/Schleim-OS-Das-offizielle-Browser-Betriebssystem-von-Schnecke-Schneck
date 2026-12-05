'use strict';
const api = window.schleimAccount;
const $ = selector => document.querySelector(selector);
let deviceFlow = null;
let pollTimer = null;
const report = (node, message, error = false) => {
  $(node).textContent = message || '';
  $(node).classList.toggle('error', error);
};
function setBusy(value) {
  for (const selector of ['#login','#save-passphrase','#backup','#restore','#backup-vpn','#restore-vpn','#signout']) {
    $(selector).disabled = Boolean(value);
  }
}
function render(status) {
  const account = status.account;
  $('#account-state').textContent = account ? 'Verbunden als ' + (account.login || account.name) : 'Nicht angemeldet';
  $('#login-area').hidden = Boolean(account);
  $('#connected-area').hidden = !account;
  $('#signout').hidden = !account;
  if (account) {
    $('#account-detail').textContent = (account.name || account.login) + ' · @' + account.login;
    $('#repository').textContent = 'Privates Repository: ' + account.repository + (account.lastBackupAt ? ' · Letzte Sicherung: ' + new Date(account.lastBackupAt).toLocaleString() : '');
  }

  const hasAccount = Boolean(account);
  const hasPassphrase = Boolean(status.hasPassphrase);
  $('#backup').disabled = !hasAccount || !hasPassphrase;
  $('#restore').disabled = !hasAccount || !hasPassphrase;
  $('#backup-vpn').disabled = !hasAccount || !hasPassphrase;
  $('#restore-vpn').disabled = !hasAccount || !hasPassphrase;
  $('#save-passphrase').disabled = !hasAccount;
  $('#profile-state').textContent = 'Gemeinsames Android-/Windows-Browserprofil: Einstellungen, Lesezeichen, Verlauf, Tabs und gespeicherte Schleim-Passwörter. Firefox-interne Profildateien werden nicht als Android-Profil ausgegeben.';
  $('#passphrase-status').textContent = hasPassphrase ? 'Ein Cloud-Passwort ist auf diesem Windows-Profil sicher gespeichert.' : 'Noch kein Cloud-Passwort gespeichert.';
  $('#vpn-state').textContent = status.vpnProfileCount + ' lokale WireGuard-Profile gefunden.';
  $('#signout').disabled = false;
}
async function refresh() {
  try { render(await api.getStatus()); } catch (error) { report('#error', error.message, true); }
}
async function doLoginPoll() {
  if (!deviceFlow) return;
  try {
    const result = await api.pollLogin();
    if (result?.pending) {
      report('#login-status', 'Warte auf die Bestätigung bei GitHub …');
      const nextInterval = Math.max(5000, (Number(result.intervalSeconds) || 5) * 1000);
      clearInterval(pollTimer);
      pollTimer = setInterval(doLoginPoll, nextInterval);
      return;
    }
    deviceFlow = null;
    clearInterval(pollTimer); pollTimer = null;
    $('#device-area').hidden = true;
    report('#login-status', 'GitHub-Konto erfolgreich verbunden.');
    await refresh();
  } catch (error) {
    if (/abgelaufen|expired/i.test(error.message)) {
      deviceFlow = null; clearInterval(pollTimer); pollTimer = null;
    }
    report('#login-status', error.message, true);
  }
}
$('#login').addEventListener('click', async () => {
  try {
    setBusy(true);
    deviceFlow = await api.beginLogin();
    $('#device-code').textContent = deviceFlow.userCode;
    $('#device-area').hidden = false;
    report('#login-status', 'Code bei GitHub bestätigen. Der Code läuft nach kurzer Zeit ab.');
    await api.openExternal(deviceFlow.verificationUri);
    clearInterval(pollTimer);
    pollTimer = setInterval(doLoginPoll, Math.max(5000, (deviceFlow.intervalSeconds || 5) * 1000));
  } catch (error) { report('#login-status', error.message, true); }
  finally { setBusy(false); }
});
$('#open-github').addEventListener('click', async () => {
  if (deviceFlow) await api.openExternal(deviceFlow.verificationUri);
});
$('#check-login').addEventListener('click', doLoginPoll);
$('#save-passphrase').addEventListener('click', async () => {
  try {
    await api.setPassphrase($('#passphrase').value);
    $('#passphrase').value = '';
    report('#passphrase-status', 'Cloud-Passwort wurde lokal verschlüsselt gespeichert.');
    await refresh();
  } catch (error) { report('#passphrase-status', error.message, true); }
});
$('#backup').addEventListener('click', async () => {
  if (!confirm('Die gemeinsame Android-/Windows-Browserprofilsicherung profile-v1.enc wird aktualisiert. Fortfahren?')) return;
  try {
    setBusy(true);
    const result = await api.backup();
    report('#profile-state', 'Gemeinsames Browserprofil gesichert. Archivgröße: ' + Math.round(result.bytes / 1024) + ' KB. VPN: ' + result.vpnUploaded + ' Profile.');
    await refresh();
  } catch (error) { report('#profile-state', error.message, true); }
  finally { setBusy(false); }
});
$('#restore').addEventListener('click', async () => {
  if (!confirm('Die gemeinsamen Browserdaten werden durch profile-v1.enc wiederhergestellt. Fortfahren?')) return;
  try {
    setBusy(true);
    const result = await api.restore();
    report('#profile-state', 'Gemeinsames Browserprofil wiederhergestellt: ' + result.bookmarks + ' Lesezeichen, ' + result.history + ' Verlaufseinträge, ' + result.tabs + ' Tabs, ' + result.passwords + ' Passwörter. VPN: ' + result.vpnImported + ' neu, ' + result.vpnReplaced + ' ersetzt.');
    await refresh();
  } catch (error) { report('#profile-state', error.message, true); }
  finally { setBusy(false); }
});
$('#backup-vpn').addEventListener('click', async () => {
  try {
    setBusy(true);
    const result = await api.backupVpn();
    report('#vpn-state', result.uploaded + ' WireGuard-Profile verschlüsselt gespeichert.');
  } catch (error) { report('#vpn-state', error.message, true); }
  finally { setBusy(false); await refresh(); }
});
$('#restore-vpn').addEventListener('click', async () => {
  if (!confirm('Cloud-VPN-Profile werden importiert. Gleichnamige lokale Profile werden durch die Cloud-Version ersetzt. Fortfahren?')) return;
  try {
    setBusy(true);
    const result = await api.restoreVpn();
    report('#vpn-state', result.imported + ' Profile neu importiert, ' + result.replaced + ' Profile aktualisiert.');
  } catch (error) { report('#vpn-state', error.message, true); }
  finally { setBusy(false); await refresh(); }
});
$('#signout').addEventListener('click', async () => {
  if (!confirm('Vom Schleim-Konto abmelden? Cloud-Backups bleiben in GitHub erhalten.')) return;
  try { await api.signOut(); deviceFlow = null; clearInterval(pollTimer); await refresh(); }
  catch (error) { report('#error', error.message, true); }
});
api.onStatus(render);
refresh();
setInterval(refresh, 5000);
