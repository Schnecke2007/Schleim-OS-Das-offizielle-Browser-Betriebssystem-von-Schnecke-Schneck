'use strict';
const api = window.schleimManager;
const $ = selector => document.querySelector(selector);
const report = message => { $('#error').textContent = message || ''; };
function render(status) {
  $('#profile-name').textContent = status.profileName || 'Schleim-Profil';
  if (status.firefoxInstalled) {
    $('#engine-state').textContent = status.firefoxRunning ? 'Gecko läuft' : 'Gecko ist bereit';
    $('#engine-state').className = 'status';
    $('#firefox-message').textContent = status.guest
    ? 'Gastmodus – Schleim Browser verwendet ein temporäres, privates Profil. Schleim-Konto und Cloud-Backup sind deaktiviert.'
    : status.firefoxRunning
      ? 'Dein Schleim-Browser-Profil ist geöffnet. Schließe alle Browserfenster vollständig, bevor du ein Cloud-Backup erstellst oder wiederherstellst.'
      : 'Die mitgelieferte Gecko-Engine verwendet den eigenen Profilordner von Schleim Browser.';
    $('#open-firefox').textContent = status.firefoxRunning ? 'Schleim-Browser-Fenster öffnen' : 'Schleim Browser starten';
  } else {
    $('#engine-state').textContent = 'Gecko-Laufzeit fehlt';
    $('#engine-state').className = 'status warning';
    $('#firefox-message').textContent = 'Die mitgelieferte Gecko-Laufzeit fehlt. Verwende „Schleim Browser reparieren“, um das vollständige Paket erneut zu installieren.';
  }
  $('#account-state').textContent = status.guest
    ? 'Gastmodus – Schleim-Konto und Cloud-Backup sind deaktiviert'
    : status.account
      ? 'Verbunden als ' + (status.account.login || status.account.name) + (status.hasPassphrase ? ' · Cloud-Passwort eingerichtet' : ' · Cloud-Passwort fehlt')
      : 'Noch nicht mit dem Schleim-Konto verbunden';
  $('#account').disabled = Boolean(status.guest);
  $('#open-firefox').disabled = !status.firefoxInstalled;
  $('#open-addons').disabled = !status.firefoxInstalled;
  $('#install-firefox').hidden = Boolean(status.firefoxInstalled);
  $('#notification-state').textContent = status.notificationsSupported
    ? 'Windows-Benachrichtigungen werden unterstützt.'
    : 'Windows-Benachrichtigungen sind auf diesem System nicht verfügbar.';
  const isDefault = Boolean(status.defaultHttpHandler && status.defaultHttpsHandler);
  const isRegistered = Boolean(status.defaultAppRegistered);
  $('#default-browser-state').textContent = isDefault
    ? 'Schleim Browser ist für HTTP und HTTPS als Standard ausgewählt.'
    : isRegistered
      ? 'Schleim Browser ist registriert. Wähle ihn jetzt in Windows für HTTP und HTTPS aus.'
      : 'Noch nicht registriert. Klicke auf „Als Standardbrowser festlegen“, um Schleim Browser in Windows anzubieten.';
  $('#test-notification').disabled = !status.notificationsSupported;
  $('#set-default-browser').disabled = !status.windows;
}
async function refresh() {
  try { render(await api.getStatus()); } catch (error) { report(error.message); }
}
$('#open-firefox').addEventListener('click', async () => { try { await api.openFirefox(); await refresh(); } catch (error) { report(error.message); } });
$('#open-addons').addEventListener('click', async () => { try { await api.openAddons(); await refresh(); } catch (error) { report(error.message); } });
$('#account').addEventListener('click', async () => { try { await api.openAccount(); } catch (error) { report(error.message); } });
$('#profile-folder').addEventListener('click', async () => { try { await api.openProfileFolder(); } catch (error) { report(error.message); } });
$('#profile-picker').addEventListener('click', async () => { try { await api.openProfilePicker(); } catch (error) { report(error.message); } });
$('#install-firefox').addEventListener('click', async () => { try { await api.downloadFirefox(); } catch (error) { report(error.message); } });
$('#test-notification').addEventListener('click', async () => {
  try { await api.testNotification(); $('#notification-state').textContent = 'Testbenachrichtigung wurde an Windows übergeben.'; }
  catch (error) { $('#notification-state').textContent = error.message; }
});
$('#set-default-browser').addEventListener('click', async () => {
  try {
    await api.setDefaultBrowser();
    $('#default-browser-state').textContent = 'Schleim Browser wurde registriert. Wähle ihn jetzt in den Windows-Standardeinstellungen für HTTP und HTTPS aus.';
    await refresh();
  } catch (error) { $('#default-browser-state').textContent = error.message; }
});
api.onStatus(render);
refresh();
setInterval(refresh, 4000);
