'use strict';
const api = window.schleimManager;
const $ = selector => document.querySelector(selector);
const report = message => { $('#error').textContent = message || ''; };
function render(status) {
  $('#profile-name').textContent = status.profileName || 'Firefox-Profil';
  if (status.firefoxInstalled) {
    $('#engine-state').textContent = status.firefoxRunning ? 'Firefox läuft' : 'Firefox ist bereit';
    $('#engine-state').className = 'status';
    $('#firefox-message').textContent = status.guest
    ? 'Gastmodus – Firefox verwendet ein temporäres Profil. Schleim-Konto und Cloud-Backup sind deaktiviert.'
    : status.firefoxRunning
      ? 'Dein Firefox-Profil ist geöffnet. Schließe Firefox vollständig, bevor du ein Cloud-Backup erstellst oder wiederherstellst.'
      : 'Firefox verwendet den eigenen Profilordner von Schleim Browser.';
    $('#open-firefox').textContent = status.firefoxRunning ? 'Firefox-Fenster öffnen' : 'Firefox starten';
  } else {
    $('#engine-state').textContent = 'Firefox nicht gefunden';
    $('#engine-state').className = 'status warning';
    $('#firefox-message').textContent = 'Installiere zuerst Mozilla Firefox. Schleim Browser verwendet anschließend die native Firefox-Engine.';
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
api.onStatus(render);
refresh();
setInterval(refresh, 4000);
