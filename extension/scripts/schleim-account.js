(() => {
  'use strict';

  // Public identifier only. Set this after creating the Schleim OS GitHub App.
  // Never put a GitHub App private key or client secret in this extension.
  const GITHUB_APP_CLIENT_ID = 'Iv23lihfJBU95UVCrVt1';
  const GITHUB_APP_INSTALL_URL = 'https://github.com/apps/schleim-os-account';
  const GITHUB_APP_SLUG = 'schleim-os-account';
  const API = 'https://api.github.com';
  const DEVICE_CODE_URL = 'https://github.com/login/device/code';
  const TOKEN_URL = 'https://github.com/login/oauth/access_token';
  const REPO_NAME = 'schleim-os-cloud';
  const PROFILE_ID = localStorage.getItem('ssos-profile-active-id') || 'default';
  const IS_GUEST = window.SSOS_ACTIVE_PROFILE?.guest === true;
  const PROFILE_NAME = window.SSOS_ACTIVE_PROFILE?.name || (PROFILE_ID === 'default' ? 'Standard' : 'Profil');
  const PROFILE_SLUG = PROFILE_NAME.normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40) || 'profile';
  const ROOT_BACKUP_PATH = 'schleim-os-backup.json';
  const BACKUP_PATH = PROFILE_NAME.toLowerCase() === 'standard' ? ROOT_BACKUP_PATH : 'schleim-browser/profiles/' + PROFILE_SLUG + '/schleim-os-backup.json';
  const LEGACY_BACKUP_PATH = PROFILE_ID === 'default' ? null : 'profiles/' + encodeURIComponent(PROFILE_ID) + '/schleim-os-backup.json';
  const LEGACY_ROOT_BACKUP_PATH = window.SSOS_PROFILE_BOOTSTRAP?.desktop === true && BACKUP_PATH !== ROOT_BACKUP_PATH
    ? ROOT_BACKUP_PATH
    : null;
  const BACKUP_PATH_CANDIDATES = [...new Set([BACKUP_PATH, LEGACY_ROOT_BACKUP_PATH, LEGACY_BACKUP_PATH].filter(Boolean))];
  const STORAGE_KEY = 'ssos-schleim-account-session-v1:' + PROFILE_ID;
  const LEGACY_STORAGE_KEY = 'ssos-schleim-account-session-v1';
  const API_VERSION = '2022-11-28';
  const NATIVE_FIREFOX_BACKUP_PATH = 'schleim-browser/firefox-native-v1.enc';
  const NATIVE_FIREFOX_BACKUP_FORMAT = 'schleim-browser-native-firefox-data';
  const NATIVE_ENVELOPE_FORMAT = 'schleim-browser-encrypted-profile';
  const NATIVE_KDF_ITERATIONS = 600000;
  const NATIVE_BACKUP_MAX_BYTES = 35 * 1024 * 1024;
  const NATIVE_HISTORY_LIMIT = 5000;
  const NATIVE_PASSWORD_LIMIT = 20000;

  const TEXT = {
    de: {
      title:'Schleim-Konto', intro:'Verbinde dein Schleim-Konto (Anmeldung über GitHub) und sichere deine Schleim-OS-Einstellungen in einem privaten Cloud-Repository.',
      login:'Mit Schleim-Konto verbinden', connected:'Schleim-Konto verbunden als', email:'Verifizierte E-Mail', repository:'Privates Schleim-Cloud-Repository',
      save:'Jetzt in der Cloud sichern', restore:'Cloud-Sicherung wiederherstellen', logout:'Abmelden',
      notConfigured:'Die sichere Anmeldung für das Schleim-Konto ist noch nicht eingerichtet. Die GitHub-App-Client-ID fehlt.',
      setup:'GitHub-App installieren', installApp:'GitHub-App bei GitHub installieren', setupNote:'Für Nutzerkonten anderer Personen muss deine App öffentlich sein. Aktiviere Device Flow und richte die Berechtigungen laut Anleitung ein.',
      device:'Öffne GitHub und gib diesen einmaligen Code ein:', openGitHub:'GitHub-Gerätefreigabe öffnen', cancel:'Abbrechen', waiting:'Warte auf die Bestätigung bei GitHub …',
      created:'Schleim-Konto verbunden. Dein privates Backup-Repository ist bereit.',
      saved:'Cloud-Sicherung erfolgreich gespeichert.', restored:'Cloud-Sicherung geladen. Schleim OS wird neu gestartet …',
      confirmRestore:'Die lokale Schleim-OS-Konfiguration wird durch die Cloud-Sicherung ersetzt. Fortfahren?',
      noBackup:'Keine Schleim-OS-Startseiten-Sicherung (schleim-os-backup.json) für dieses Profil gefunden. Die verschlüsselte Browser-Sicherung (schleim-browser/profile-v1.enc) ist eine separate Datei und wird über das native Browsermenü wiederhergestellt.',
      emailMissing:'Dein GitHub-Konto hat keine verifizierte primäre E-Mail-Adresse. Bitte bestätige sie zuerst direkt bei GitHub.',
      repoPublic:'Das Repository schleim-os-cloud ist nicht privat. Aus Sicherheitsgründen wird dort keine Sicherung gespeichert.',
      repoPermission:'GitHub hat den Zugriff verweigert. Prüfe die App-Berechtigungen: Repository creation (write), Contents (read/write) und Email addresses (read).',
      cancelled:'Anmeldung abgebrochen.', expired:'Der GitHub-Code ist abgelaufen. Starte die Anmeldung erneut.',
      authError:'GitHub-Anmeldung fehlgeschlagen.', backupError:'Cloud-Sicherung fehlgeschlagen.',
      accountNotice:'Die Anmeldung für dein Schleim-Konto wird sicher über GitHub bestätigt. Dein GitHub-Passwort gibst du ausschließlich direkt bei GitHub ein. Schleim OS fragt es nicht ab und speichert es nicht. Prüfe bei der Gerätefreigabe, dass GitHub „Schleim OS Account“ anzeigt.',
      privacy:'Das Backup-Repository ist privat. Zugriffstokens werden lokal in den Erweiterungsdaten gespeichert und niemals in das Backup-Repository geschrieben. Du kannst die App-Berechtigung jederzeit in deinen GitHub-Einstellungen widerrufen.',
      signOutConfirm:'Möchtest du dich vom Schleim-Konto abmelden? Die private Sicherung auf GitHub bleibt erhalten.',
      signingIn:'GitHub-Anmeldung wird vorbereitet …', creating:'Privates Backup-Repository wird gesucht oder erstellt …',
      noPermission:'GitHub-App-Berechtigungen fehlen oder die App wurde nicht auf diesem Konto installiert.',
      ownerMismatch:'Das gefundene Repository gehört nicht zum angemeldeten GitHub-Konto.',
      retry:'Erneut versuchen', help:'Einrichtungsanleitung öffnen', lastBackup:'Letzte Cloud-Sicherung',
      notYet:'Noch keine Sicherung auf diesem Gerät', account:'Schleim-Konto (GitHub-Anmeldung)', nativeSyncNote:'Mozilla Sync bleibt deaktiviert. Nach der Anmeldung kannst du native Firefox-Daten mit einem eigenen Cloud-Passwort verschlüsselt sichern, wiederherstellen und zwischen Geräten abgleichen.',
      nativeSyncTitle:'Native Firefox-Daten',
      nativeSyncIntro:'Lesezeichen, bis zu 5.000 Verlauf-URLs, Cookies, gespeicherte Passwörter und bis zu 1.000 offene Tabs werden direkt aus Firefox gelesen. Der Datenstand wird vor dem Upload lokal verschlüsselt.',
      nativeSyncPassphrase:'Eigenes Cloud-Passwort (mindestens 12 Zeichen)',
      nativeSyncSave:'Firefox-Daten sichern',
      nativeSyncRestore:'Sicherung wiederherstellen',
      nativeSyncNow:'Geräte abgleichen',
      nativeSyncWarning:'Wichtig: Cookies können aktive Website-Anmeldungen enthalten. Private Fenster werden nicht gesichert; Firefox-Container werden getrennt zugeordnet. Das Cloud-Passwort wird nicht gespeichert. Ohne dieses Passwort kann die Sicherung nicht entschlüsselt werden. Firefox kann beim Zugriff auf Passwörter zusätzlich sein Hauptpasswort abfragen.',
      nativeSyncSaved:'Die verschlüsselte Firefox-Sicherung wurde gespeichert.',
      nativeSyncNoBackup:'Es wurde noch keine native Firefox-Sicherung in der Schleim Cloud gefunden.',
      nativeSyncSaving:'Firefox-Daten werden gelesen und lokal verschlüsselt …',
      nativeSyncLoading:'Verschlüsselte Firefox-Sicherung wird geladen …',
      nativeSyncMerging:'Lokale Firefox-Daten werden mit der Cloud abgeglichen …',
      nativeSyncRestored:'Firefox-Daten wurden mit dem lokalen Profil zusammengeführt.',
      nativeSyncCompleted:'Abgleich abgeschlossen. Die zusammengeführten Daten wurden erneut verschlüsselt in der Cloud gespeichert.',
      nativeSyncConfirm:'Firefox-Daten einschließlich Cookies und gespeicherter Passwörter werden verschlüsselt übertragen. Fortfahren?',
      nativeSyncRestoreConfirm:'Cloud-Daten werden mit dem aktuellen Firefox-Profil zusammengeführt. Vorhandene lokale Daten werden nicht pauschal gelöscht. Fortfahren?',
      nativeSyncPassphraseRequired:'Gib dein Schleim-Cloud-Passwort mit mindestens 12 Zeichen ein.',
      nativeSyncUnavailable:'Die native Firefox-Synchronisierung ist in diesem Build nicht verfügbar.',
      storeLoginIntro:'Melde dich mit deinem Schleim-Konto an, um den Schleim-Store freizuschalten.', storeUnlocked:'Der Schleim-Store ist freigeschaltet.', installFirst:'Installiere zuerst die GitHub-App.', installIntro:'Die GitHub-App-Seite wurde geöffnet. Installiere Schleim OS Account in deinem GitHub-Konto und fahre danach hier fort.',
      continueAfterInstall:'Ich habe die App installiert – weiter', checkingInstallation:'Prüfe die GitHub-App-Installation …', waitingForInstallation:'Warte, bis GitHub die Installation deinem Konto zuordnet …',
      installationMissing:'Die GitHub-App wurde noch nicht erkannt. Installiere sie auf deinem GitHub-Konto und versuche es erneut.',
      codeCopied:'Der Gerätecode wurde in die Zwischenablage kopiert.', copyCode:'Code kopieren', copyFailed:'Automatisches Kopieren nicht möglich. Kopiere den angezeigten Code manuell.',
      installAgain:'GitHub-App öffnen', installPendingTitle:'Installation wird geprüft', installPendingIntro:'GitHub hat die Anmeldung bestätigt. Schleim OS wartet jetzt darauf, dass die GitHub-App in deinem Konto erkannt wird.'
    },
    en: {
      title:'Schleim account', intro:'Connect your Schleim account (authentication through GitHub) and back up your Schleim OS settings in a private cloud repository.',
      login:'Connect Schleim account', connected:'Schleim account connected as', email:'Verified email', repository:'Private Schleim cloud repository',
      save:'Back up to cloud now', restore:'Restore cloud backup', logout:'Sign out',
      notConfigured:'The Schleim OS GitHub App has not been configured yet. The client ID is missing.',
      setup:'Install GitHub App', installApp:'Install GitHub App on GitHub', setupNote:'Your app must be public for other users to connect. Enable Device Flow and configure the permissions in the setup guide.',
      device:'Open GitHub and enter this one-time code:', openGitHub:'Open GitHub device authorization', cancel:'Cancel', waiting:'Waiting for confirmation on GitHub …',
      created:'Schleim account connected. Your private backup repository is ready.',
      saved:'Cloud backup saved successfully.', restored:'Cloud backup restored. Schleim OS is restarting …',
      confirmRestore:'Your local Schleim OS configuration will be replaced with the cloud backup. Continue?',
      noBackup:'No Schleim OS start-page backup (schleim-os-backup.json) was found for this profile. The encrypted browser backup (schleim-browser/profile-v1.enc) is a separate file and is restored from the native browser menu.',
      emailMissing:'Your GitHub account has no verified primary email address. Verify it directly on GitHub first.',
      repoPublic:'The schleim-os-cloud repository is not private. No backup will be saved there for security reasons.',
      repoPermission:'GitHub denied access. Check the app permissions: Repository creation (write), Contents (read/write), and Email addresses (read).',
      cancelled:'Sign-in cancelled.', expired:'The GitHub code expired. Start sign-in again.',
      authError:'GitHub sign-in failed.', backupError:'Cloud backup failed.',
      accountNotice:'Your Schleim account sign-in is securely confirmed through GitHub. Enter your GitHub password only on GitHub; Schleim OS never asks for or stores it. When approving the device code, verify that GitHub identifies the app as “Schleim OS Account”.',
      privacy:'The backup repository is private. Access tokens are stored locally in the extension data and are never written to the backup repository. You can revoke the app authorization in your GitHub settings at any time.',
      signOutConfirm:'Sign out of the Schleim account? Your private GitHub backup will remain.',
      signingIn:'Preparing GitHub sign-in …', creating:'Looking for or creating your private backup repository …',
      noPermission:'GitHub App permissions are missing, or the app has not been installed on this account.',
      ownerMismatch:'The repository found does not belong to the signed-in GitHub account.',
      retry:'Try again', help:'Open setup guide', lastBackup:'Last cloud backup',
      notYet:'No backup on this device yet', account:'Schleim account (GitHub sign-in)', nativeSyncNote:'Mozilla Sync remains disabled. After signing in, you can encrypt native Firefox data with a separate cloud password, back it up, restore it and reconcile it between devices.',
      nativeSyncTitle:'Native Firefox data',
      nativeSyncIntro:'Bookmarks, up to 5,000 history URLs, cookies, saved passwords and up to 1,000 open tabs are read directly from Firefox. The data is encrypted locally before upload.',
      nativeSyncPassphrase:'Separate cloud password (at least 12 characters)',
      nativeSyncSave:'Back up Firefox data',
      nativeSyncRestore:'Restore backup',
      nativeSyncNow:'Synchronize devices',
      nativeSyncWarning:'Important: Cookies may contain active website sessions. Private windows are excluded; Firefox containers are kept separate where possible. The cloud password is not stored. Without it, the backup cannot be decrypted. Firefox may also request its Primary Password when accessing saved passwords.',
      nativeSyncSaved:'The encrypted Firefox backup was saved.',
      nativeSyncNoBackup:'No native Firefox backup was found in Schleim Cloud yet.',
      nativeSyncSaving:'Reading and encrypting Firefox data locally …',
      nativeSyncLoading:'Loading encrypted Firefox backup …',
      nativeSyncMerging:'Reconciling local Firefox data with Schleim Cloud …',
      nativeSyncRestored:'Firefox data was merged into the local profile.',
      nativeSyncCompleted:'Synchronization finished. The merged data was encrypted and saved to the cloud again.',
      nativeSyncConfirm:'Firefox data, including cookies and saved passwords, will be transferred in encrypted form. Continue?',
      nativeSyncRestoreConfirm:'Cloud data will be merged into the current Firefox profile. Existing local data will not be cleared wholesale. Continue?',
      nativeSyncPassphraseRequired:'Enter your Schleim cloud password (at least 12 characters).',
      nativeSyncUnavailable:'Native Firefox synchronization is unavailable in this build.',
      storeLoginIntro:'Sign in with your Schleim account to unlock the Schleim-Store.', storeUnlocked:'The Schleim-Store is unlocked.', installFirst:'Install the GitHub App first.', installIntro:'The GitHub App page has opened. Install Schleim OS Account in your GitHub account, then continue here.',
      continueAfterInstall:'I installed the app – continue', checkingInstallation:'Checking the GitHub App installation …', waitingForInstallation:'Waiting for GitHub to associate the installation with your account …',
      installationMissing:'The GitHub App has not been detected yet. Install it on your GitHub account and try again.',
      codeCopied:'The device code was copied to the clipboard.', copyCode:'Copy code', copyFailed:'Automatic copying is unavailable. Copy the displayed code manually.',
      installAgain:'Open GitHub App', installPendingTitle:'Checking installation', installPendingIntro:'GitHub confirmed the sign-in. Schleim OS is now waiting for the GitHub App to be detected in your account.'
    },
    nl: {
      title:'Schleim-account', intro:'Verbind je Schleim-account (aanmelding via GitHub) en maak een back-up van je Schleim OS-instellingen in een privécloudrepository.',
      login:'Schleim-account verbinden', connected:'Schleim-account verbonden als', email:'Geverifieerd e-mailadres', repository:'Privé Schleim-cloudrepository',
      save:'Nu opslaan in de cloud', restore:'Cloudback-up herstellen', logout:'Afmelden',
      notConfigured:'De Schleim OS GitHub-app is nog niet ingesteld. De client-ID ontbreekt.',
      setup:'GitHub-app installeren', installApp:'GitHub-app op GitHub installeren', setupNote:'Je app moet openbaar zijn zodat andere gebruikers kunnen verbinden. Schakel Device Flow in en stel de machtigingen uit de handleiding in.',
      device:'Open GitHub en voer deze eenmalige code in:', openGitHub:'GitHub-apparaatmachtiging openen', cancel:'Annuleren', waiting:'Wachten op bevestiging bij GitHub …',
      created:'Schleim-account verbonden. Je privéback-uprepository is klaar.',
      saved:'Cloudback-up succesvol opgeslagen.', restored:'Cloudback-up hersteld. Schleim OS wordt opnieuw gestart …',
      confirmRestore:'Je lokale Schleim OS-configuratie wordt vervangen door de cloudback-up. Doorgaan?',
      noBackup:'Geen Schleim OS-startpaginaback-up (schleim-os-backup.json) gevonden voor dit profiel. De versleutelde browserback-up (schleim-browser/profile-v1.enc) is een apart bestand en wordt via het native browsermenu hersteld.',
      emailMissing:'Je GitHub-account heeft geen geverifieerd primair e-mailadres. Verifieer het eerst rechtstreeks bij GitHub.',
      repoPublic:'De repository schleim-os-cloud is niet privé. Om veiligheidsredenen wordt daar geen back-up opgeslagen.',
      repoPermission:'GitHub heeft de toegang geweigerd. Controleer de app-machtigingen: Repository creation (write), Contents (read/write) en Email addresses (read).',
      cancelled:'Aanmelding geannuleerd.', expired:'De GitHub-code is verlopen. Start de aanmelding opnieuw.',
      authError:'GitHub-aanmelding mislukt.', backupError:'Cloudback-up mislukt.',
      accountNotice:'De aanmelding voor je Schleim-account wordt veilig via GitHub bevestigd. Voer je GitHub-wachtwoord uitsluitend bij GitHub in. Schleim OS vraagt het niet en slaat het niet op. Controleer bij de apparaatbevestiging of GitHub „Schleim OS Account“ toont.',
      privacy:'De back-uprepository is privé. Toegangstokens worden lokaal in de extensiegegevens opgeslagen en nooit in de back-uprepository geplaatst. Je kunt de app-machtiging op elk moment intrekken in je GitHub-instellingen.',
      signOutConfirm:'Afmelden bij het Schleim-account? Je privéback-up op GitHub blijft behouden.',
      signingIn:'GitHub-aanmelding voorbereiden …', creating:'Privéback-uprepository zoeken of maken …',
      noPermission:'GitHub-appmachtigingen ontbreken of de app is niet op dit account geïnstalleerd.',
      ownerMismatch:'De gevonden repository is niet van het aangemelde GitHub-account.',
      retry:'Opnieuw proberen', help:'Installatiehandleiding openen', lastBackup:'Laatste cloudback-up',
      notYet:'Nog geen back-up op dit apparaat', account:'Schleim-account (GitHub-aanmelding)', nativeSyncNote:'Mozilla Sync blijft uitgeschakeld. Na het aanmelden kun je native Firefox-gegevens met een apart cloudwachtwoord versleuteld opslaan, herstellen en tussen apparaten samenvoegen.',
      nativeSyncTitle:'Native Firefox-gegevens',
      nativeSyncIntro:'Bladwijzers, maximaal 5.000 adressen uit de geschiedenis, cookies, opgeslagen wachtwoorden en maximaal 1.000 geopende tabbladen worden rechtstreeks uit Firefox gelezen. De gegevens worden lokaal versleuteld vóór het uploaden.',
      nativeSyncPassphrase:'Eigen cloudwachtwoord (minstens 12 tekens)',
      nativeSyncSave:'Firefox-gegevens opslaan',
      nativeSyncRestore:'Back-up herstellen',
      nativeSyncNow:'Apparaten synchroniseren',
      nativeSyncWarning:'Belangrijk: cookies kunnen actieve websitesessies bevatten. Privévensters worden uitgesloten; Firefox-containers blijven waar mogelijk gescheiden. Het cloudwachtwoord wordt niet opgeslagen. Zonder dit wachtwoord kan de back-up niet worden ontsleuteld. Firefox kan ook om het hoofdwachtwoord vragen bij toegang tot opgeslagen wachtwoorden.',
      nativeSyncSaved:'De versleutelde Firefox-back-up is opgeslagen.',
      nativeSyncNoBackup:'Er is nog geen native Firefox-back-up gevonden in Schleim Cloud.',
      nativeSyncSaving:'Firefox-gegevens lezen en lokaal versleutelen …',
      nativeSyncLoading:'Versleutelde Firefox-back-up laden …',
      nativeSyncMerging:'Lokale Firefox-gegevens met Schleim Cloud samenvoegen …',
      nativeSyncRestored:'Firefox-gegevens zijn samengevoegd met het lokale profiel.',
      nativeSyncCompleted:'Synchronisatie voltooid. De samengevoegde gegevens zijn opnieuw versleuteld en opgeslagen in de cloud.',
      nativeSyncConfirm:'Firefox-gegevens, inclusief cookies en opgeslagen wachtwoorden, worden versleuteld verzonden. Doorgaan?',
      nativeSyncRestoreConfirm:'Cloudgegevens worden samengevoegd met het huidige Firefox-profiel. Bestaande lokale gegevens worden niet volledig verwijderd. Doorgaan?',
      nativeSyncPassphraseRequired:'Voer je Schleim-cloudwachtwoord in (minstens 12 tekens).',
      nativeSyncUnavailable:'Native Firefox-synchronisatie is niet beschikbaar in deze build.',
      storeLoginIntro:'Meld je aan met je Schleim-account om de Schleim-Store te ontgrendelen.', storeUnlocked:'De Schleim-Store is ontgrendeld.', installFirst:'Installeer eerst de GitHub-app.', installIntro:'De GitHub-app-pagina is geopend. Installeer Schleim OS Account in je GitHub-account en ga daarna hier verder.',
      continueAfterInstall:'Ik heb de app geïnstalleerd – verder', checkingInstallation:'De GitHub-app-installatie controleren …', waitingForInstallation:'Wachten totdat GitHub de installatie aan je account koppelt …',
      installationMissing:'De GitHub-app is nog niet herkend. Installeer de app in je GitHub-account en probeer het opnieuw.',
      codeCopied:'De apparaatcode is naar het klembord gekopieerd.', copyCode:'Code kopiëren', copyFailed:'Automatisch kopiëren is niet beschikbaar. Kopieer de getoonde code handmatig.',
      installAgain:'GitHub-app openen', installPendingTitle:'Installatie controleren', installPendingIntro:'GitHub heeft de aanmelding bevestigd. Schleim OS wacht nu totdat de GitHub-app in je account wordt herkend.'
    }
  };

  const language = () => document.body?.dataset.language || 'de';
  const t = key => TEXT[language()]?.[key] || TEXT.de[key] || key;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  let session = null;
  let deviceFlow = null;
  let polling = false;
  let observer = null;
  let accountReady = false;
  let installationStage = false;
  let installationPending = false;
  let verificationWindow = null;

  function notifyAccountState() {
    window.dispatchEvent(new Event('ssos-account-state-changed'));
  }

  async function storageGet() {
    const keys = PROFILE_ID === 'default' ? [STORAGE_KEY, LEGACY_STORAGE_KEY] : [STORAGE_KEY];
    const browserArea = globalThis.browser?.storage?.local;
    let result;
    if (browserArea) {
      result = await browserArea.get(keys);
    } else {
      result = await new Promise((resolve, reject) => {
        const area = globalThis.chrome?.storage?.local;
        if (!area) return reject(new Error('Erweiterungsspeicher ist in diesem Browser nicht verfügbar.'));
        area.get(keys, value => {
          const error = globalThis.chrome?.runtime?.lastError;
          if (error) reject(new Error(error.message));
          else resolve(value || {});
        });
      });
    }
    const value = result?.[STORAGE_KEY] || result?.[LEGACY_STORAGE_KEY] || null;
    if (!result?.[STORAGE_KEY] && value && PROFILE_ID === 'default') {
      await storageSet(value);
      if (browserArea) await browserArea.remove(LEGACY_STORAGE_KEY);
      else await new Promise(resolve => globalThis.chrome.storage.local.remove(LEGACY_STORAGE_KEY, resolve));
    }
    return value;
  }
  function storageSet(value) {
    const browserArea = globalThis.browser?.storage?.local;
    if (browserArea) return browserArea.set({[STORAGE_KEY]:value});
    return new Promise((resolve, reject) => {
      const area = globalThis.chrome?.storage?.local;
      if (!area) return reject(new Error('Erweiterungsspeicher ist in diesem Browser nicht verfügbar.'));
      area.set({[STORAGE_KEY]:value}, () => {
        const error = globalThis.chrome?.runtime?.lastError;
        if (error) reject(new Error(error.message));
        else resolve();
      });
    });
  }
  function storageRemove() {
    const browserArea = globalThis.browser?.storage?.local;
    if (browserArea) return browserArea.remove(STORAGE_KEY);
    return new Promise((resolve, reject) => {
      const area = globalThis.chrome?.storage?.local;
      if (!area) return reject(new Error('Erweiterungsspeicher ist in diesem Browser nicht verfügbar.'));
      area.remove(STORAGE_KEY, () => {
        const error = globalThis.chrome?.runtime?.lastError;
        if (error) reject(new Error(error.message));
        else resolve();
      });
    });
  }
  function confirmAction(message, title='Aktion bestätigen') {
    return new Promise(resolve => {
      const dialog = document.createElement('dialog');
      dialog.className = 'ssos-rating-dialog';
      dialog.innerHTML = '<form method="dialog"><p class="eyebrow">SCHLEIM BROWSER</p><h3 data-confirm-title></h3><p data-confirm-message></p><div class="ssos-rating-dialog-actions"><button class="app-button secondary" type="button" data-confirm-cancel>Abbrechen</button><button class="app-button" type="button" data-confirm-accept>Bestätigen</button></div></form>';
      dialog.querySelector('[data-confirm-title]').textContent = title;
      dialog.querySelector('[data-confirm-message]').textContent = message;
      dialog.addEventListener('close', () => {
        const accepted = dialog.returnValue === 'confirm';
        dialog.remove();
        resolve(accepted);
      }, {once:true});
      dialog.querySelector('[data-confirm-cancel]').addEventListener('click', () => dialog.close('cancel'));
      dialog.querySelector('[data-confirm-accept]').addEventListener('click', () => dialog.close('confirm'));
      document.body.appendChild(dialog);
      if (typeof dialog.showModal === 'function') {
        try { dialog.showModal(); }
        catch { dialog.remove(); resolve(window.confirm(message)); }
      } else {
        dialog.remove();
        resolve(window.confirm(message));
      }
    });
  }

  function setStatus(message, isError=false) {
    document.querySelectorAll('[data-ssos-cloud-status]').forEach(node => {
      node.textContent = message || '';
      node.classList.toggle('is-error', !!isError);
    });
  }
  function renderPanel(panel) {
    if (!panel) return;
    if (IS_GUEST) {
      panel.innerHTML = '<div class="ssos-cloud-card"><div class="ssos-cloud-title"><span>☁️</span><div><h3>'+esc(t('title'))+'</h3><p>Im Gastmodus ist die Cloud-Anmeldung deaktiviert. Wähle zuerst ein gespeichertes Profil.</p></div></div></div>';
      return;
    }
    const loginOnly = panel.dataset.ssosCloudMode === 'login';
    const isNativeFirefox = window.SSOS_PROFILE_BOOTSTRAP?.nativeFirefox === true;
    const nativeBrowserSyncNote = isNativeFirefox
      ? '<p class="ssos-cloud-note">'+esc(t('nativeSyncNote'))+'</p>'
      : '';
    const nativeBrowserSyncControls = isNativeFirefox && !loginOnly
      ? '<section class="ssos-cloud-card ssos-native-firefox-sync">'+
        '<h4>'+esc(t('nativeSyncTitle'))+'</h4>'+
        '<p class="ssos-cloud-note">'+esc(t('nativeSyncIntro'))+'</p>'+
        '<label class="ssos-cloud-note" for="ssos-native-firefox-passphrase">'+esc(t('nativeSyncPassphrase'))+'</label>'+
        '<input id="ssos-native-firefox-passphrase" data-ssos-native-passphrase type="password" minlength="12" maxlength="256" autocomplete="new-password" spellcheck="false" style="box-sizing:border-box;width:100%;padding:11px 12px;border:1px solid #6b4326;border-radius:10px;background:#1b0e05;color:#fff7ec;margin:6px 0 10px">'+
        '<div class="ssos-cloud-actions">'+
        '<button class="app-button" type="button" data-ssos-native-save>'+esc(t('nativeSyncSave'))+'</button>'+
        '<button class="app-button secondary" type="button" data-ssos-native-restore>'+esc(t('nativeSyncRestore'))+'</button>'+
        '<button class="app-button secondary" type="button" data-ssos-native-sync>'+esc(t('nativeSyncNow'))+'</button>'+
        '</div><p class="ssos-cloud-note">'+esc(t('nativeSyncWarning'))+'</p></section>'
      : '';
    if (!GITHUB_APP_CLIENT_ID || GITHUB_APP_CLIENT_ID === 'GITHUB_APP_CLIENT_ID_HERE') {
      panel.innerHTML =
        '<div class="ssos-cloud-card"><div class="ssos-cloud-title"><span>☁️</span><div><h3>'+esc(t('title'))+'</h3><p>'+esc(loginOnly?t('storeLoginIntro'):t('intro'))+'</p></div></div>'+
        '<p class="ssos-cloud-note">'+esc(t('notConfigured'))+'</p>'+
        '<a class="app-button secondary" href="'+esc(GITHUB_APP_INSTALL_URL)+'" target="_blank" rel="noopener noreferrer">'+esc(t('setup'))+' ↗</a>'+
        '<a class="ssos-cloud-help" href="https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/blob/main/extension/docs/SCHLEIM-KONTO.md" target="_blank" rel="noopener noreferrer">'+esc(t('help'))+' ↗</a>'+
        '<p class="ssos-cloud-note">'+esc(t('accountNotice'))+'</p>'+(loginOnly?'':'<p class="ssos-cloud-note">'+esc(t('privacy'))+'</p>')+
        '<p class="ssos-cloud-status" data-ssos-cloud-status role="status" aria-live="polite"></p></div>';
      return;
    }
    if (deviceFlow) {
      panel.innerHTML =
        '<div class="ssos-cloud-card"><div class="ssos-cloud-title"><span>🐙</span><div><h3>'+esc(t('title'))+'</h3><p>'+esc(t('device'))+'</p></div></div>'+
        '<div class="ssos-cloud-device-code">'+esc(deviceFlow.userCode)+'</div>'+
        '<button class="app-button secondary" type="button" data-ssos-cloud-copy>📋 '+esc(t('copyCode'))+'</button>'+
        '<a class="app-button" href="'+esc(deviceFlow.verificationUri)+'" target="_blank" rel="noopener noreferrer">'+esc(t('openGitHub'))+' ↗</a>'+
        '<a class="ssos-cloud-help" href="'+esc(GITHUB_APP_INSTALL_URL)+'" target="_blank" rel="noopener noreferrer">'+esc(t('installAgain'))+' ↗</a>'+
        '<p class="ssos-cloud-status" data-ssos-cloud-status role="status" aria-live="polite">'+esc(t('waiting'))+'</p>'+
        '<button class="app-button secondary" type="button" data-ssos-cloud-cancel>'+esc(t('cancel'))+'</button></div>';
      return;
    }
    if (installationStage) {
      panel.innerHTML =
        '<div class="ssos-cloud-card"><div class="ssos-cloud-title"><span>🐙</span><div><h3>'+esc(t('title'))+'</h3><p>'+esc(t('installFirst'))+'</p></div></div>'+
        '<p class="ssos-cloud-note">'+esc(t('installIntro'))+'</p>'+
        '<a class="app-button secondary" href="'+esc(GITHUB_APP_INSTALL_URL)+'" target="_blank" rel="noopener noreferrer">'+esc(t('installApp'))+' ↗</a>'+
        '<button class="app-button" type="button" data-ssos-cloud-install-continue>'+esc(t('continueAfterInstall'))+'</button>'+
        '<p class="ssos-cloud-status" data-ssos-cloud-status role="status" aria-live="polite"></p></div>';
      return;
    }
    if (installationPending) {
      panel.innerHTML =
        '<div class="ssos-cloud-card"><div class="ssos-cloud-title"><span>⏳</span><div><h3>'+esc(t('installPendingTitle'))+'</h3><p>'+esc(t('installPendingIntro'))+'</p></div></div>'+
        '<a class="app-button secondary" href="'+esc(GITHUB_APP_INSTALL_URL)+'" target="_blank" rel="noopener noreferrer">'+esc(t('installAgain'))+' ↗</a>'+
        '<p class="ssos-cloud-status" data-ssos-cloud-status role="status" aria-live="polite">'+esc(t('checkingInstallation'))+'</p>'+
        '<button class="app-button secondary" type="button" data-ssos-cloud-cancel>'+esc(t('cancel'))+'</button></div>';
      return;
    }
    if (!session?.user) {
      const intro=loginOnly?t('storeLoginIntro'):t('intro');
      panel.innerHTML =
        '<div class="ssos-cloud-card"><div class="ssos-cloud-title"><span>☁️</span><div><h3>'+esc(t('title'))+'</h3><p>'+esc(intro)+'</p></div></div>'+
        '<button class="app-button" type="button" data-ssos-cloud-login>🐙 '+esc(t('login'))+'</button>'+
        '<a class="ssos-cloud-help" href="'+esc(GITHUB_APP_INSTALL_URL)+'" target="_blank" rel="noopener noreferrer">'+esc(t('installApp'))+' ↗</a>'+
        '<p class="ssos-cloud-note">'+esc(t('accountNotice'))+'</p>'+
        nativeBrowserSyncNote+
        (loginOnly?'':'<p class="ssos-cloud-note">'+esc(t('privacy'))+'</p>')+
        '<p class="ssos-cloud-status" data-ssos-cloud-status role="status" aria-live="polite"></p></div>';
      return;
    }
    if(loginOnly){
      panel.innerHTML='<div class="ssos-cloud-card"><div class="ssos-cloud-title"><span>🐌</span><div><h3>'+esc(t('title'))+'</h3><p>'+esc(t('connected'))+' <b>@'+esc(session.user.login)+'</b></p></div><span class="ssos-cloud-connected">●</span></div><p class="ssos-cloud-note">'+esc(t('storeUnlocked'))+'</p></div>';
      return;
    }
    const repoUrl = session.repo?.html_url || ('https://github.com/'+session.user.login+'/'+REPO_NAME);
    panel.innerHTML =
      '<div class="ssos-cloud-card"><div class="ssos-cloud-title"><span>🐌</span><div><h3>'+esc(t('title'))+'</h3><p>'+esc(t('connected'))+' <b>@'+esc(session.user.login)+'</b></p></div><span class="ssos-cloud-connected">●</span></div>'+
      '<div class="ssos-cloud-meta"><span>'+esc(t('email'))+'</span><b>'+esc(session.user.email||'—')+'</b><span>'+esc(t('repository'))+'</span><a href="'+esc(repoUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(session.repo?.full_name||session.user.login+'/'+REPO_NAME)+' ↗</a></div>'+
      '<div class="ssos-cloud-actions"><button class="app-button" type="button" data-ssos-cloud-save>☁️ '+esc(t('save'))+'</button><button class="app-button secondary" type="button" data-ssos-cloud-restore>↩ '+esc(t('restore'))+'</button></div>'+
      '<p class="ssos-cloud-note">'+esc(session.lastBackupAt ? t('lastBackup')+': '+new Date(session.lastBackupAt).toLocaleString() : t('notYet'))+'</p>'+
      '<button class="ssos-cloud-logout" type="button" data-ssos-cloud-logout>'+esc(t('logout'))+'</button>'+
      '<p class="ssos-cloud-note">'+esc(t('privacy'))+'</p>'+nativeBrowserSyncNote+nativeBrowserSyncControls+'<p class="ssos-cloud-status" data-ssos-cloud-status role="status" aria-live="polite"></p></div>';
  }
  function mountPanels() {
    document.querySelectorAll('[data-ssos-cloud-account]').forEach(renderPanel);
  }
  function formBody(values) {
    return new URLSearchParams(values).toString();
  }
  async function oauthPost(url, values) {
    const response = await fetch(url, {
      method:'POST',
      headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded'},
      body:formBody(values),
      cache:'no-store',
      credentials:'omit'
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error_description || data.message || ('GitHub HTTP '+response.status));
    return data;
  }
  async function requestDeviceCode() {
    const data = await oauthPost(DEVICE_CODE_URL, {
      client_id:GITHUB_APP_CLIENT_ID,
      scope:'offline_access'
    });
    if (!data.device_code || !data.user_code || !data.verification_uri) {
      throw new Error(data.error_description || data.error || t('authError'));
    }
    return {
      deviceCode:data.device_code,
      userCode:data.user_code,
      verificationUri:data.verification_uri,
      interval:Math.max(5,Number(data.interval)||5),
      expiresAt:Date.now()+(Math.max(60,Number(data.expires_in)||900)*1000)
    };
  }
  async function startLogin() {
    if (IS_GUEST) throw new Error('Im Gastmodus ist die Cloud-Anmeldung deaktiviert.');
    if (!GITHUB_APP_CLIENT_ID || GITHUB_APP_CLIENT_ID === 'GITHUB_APP_CLIENT_ID_HERE') {
      setStatus(t('notConfigured'),true); return;
    }
    installationStage=true;
    try { window.open(GITHUB_APP_INSTALL_URL,'_blank','noopener,noreferrer'); } catch {}
    mountPanels();
    setStatus(t('installFirst'));
  }
  async function startDeviceFlow() {
    installationStage=false;
    try {
      // Open a blank tab directly from the button click so later navigation is not blocked as a popup.
      try { verificationWindow=window.open('about:blank','_blank'); } catch { verificationWindow=null; }
      setStatus(t('signingIn'));
      const flow=await requestDeviceCode();
      deviceFlow=flow;
      mountPanels();
      setTimeout(async()=>{
        if(deviceFlow!==flow)return;
        try {
          if(!navigator.clipboard?.writeText)throw new Error('Clipboard API unavailable');
          await navigator.clipboard.writeText(flow.userCode);
          if(deviceFlow===flow)setStatus(t('codeCopied'));
        } catch { if(deviceFlow===flow)setStatus(t('copyFailed'),true); }
      },1800);
      setTimeout(()=>{
        if(deviceFlow!==flow)return;
        try {
          if(verificationWindow&&!verificationWindow.closed){verificationWindow.location.href=flow.verificationUri;verificationWindow=null;}
          else window.open(flow.verificationUri,'_blank','noopener,noreferrer');
        } catch {}
      },3900);
      pollForAuthorization(flow);
    } catch (error) {
      deviceFlow=null;installationStage=false;try{verificationWindow?.close();}catch{} verificationWindow=null;mountPanels();setStatus(error.message||t('authError'),true);
    }
  }
  async function appInstallationDetected() {
    const data=await githubApi('/user/installations?per_page=100');
    return (Array.isArray(data?.installations)?data.installations:[]).some(item=>item?.app_slug===GITHUB_APP_SLUG);
  }
  async function waitForAppInstallation() {
    installationPending=true;mountPanels();setStatus(t('checkingInstallation'));
    for(let attempt=0;attempt<60&&installationPending;attempt++){
      if(await appInstallationDetected()){installationPending=false;mountPanels();return true;}
      setStatus(t('waitingForInstallation'));
      await pause(5000);
    }
    if(!installationPending)throw new Error(t('cancelled'));
    installationPending=false;
    throw new Error(t('installationMissing'));
  }
  async function copyDeviceCode() {
    if(!deviceFlow?.userCode)return;
    await navigator.clipboard.writeText(deviceFlow.userCode);
    setStatus(t('codeCopied'));
  }
  async function pollForAuthorization(flow) {
    if (polling) return;
    polling=true;
    let interval=flow.interval;
    try {
      while (deviceFlow===flow && Date.now()<flow.expiresAt) {
        await pause(interval*1000);
        if (deviceFlow!==flow) return;
        const data=await oauthPost(TOKEN_URL,{
          client_id:GITHUB_APP_CLIENT_ID,
          device_code:flow.deviceCode,
          grant_type:'urn:ietf:params:oauth:grant-type:device_code'
        });
        if (data.error==='authorization_pending') continue;
        if (data.error==='slow_down') { interval+=5; continue; }
        if (data.error==='access_denied') throw new Error(t('cancelled'));
        if (data.error==='expired_token') throw new Error(t('expired'));
        if (data.error) throw new Error(data.error_description||data.error);
        if (!data.access_token) throw new Error(t('authError'));
        deviceFlow=null;
        await completeLogin(data);
        return;
      }
      if (deviceFlow===flow) {
        deviceFlow=null;mountPanels();setStatus(t('expired'),true);
      }
    } catch (error) {
      deviceFlow=null;installationPending=false;installationStage=false;session=null;storageRemove().catch(()=>{});mountPanels();setStatus(error.status===403?t('repoPermission'):(error.message||t('authError')),true);notifyAccountState();
    } finally {
      polling=false;
    }
  }
  async function githubApi(path, options={}) {
    await ensureFreshToken();
    const responseType=options.responseType||'json';
    const requestOptions={...options};
    delete requestOptions.responseType;
    const response=await fetch(API+path,{
      ...requestOptions,
      headers:{
        Accept:'application/vnd.github+json',
        Authorization:'Bearer '+session.accessToken,
        'X-GitHub-Api-Version':API_VERSION,
        ...(options.body?{'Content-Type':'application/json'}:{}),
        ...(options.headers||{})
      },
      cache:'no-store',
      credentials:'omit'
    });
    if(responseType==='blob'&&response.ok)return response.blob();
    const raw=await response.text();
    let data=null;try{data=raw?JSON.parse(raw):null;}catch{data=raw;}
    if(!response.ok){
      const error=new Error((typeof data==='string'?data:data?.message)||('GitHub API HTTP '+response.status));
      error.status=response.status;error.data=data;
      throw error;
    }
    return responseType==='text'?raw:data;
  }
  async function ensureFreshToken() {
    if (!session?.accessToken) throw new Error(t('authError'));
    if (!session.expiresAt || session.expiresAt>Date.now()+60000) return;
    if (!session.refreshToken || (session.refreshExpiresAt && session.refreshExpiresAt<Date.now()+60000)) {
      await storageRemove();session=null;mountPanels();notifyAccountState();throw new Error(t('authError')+' Please connect again.');
    }
    const data=await oauthPost(TOKEN_URL,{
      client_id:GITHUB_APP_CLIENT_ID,
      grant_type:'refresh_token',
      refresh_token:session.refreshToken
    });
    if (!data.access_token) throw new Error(data.error_description||data.error||t('authError'));
    session={
      ...session,
      accessToken:data.access_token,
      refreshToken:data.refresh_token||session.refreshToken,
      expiresAt:Date.now()+(Number(data.expires_in)||28800)*1000,
      refreshExpiresAt:Date.now()+(Number(data.refresh_token_expires_in)||15897600)*1000
    };
    await storageSet(session);
  }
  async function completeLogin(tokens) {
    session={
      accessToken:tokens.access_token,
      refreshToken:tokens.refresh_token||'',
      expiresAt:Date.now()+(Number(tokens.expires_in)||28800)*1000,
      refreshExpiresAt:Date.now()+(Number(tokens.refresh_token_expires_in)||0)*1000,
      user:null,
      repo:null,
      lastBackupAt:null
    };
    setStatus(t('creating'));
    const user=await githubApi('/user');
    const emails=await githubApi('/user/emails?per_page=100');
    const primary=(Array.isArray(emails)?emails:[]).find(item=>item.primary===true&&item.verified===true);
    if (!primary?.email) {
      session=null;mountPanels();throw new Error(t('emailMissing'));
    }
    session.user={id:user.id,login:user.login,name:user.name||user.login,email:primary.email};
    await waitForAppInstallation();
    await ensureCloudRepository();
    await storageSet(session);
    mountPanels();setStatus(t('created'));notifyAccountState();
  }
  async function ensureCloudRepository() {
    if (!session?.user?.login) throw new Error(t('authError'));
    let repository;
    try {
      repository=await githubApi('/repos/'+encodeURIComponent(session.user.login)+'/'+REPO_NAME);
    } catch (error) {
      if (error.status!==404) throw error;
      repository=await githubApi('/user/repos',{
        method:'POST',
        body:JSON.stringify({
          name:REPO_NAME,
          description:'Privater Schleim-OS-Cloudspeicher für persönliche Geräteeinstellungen und Backups.',
          private:true,
          auto_init:true,
          has_issues:false,
          has_projects:false,
          has_wiki:false
        })
      });
    }
    if (Number(repository.owner?.id)!==Number(session.user.id)) throw new Error(t('ownerMismatch'));
    if (repository.private!==true) throw new Error(t('repoPublic'));
    session.repo={
      id:repository.id,
      full_name:repository.full_name,
      html_url:repository.html_url,
      default_branch:repository.default_branch||'main',
      private:true,
      size:Number(repository.size)||0
    };
  }
  const MEDIA_ROOT='Foto- und Video-Cloud';
  const LEGACY_PHOTOS_REPO_NAME='schleim-os-cloud-photos-and-videos';
  function normalizePrivateMediaRepository(repository) {
    if(Number(repository.owner?.id)!==Number(session?.user?.id))throw new Error(t('ownerMismatch'));
    if(repository.private!==true)throw new Error('The media repository must be private. Public repositories are not accepted.');
    return {
      id:repository.id,
      full_name:repository.full_name,
      html_url:repository.html_url,
      default_branch:repository.default_branch||'main',
      size:Number(repository.size)||0,
      private:true
    };
  }
  async function getPhotosRepository() {
    if(!session?.user?.login)throw new Error(t('authError'));
    const expected=session.user.login+'/'+REPO_NAME;
    if(session.repo?.full_name===expected&&session.repo.private===true)return {...session.repo};
    const repository=await githubApi('/repos/'+encodeURIComponent(session.user.login)+'/'+REPO_NAME);
    session.repo=normalizePrivateMediaRepository(repository);
    await storageSet(session);
    return {...session.repo};
  }
  async function ensurePhotosRepository() {
    return getPhotosRepository();
  }
  async function getLegacyPhotosRepository() {
    if(!session?.user?.login)throw new Error(t('authError'));
    const expected=session.user.login+'/'+LEGACY_PHOTOS_REPO_NAME;
    if(session.legacyPhotosRepo?.full_name===expected&&session.legacyPhotosRepo.private===true)return {...session.legacyPhotosRepo};
    let repository;
    try{
      repository=await githubApi('/repos/'+encodeURIComponent(session.user.login)+'/'+LEGACY_PHOTOS_REPO_NAME);
    }catch(error){
      if(error.status===404)return null;
      throw error;
    }
    session.legacyPhotosRepo=normalizePrivateMediaRepository(repository);
    await storageSet(session);
    return {...session.legacyPhotosRepo};
  }
  async function requestPhotosRepository(path, options={}) {
    if(typeof path!=='string'||!path.startsWith('/contents/')){
      throw new Error('Unsupported unified media repository API path.');
    }
    const repository=await getPhotosRepository();
    if(!repository?.private)throw new Error('The unified Schleim cloud repository is not private.');
    const relativePath=path.slice('/contents/'.length);
    const scopedPath='/contents/'+encodeURIComponent(MEDIA_ROOT)+'/'+relativePath;
    return githubApi('/repos/'+encodeURIComponent(session.user.login)+'/'+REPO_NAME+scopedPath,options);
  }
  async function requestLegacyPhotosRepository(path, options={}) {
    if(typeof path!=='string'||(!path.startsWith('/contents/')&&!path.startsWith('/git/trees/'))){
      throw new Error('Unsupported legacy media repository API path.');
    }
    const repository=await getLegacyPhotosRepository();
    if(!repository) {
      const error=new Error('The legacy photo and video repository was not found.');
      error.status=404;
      throw error;
    }
    return githubApi('/repos/'+encodeURIComponent(session.user.login)+'/'+LEGACY_PHOTOS_REPO_NAME+path,options);
  }
  function encodeBase64Utf8(value) {
    const bytes=new TextEncoder().encode(value);
    let binary='';
    for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
    return btoa(binary);
  }
  function decodeBase64Utf8(value) {
    const binary=atob(String(value||'').replace(/\s/g,''));
    const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }
  function collectPreferences() {
    const preferences={};
    for(let index=0;index<localStorage.length;index++){
      const key=localStorage.key(index);
      if(!key||!/^ssos-[a-zA-Z0-9_-]{1,64}$/.test(key))continue;
      if(key===STORAGE_KEY||key.startsWith('ssosGithubCloud')||key.startsWith('ssos-profile-'))continue;
      try{preferences[key]=JSON.parse(localStorage.getItem(key));}
      catch{preferences[key]=localStorage.getItem(key);}
    }
    const design=window.SSOSPersonalization?.getCloudBackupDesign?.();
    if(design){
      preferences['ssos-personalization-v1']=design.personalization;
      preferences['ssos-store-v1']=design.store;
      preferences['ssos-wallpaper']=design.wallpaper.system;
    }
    return preferences;
  }
  async function saveCloudBackup() {
    if (IS_GUEST) throw new Error('Im Gastmodus können keine Cloud-Sicherungen gespeichert werden.');
    if(!session?.user||!session?.repo)throw new Error(t('authError'));
    setStatus(t('creating'));
    const design=window.SSOSPersonalization?.getCloudBackupDesign?.();
    if(!design)throw new Error('The complete Schleim OS design snapshot is not available. Reload Schleim OS and try again.');
    const backup={
      format:'schleim-os-cloud-backup',
      schemaVersion:2,
      exportedAt:new Date().toISOString(),
      owner:{id:session.user.id,login:session.user.login},
      design:design?{homeAppOrder:design.homeAppOrder,installedStoreApps:design.installedStoreApps,wallpaper:design.wallpaper}:null,
      preferences:collectPreferences()
    };
    if(!Object.keys(backup.preferences).length)throw new Error('No Schleim OS settings were found to back up.');
    const path='/repos/'+session.repo.full_name+'/contents/'+BACKUP_PATH;
    let sha;
    try{
      const current=await githubApi(path+'?ref='+encodeURIComponent(session.repo.default_branch));
      sha=current.sha;
    }catch(error){if(error.status!==404)throw error;}
    const body={
      message:'Schleim OS cloud backup',
      content:encodeBase64Utf8(JSON.stringify(backup,null,2)+'\n'),
      ...(sha?{sha}:{})
    };
    await githubApi(path,{method:'PUT',body:JSON.stringify(body)});
    session.lastBackupAt=backup.exportedAt;
    await storageSet(session);
    mountPanels();setStatus(t('saved'));
  }
  async function restoreCloudBackup() {
    if (IS_GUEST) throw new Error('Im Gastmodus können keine Cloud-Sicherungen wiederhergestellt werden.');
    if(!session?.user||!session?.repo)throw new Error(t('authError'));
    if(!await confirmAction(t('confirmRestore'),'Cloud-Sicherung wiederherstellen?'))return;
    let file=null;
    for(const candidate of BACKUP_PATH_CANDIDATES){
      const path='/repos/'+session.repo.full_name+'/contents/'+candidate+'?ref='+encodeURIComponent(session.repo.default_branch);
      try{
        file=await githubApi(path);
        break;
      }catch(error){
        if(error.status===404)continue;
        throw error;
      }
    }
    if(!file){setStatus(t('noBackup'),true);return;}
    const backup=JSON.parse(decodeBase64Utf8(file.content));
    if(backup?.format!=='schleim-os-cloud-backup'||![1,2].includes(backup.schemaVersion)||
       Number(backup.owner?.id)!==Number(session.user.id)||
       !backup.preferences||typeof backup.preferences!=='object'||Array.isArray(backup.preferences)||
       (backup.schemaVersion===2&&(!backup.design||!Array.isArray(backup.design.homeAppOrder)||!Array.isArray(backup.design.installedStoreApps)||!backup.design.wallpaper))){
      throw new Error('The cloud backup is invalid or belongs to another GitHub account.');
    }
    const restoredPreferences={...backup.preferences};
    if(backup.schemaVersion===2){
      const personal={...(restoredPreferences['ssos-personalization-v1']||{})};
      personal.homeOrder=[...backup.design.homeAppOrder];
      personal.wallpaperUrl=String(backup.design.wallpaper.customUrl||'');
      if(!backup.design.wallpaper.customImageIncluded)personal.wallpaperData='';
      restoredPreferences['ssos-personalization-v1']=personal;
      const store={...(restoredPreferences['ssos-store-v1']||{})};
      store.installed=[...backup.design.installedStoreApps];
      restoredPreferences['ssos-store-v1']=store;
      restoredPreferences['ssos-wallpaper']=backup.design.wallpaper.system??'midnight';
    }
    const entries=Object.entries(restoredPreferences).filter(([key])=>
      /^ssos-[a-zA-Z0-9_-]{1,64}$/.test(key)&&key!==STORAGE_KEY&&!key.startsWith('ssosGithubCloud')&&!key.startsWith('ssos-profile-')
    );
    if(!entries.length)throw new Error('The cloud backup does not contain Schleim OS settings.');
    for(let index=localStorage.length-1;index>=0;index--){
      const key=localStorage.key(index);
      if(key?.startsWith('ssos-')&&key!==STORAGE_KEY&&!key.startsWith('ssosGithubCloud')&&!key.startsWith('ssos-profile-'))localStorage.removeItem(key);
    }
    for(const [key,value] of entries)localStorage.setItem(key,JSON.stringify(value));
    setStatus(t('restored'));
    setTimeout(()=>window.location.reload(),900);
  }

  function nativeBytesToBase64(bytes) {
    let binary = '';
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
    }
    return btoa(binary);
  }
  function nativeBase64ToBytes(value) {
    const binary = atob(String(value || '').replace(/\s/g, ''));
    return Uint8Array.from(binary, character => character.charCodeAt(0));
  }
  function nativeSafeUrl(value) {
    try {
      const url = new URL(String(value || ''));
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch { return false; }
  }
  async function nativeCompress(bytes) {
    if (typeof CompressionStream !== 'function') return { bytes, encoding: 'identity' };
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
    return { bytes: new Uint8Array(await new Response(stream).arrayBuffer()), encoding: 'gzip' };
  }
  async function nativeDecompress(bytes, encoding) {
    if (encoding === 'identity') return bytes;
    if (encoding !== 'gzip' || typeof DecompressionStream !== 'function') {
      throw new Error('Das Kompressionsformat der Firefox-Sicherung wird nicht unterstützt.');
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async function encryptNativeFirefoxPayload(payload, passphrase) {
    if (typeof passphrase !== 'string' || passphrase.length < 12) throw new Error(t('nativeSyncPassphraseRequired'));
    const raw = new TextEncoder().encode(JSON.stringify(payload));
    if (raw.length > 120 * 1024 * 1024) {
      throw new Error('Das unkomprimierte Firefox-Profil überschreitet das Limit von 120 MiB.');
    }
    const compressed = await nativeCompress(raw);
    if (!compressed.bytes.length || compressed.bytes.length > NATIVE_BACKUP_MAX_BYTES) {
      throw new Error('Die native Firefox-Sicherung überschreitet das Cloud-Limit von 35 MiB.');
    }
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: NATIVE_KDF_ITERATIONS, hash: 'SHA-256' },
      material,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );
    const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, tagLength: 128 }, key, compressed.bytes));
    return {
      format: NATIVE_ENVELOPE_FORMAT,
      schemaVersion: 1,
      payloadType: NATIVE_FIREFOX_BACKUP_FORMAT,
      contentEncoding: compressed.encoding,
      cipher: 'AES-256-GCM',
      kdf: 'PBKDF2WithHmacSHA256',
      iterations: NATIVE_KDF_ITERATIONS,
      salt: nativeBytesToBase64(salt),
      iv: nativeBytesToBase64(iv),
      ciphertext: nativeBytesToBase64(ciphertext),
      exportedAt: payload.exportedAt
    };
  }
  async function decryptNativeFirefoxPayload(envelope, passphrase) {
    if (!envelope || envelope.format !== NATIVE_ENVELOPE_FORMAT ||
        envelope.schemaVersion !== 1 || envelope.payloadType !== NATIVE_FIREFOX_BACKUP_FORMAT ||
        envelope.cipher !== 'AES-256-GCM' || envelope.kdf !== 'PBKDF2WithHmacSHA256' ||
        !Number.isInteger(Number(envelope.iterations)) ||
        Number(envelope.iterations) < 100000 || Number(envelope.iterations) > 800000) {
      throw new Error('Die native Firefox-Sicherung besitzt ein unbekanntes oder ungültiges Format.');
    }
    if (typeof passphrase !== 'string' || passphrase.length < 12) throw new Error(t('nativeSyncPassphraseRequired'));
    const salt = nativeBase64ToBytes(envelope.salt);
    const iv = nativeBase64ToBytes(envelope.iv);
    const ciphertext = nativeBase64ToBytes(envelope.ciphertext);
    if (salt.length !== 16 || iv.length !== 12 || ciphertext.length < 16 || ciphertext.length > NATIVE_BACKUP_MAX_BYTES + 16) {
      throw new Error('Die verschlüsselte Firefox-Sicherung ist beschädigt oder zu groß.');
    }
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: Number(envelope.iterations), hash: 'SHA-256' },
      material,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );
    let compressed;
    try {
      compressed = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv, tagLength: 128 }, key, ciphertext));
    } catch {
      throw new Error('Das Cloud-Passwort ist falsch oder die Firefox-Sicherung wurde beschädigt.');
    }
    const decompressed = await nativeDecompress(compressed, envelope.contentEncoding);
    if (decompressed.length > 120 * 1024 * 1024) throw new Error('Die entpackte Firefox-Sicherung ist zu groß.');
    let payload;
    try { payload = JSON.parse(new TextDecoder().decode(decompressed)); }
    catch { throw new Error('Die entschlüsselte Firefox-Sicherung enthält kein gültiges Datenformat.'); }
    return payload;
  }
  async function collectNativeFirefoxData() {
    if (!window.SSOS_PROFILE_BOOTSTRAP?.nativeFirefox || !globalThis.browser?.schleimNative) {
      throw new Error(t('nativeSyncUnavailable'));
    }
    const [bookmarkTree, historyItems, tabs, passwords, cookieStores] = await Promise.all([
      browser.bookmarks.getTree(),
      browser.history.search({ text: '', startTime: 0, maxResults: NATIVE_HISTORY_LIMIT }),
      browser.tabs.query({}),
      browser.schleimNative.getPasswords(),
      browser.cookies.getAllCookieStores()
    ]);
    if (!Array.isArray(bookmarkTree) || !Array.isArray(historyItems) ||
        !Array.isArray(tabs) || !Array.isArray(passwords) || !Array.isArray(cookieStores)) {
      throw new Error('Firefox hat unvollständige Profildaten zurückgegeben.');
    }
    const identities = await browser.contextualIdentities.query({}).catch(() => []);
    const cookieRecords = [];
    // Only regular Firefox cookie stores are returned unless incognito access
    // has been granted. We intentionally never request or include private stores.
    for (const store of cookieStores.filter(item => item && item.incognito !== true && !/private/i.test(String(item.id)))) {
      const identity = identities.find(item => item.cookieStoreId === store.id);
      const storeCookies = await browser.cookies.getAll({ storeId: store.id });
      for (const cookie of storeCookies) {
        if (!cookie || !cookie.domain || !cookie.name) continue;
        cookieRecords.push({
          domain: String(cookie.domain),
          hostOnly: cookie.hostOnly !== false,
          name: String(cookie.name),
          value: String(cookie.value || ''),
          path: String(cookie.path || '/'),
          secure: !!cookie.secure,
          httpOnly: !!cookie.httpOnly,
          session: !!cookie.session,
          expirationDate: Number(cookie.expirationDate) || 0,
          sameSite: String(cookie.sameSite || 'unspecified'),
          firstPartyDomain: String(cookie.firstPartyDomain || ''),
          partitionKey: cookie.partitionKey || null,
          container: identity ? { name: String(identity.name), color: String(identity.color), icon: String(identity.icon) } : null,
          lastAccessed: Number(cookie.lastAccessed) || 0,
          sourceStoreId: String(store.id)
        });
      }
    }

    const history = [];
    for (let offset = 0; offset < historyItems.length; offset += 20) {
      const batch = await Promise.all(historyItems.slice(offset, offset + 20).map(async item => {
        if (!nativeSafeUrl(item.url)) return null;
        const visits = await browser.history.getVisits({ url: item.url }).catch(() => []);
        return {
          url: item.url,
          title: String(item.title || '').slice(0, 2048),
          lastVisitTime: Number(item.lastVisitTime) || 0,
          visits: visits.slice(-100).map(visit => ({
            visitTime: Number(visit.visitTime) || 0,
            transition: String(visit.transition || 'link')
          })).filter(visit => visit.visitTime > 0)
        };
      }));
      history.push(...batch.filter(Boolean));
    }

    const safeCookies = cookieRecords;

    const openTabs = tabs
      .filter(tab => !tab.incognito && nativeSafeUrl(tab.url))
      .slice(0, 1000)
      .map(tab => ({
        url: String(tab.url),
        title: String(tab.title || '').slice(0, 2048),
        active: !!tab.active,
        windowId: Number(tab.windowId) || 0,
        container: identities.find(identity => identity.cookieStoreId === tab.cookieStoreId)
          ? (() => {
              const identity = identities.find(item => item.cookieStoreId === tab.cookieStoreId);
              return { name: String(identity.name), color: String(identity.color), icon: String(identity.icon) };
            })()
          : null
      }));

    return {
      format: NATIVE_FIREFOX_BACKUP_FORMAT,
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      owner: { id: Number(session.user.id), login: String(session.user.login) },
      browser: { name: 'Schleim Browser', engine: 'Gecko', version: '161.0.1' },
      data: { bookmarks: bookmarkTree, history, cookies: safeCookies, passwords, tabs: openTabs }
    };
  }
  function validateNativeFirefoxPayload(payload) {
    if (!payload || payload.format !== NATIVE_FIREFOX_BACKUP_FORMAT || payload.schemaVersion !== 1 ||
        Number(payload.owner?.id) !== Number(session?.user?.id) ||
        !Array.isArray(payload.data?.bookmarks) ||
        !Array.isArray(payload.data?.history) ||
        !Array.isArray(payload.data?.cookies) ||
        !Array.isArray(payload.data?.passwords) ||
        !Array.isArray(payload.data?.tabs)) {
      throw new Error('Die Firefox-Sicherung ist ungültig oder gehört zu einem anderen Schleim-Konto.');
    }
    if (payload.data.history.length > NATIVE_HISTORY_LIMIT ||
        payload.data.cookies.length > 100000 ||
        payload.data.passwords.length > NATIVE_PASSWORD_LIMIT ||
        payload.data.tabs.length > 1000) {
      throw new Error('Die Firefox-Sicherung enthält mehr Datensätze als unterstützt.');
    }
    return payload;
  }
  async function mergeNativeBookmarks(remoteTree) {
    const localTree = await browser.bookmarks.getTree();
    const localRoot = localTree?.[0];
    const remoteRoot = remoteTree?.[0];
    if (!localRoot?.id || !remoteRoot || !Array.isArray(remoteRoot.children)) return { added: 0, unchanged: 0 };
    let added = 0;
    let unchanged = 0;
    async function mergeNodes(nodes, parentId, depth) {
      if (depth > 20 || !Array.isArray(nodes)) return;
      for (const node of nodes.slice(0, 20000)) {
        const title = String(node?.title || '').slice(0, 2048);
        if (node?.url && nativeSafeUrl(node.url)) {
          const existing = await browser.bookmarks.search({ url: node.url });
          if (existing.some(item => item.parentId === parentId)) { unchanged++; continue; }
          await browser.bookmarks.create({ parentId, title, url: node.url });
          added++;
          continue;
        }
        if (!Array.isArray(node?.children)) continue;
        const siblings = await browser.bookmarks.getChildren(parentId);
        let folder = siblings.find(item => !item.url && item.title === title);
        if (!folder) {
          folder = await browser.bookmarks.create({ parentId, title: title || 'Schleim Cloud' });
          added++;
        } else {
          unchanged++;
        }
        await mergeNodes(node.children, folder.id, depth + 1);
      }
    }
    await mergeNodes(remoteRoot.children, localRoot.id, 0);
    return { added, unchanged };
  }
  async function mergeNativeHistory(entries) {
    let added = 0;
    let unchanged = 0;
    const allowed = new Set(['link', 'typed', 'auto_bookmark', 'auto_subframe', 'manual_subframe', 'generated', 'auto_toplevel', 'form_submit', 'reload']);
    for (const item of entries.slice(0, NATIVE_HISTORY_LIMIT)) {
      if (!nativeSafeUrl(item?.url)) continue;
      const incomingVisits = Array.isArray(item.visits) ? item.visits : [];
      const currentVisits = await browser.history.getVisits({ url: item.url }).catch(() => []);
      const currentTimes = new Set(currentVisits.map(visit => Math.round(Number(visit.visitTime) / 1000)));
      const candidates = incomingVisits.length ? incomingVisits : [{ visitTime: Number(item.lastVisitTime) || 0, transition: 'link' }];
      for (const visit of candidates.slice(-100)) {
        const visitTime = Number(visit.visitTime) || 0;
        const key = Math.round(visitTime / 1000);
        if (!visitTime || currentTimes.has(key)) { unchanged++; continue; }
        const transition = allowed.has(visit.transition) ? visit.transition : 'link';
        await browser.history.addUrl({ url: item.url, title: String(item.title || ''), visitTime, transition });
        currentTimes.add(key);
        added++;
      }
    }
    return { added, unchanged };
  }
  async function resolveNativeCookieStore(container) {
    if (!container?.name) return undefined;
    if (!browser.contextualIdentities) return undefined;
    try {
      const existing = await browser.contextualIdentities.query({ name: String(container.name) });
      const matching = existing.find(identity =>
        identity.name === container.name &&
        (!container.color || identity.color === container.color) &&
        (!container.icon || identity.icon === container.icon)
      ) || existing[0];
      if (matching) return matching.cookieStoreId;
      const supportedColors = await browser.contextualIdentities.getSupportedColors();
      const supportedIcons = await browser.contextualIdentities.getSupportedIcons();
      const color = supportedColors.includes(container.color) ? container.color : supportedColors[0];
      const icon = supportedIcons.includes(container.icon) ? container.icon : supportedIcons[0];
      if (!color || !icon) return undefined;
      const created = await browser.contextualIdentities.create({
        name: String(container.name).slice(0, 64),
        color,
        icon
      });
      return created.cookieStoreId;
    } catch (error) {
      console.warn('[Schleim Cloud] Could not restore Firefox container', container.name, error);
      return undefined;
    }
  }
  async function mergeNativeCookies(entries) {
    let restored = 0;
    let preservedLocal = 0;
    let rejected = 0;
    const storeCache = new Map();
    const localCookieCache = new Map();
    for (const cookie of entries.slice(0, 100000)) {
      try {
        const domain = String(cookie?.domain || '').replace(/^\./, '');
        const cookiePath = String(cookie?.path || '/');
        if (!domain || !/^[a-z0-9.-]+$/i.test(domain) || /(^|\.)\.\./.test(domain)) { rejected++; continue; }
        const url = (cookie.secure ? 'https://' : 'http://') + domain + (cookiePath.startsWith('/') ? cookiePath : '/');
        const storeKey = cookie.container?.name ? String(cookie.container.name) : '__default__';
        const details = {
          url,
          name: String(cookie.name || '').slice(0, 4096),
          value: String(cookie.value || '').slice(0, 16384),
          path: cookiePath,
          secure: !!cookie.secure,
          httpOnly: !!cookie.httpOnly,
          sameSite: ['no_restriction', 'lax', 'strict', 'unspecified'].includes(cookie.sameSite) ? cookie.sameSite : 'unspecified',
          firstPartyDomain: String(cookie.firstPartyDomain || '')
        };
        if (cookie.container?.name) {
          const key = storeKey;
          if (!storeCache.has(key)) storeCache.set(key, await resolveNativeCookieStore(cookie.container));
          const storeId = storeCache.get(key);
          if (!storeId) { rejected++; continue; }
          details.storeId = storeId;
        }
        if (!localCookieCache.has(storeKey)) {
          localCookieCache.set(storeKey, await browser.cookies.getAll({
            ...(details.storeId ? { storeId: details.storeId } : {})
          }));
        }
        const cookieIdentity = [
          String(cookie.domain || '').replace(/^\./, '').toLowerCase(),
          String(cookie.name || ''),
          cookiePath,
          String(cookie.firstPartyDomain || ''),
          String(cookie.partitionKey?.topLevelSite || '')
        ].join('|');
        const localCookie = localCookieCache.get(storeKey).find(item => [
          String(item.domain || '').replace(/^\./, '').toLowerCase(),
          String(item.name || ''),
          String(item.path || '/'),
          String(item.firstPartyDomain || ''),
          String(item.partitionKey?.topLevelSite || '')
        ].join('|') === cookieIdentity);
        if (localCookie && Number(localCookie.lastAccessed) > Number(cookie.lastAccessed || 0)) {
          preservedLocal++;
          continue;
        }
        if (cookie.hostOnly === false) details.domain = String(cookie.domain);
        if (Number(cookie.expirationDate) > 0) details.expirationDate = Number(cookie.expirationDate);
        if (cookie.partitionKey?.topLevelSite) details.partitionKey = { topLevelSite: String(cookie.partitionKey.topLevelSite) };
        // Session cookies are intentionally restored as session cookies.
        await browser.cookies.set(details);
        restored++;
      } catch {
        rejected++;
      }
    }
    return { restored, preservedLocal, rejected };
  }
  async function mergeNativeTabs(entries) {
    const existing = await browser.tabs.query({});
    const identities = await browser.contextualIdentities.query({}).catch(() => []);
    const storeCache = new Map();
    const tabKey = (url, containerName) => String(containerName || '__default__') + '|' + String(url || '');
    const urls = new Set((existing || [])
      .filter(tab => !tab.incognito)
      .map(tab => {
        const identity = identities.find(item => item.cookieStoreId === tab.cookieStoreId);
        return tabKey(tab.url, identity?.name || '');
      }));
    let opened = 0;
    let skipped = 0;
    for (const entry of entries.slice(0, 1000)) {
      const url = String(entry?.url || '');
      const containerName = String(entry?.container?.name || '');
      const key = tabKey(url, containerName);
      if (!nativeSafeUrl(url) || urls.has(key)) { skipped++; continue; }
      const details = { url, active: false };
      if (containerName) {
        if (!storeCache.has(containerName)) {
          storeCache.set(containerName, await resolveNativeCookieStore(entry.container));
        }
        const cookieStoreId = storeCache.get(containerName);
        // Do not silently restore a container tab in the default cookie store.
        if (!cookieStoreId) { skipped++; continue; }
        details.cookieStoreId = cookieStoreId;
      }
      await browser.tabs.create(details);
      urls.add(key);
      opened++;
    }
    return { opened, skipped };
  }
  async function mergeNativeFirefoxData(payload) {
    validateNativeFirefoxPayload(payload);
    const results = {
      bookmarks: await mergeNativeBookmarks(payload.data.bookmarks),
      history: await mergeNativeHistory(payload.data.history),
      cookies: await mergeNativeCookies(payload.data.cookies),
      passwords: await browser.schleimNative.mergePasswords(payload.data.passwords),
      tabs: await mergeNativeTabs(payload.data.tabs)
    };
    return results;
  }
  function nativeCloudApiPath() {
    if (!session?.repo?.full_name || !session.repo.default_branch) throw new Error(t('authError'));
    return '/repos/' + session.repo.full_name + '/contents/' + NATIVE_FIREFOX_BACKUP_PATH;
  }
  async function uploadNativeFirefoxBackup(envelope) {
    await verifyPortalRepository();
    const path = nativeCloudApiPath();
    let sha = null;
    try {
      const current = await githubApi(path + '?ref=' + encodeURIComponent(session.repo.default_branch));
      sha = current.sha || null;
    } catch (error) {
      if (error.status !== 404) throw error;
    }
    const serialized = JSON.stringify(envelope, null, 2) + '\n';
    if (new TextEncoder().encode(serialized).length > 50 * 1024 * 1024) {
      throw new Error('Die verschlüsselte Firefox-Sicherung ist für die GitHub-Cloud-API zu groß.');
    }
    const body = {
      message: 'Encrypted native Schleim Firefox profile backup',
      content: encodeBase64Utf8(serialized),
      branch: session.repo.default_branch || 'main',
      ...(sha ? { sha } : {})
    };
    await githubApi(path, { method: 'PUT', body: JSON.stringify(body) });
    session.lastBackupAt = new Date().toISOString();
    session.nativeFirefoxBackupAt = session.lastBackupAt;
    await storageSet(session);
  }
  async function downloadNativeFirefoxBackup() {
    await verifyPortalRepository();
    // Large GitHub Contents API files may omit the JSON/base64 content field.
    // Request the raw file representation so backups larger than 1 MiB restore correctly.
    const raw = await githubApi(
      nativeCloudApiPath() + '?ref=' + encodeURIComponent(session.repo.default_branch),
      { responseType: 'text', headers: { Accept: 'application/vnd.github.raw+json' } }
    );
    if (typeof raw !== 'string' || !raw.trim()) throw new Error('GitHub hat keine gültige Firefox-Cloud-Sicherung geliefert.');
    return JSON.parse(raw);
  }
  async function runNativeFirefoxCloudAction(action) {
    if (!session?.user || !session?.repo?.private) throw new Error(t('authError'));
    if (!globalThis.browser?.schleimNative) throw new Error(t('nativeSyncUnavailable'));
    const field = document.querySelector('[data-ssos-native-passphrase]');
    const passphrase = String(field?.value || '');
    if (passphrase.length < 12) throw new Error(t('nativeSyncPassphraseRequired'));
    const confirmation = action === 'save' ? t('nativeSyncConfirm') : t('nativeSyncRestoreConfirm');
    if (!await confirmAction(confirmation, t('nativeSyncTitle'))) return;
    if (field) field.value = '';
    try {
      if (action === 'save') {
        setStatus(t('nativeSyncSaving'));
        const payload = await collectNativeFirefoxData();
        const envelope = await encryptNativeFirefoxPayload(payload, passphrase);
        await uploadNativeFirefoxBackup(envelope);
        setStatus(t('nativeSyncSaved'));
        return;
      }
      if (action === 'restore') {
        setStatus(t('nativeSyncLoading'));
        let envelope;
        try { envelope = await downloadNativeFirefoxBackup(); }
        catch (error) {
          if (error.status === 404) throw new Error(t('nativeSyncNoBackup'));
          throw error;
        }
        const payload = validateNativeFirefoxPayload(await decryptNativeFirefoxPayload(envelope, passphrase));
        const results = await mergeNativeFirefoxData(payload);
        setStatus(t('nativeSyncRestored') + ' ' + JSON.stringify(results));
        return;
      }
      if (action === 'sync') {
        setStatus(t('nativeSyncMerging'));
        let envelope = null;
        try { envelope = await downloadNativeFirefoxBackup(); }
        catch (error) { if (error.status !== 404) throw error; }
        if (envelope) {
          const remote = validateNativeFirefoxPayload(await decryptNativeFirefoxPayload(envelope, passphrase));
          await mergeNativeFirefoxData(remote);
        }
        const merged = await collectNativeFirefoxData();
        await uploadNativeFirefoxBackup(await encryptNativeFirefoxPayload(merged, passphrase));
        setStatus(t('nativeSyncCompleted'));
        return;
      }
      throw new Error('Unbekannte native Firefox-Cloud-Aktion.');
    } finally {
      if (field) field.value = '';
    }
  }

  async function signOut() {
    if(!await confirmAction(t('signOutConfirm'),'Vom Schleim-Konto abmelden?'))return;
    deviceFlow=null;installationStage=false;installationPending=false;session=null;
    try{verificationWindow?.close();}catch{} verificationWindow=null;
    await storageRemove();
    mountPanels();setStatus(t('cancelled'));notifyAccountState();
  }
  async function handleAction(action) {
    const button=action.closest('button');
    if(button)button.disabled=true;
    try{
      if(action.matches('[data-ssos-cloud-login]'))await startLogin();
      else if(action.matches('[data-ssos-cloud-install-continue]'))await startDeviceFlow();
      else if(action.matches('[data-ssos-cloud-copy]'))await copyDeviceCode();
      else if(action.matches('[data-ssos-cloud-cancel]')){deviceFlow=null;installationStage=false;installationPending=false;try{verificationWindow?.close();}catch{} verificationWindow=null;session=null;await storageRemove();mountPanels();setStatus(t('cancelled'));notifyAccountState();}
      else if(action.matches('[data-ssos-cloud-save]'))await saveCloudBackup();
      else if(action.matches('[data-ssos-cloud-restore]'))await restoreCloudBackup();
      else if(action.matches('[data-ssos-native-save]'))await runNativeFirefoxCloudAction('save');
      else if(action.matches('[data-ssos-native-restore]'))await runNativeFirefoxCloudAction('restore');
      else if(action.matches('[data-ssos-native-sync]'))await runNativeFirefoxCloudAction('sync');
      else if(action.matches('[data-ssos-cloud-logout]'))await signOut();
    }catch(error){
      const friendly=error.status===403||error.status===404? t('repoPermission') : (error.message||t('backupError'));
      setStatus(friendly,true);
    }finally{if(button?.isConnected)button.disabled=false;}
  }
  function init() {
    mountPanels();
    storageGet().then(async value=>{
      if(value?.accessToken&&value?.user&&value?.repo){
        session=value;
        try { if(!await appInstallationDetected()){session=null;await storageRemove();} }
        catch { session=null;await storageRemove(); }
      }
      accountReady=true;
      mountPanels();
      notifyAccountState();
    }).catch(error=>{
      session=null;
      accountReady=true;
      mountPanels();
      setStatus(error.message,true);
      notifyAccountState();
    });
    document.addEventListener('click',event=>{
      const action=event.target.closest('[data-ssos-cloud-login],[data-ssos-cloud-install-continue],[data-ssos-cloud-copy],[data-ssos-cloud-cancel],[data-ssos-cloud-save],[data-ssos-cloud-restore],[data-ssos-native-save],[data-ssos-native-restore],[data-ssos-native-sync],[data-ssos-cloud-logout]');
      if(action){event.preventDefault();handleAction(action);}
    });
    if(document.body&&!observer){
      observer=new MutationObserver(records=>{
        const addedPanel=records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1&&(node.matches?.('[data-ssos-cloud-account]')||node.querySelector?.('[data-ssos-cloud-account]'))));
        if(addedPanel)mountPanels();
      });
      observer.observe(document.body,{childList:true,subtree:true});
    }
  }

  const PORTAL_FILES_ROOT='Schleim Cloud/Dateien';
  const PORTAL_MAX_FILE_BYTES=50*1024*1024;
  function portalEncodePath(path){return String(path).split('/').map(encodeURIComponent).join('/');}
  function requirePortalSession(){if(!session?.user||!session?.repo?.private)throw new Error('Bitte melde dich zuerst über Einstellungen → Schleim-Konto an.');}
  async function verifyPortalRepository(){
    requirePortalSession();
    const repository=await githubApi('/repos/'+session.repo.full_name);
    if(Number(repository.owner?.id)!==Number(session.user.id))throw new Error('Das Cloud-Repository gehört nicht zum angemeldeten GitHub-Konto.');
    if(repository.private!==true){session.repo.private=false;await storageSet(session);throw new Error('Sicherheitsstopp: schleim-os-cloud ist nicht mehr privat. Dateiaktionen wurden blockiert.');}
    session.repo={...session.repo,html_url:repository.html_url,default_branch:repository.default_branch||session.repo.default_branch||'main',private:true,size:Number(repository.size)||0};
    await storageSet(session);
  }
  function portalFileName(value){
    const name=String(value||'').normalize('NFKC').replace(/[\\/\\\\]/g,'_').replace(/[\u0000-\u001f]/g,'').trim().slice(0,120);
    if(!name||name==='.'||name==='..')throw new Error('Ungültiger Dateiname.');
    return name;
  }
  async function portalGetFile(path){
    requirePortalSession();
    try{return await githubApi('/repos/'+session.repo.full_name+'/contents/'+portalEncodePath(path)+'?ref='+encodeURIComponent(session.repo.default_branch));}
    catch(error){if(error.status===404)return null;throw error;}
  }
  async function portalOverview(){
    await verifyPortalRepository();
    const [backup,profile,mediaFile]=await Promise.all([
      portalGetFile('schleim-os-backup.json'),
      portalGetFile('schleim-browser/profile-v1.enc'),
      portalGetFile('Foto- und Video-Cloud/_metadata/media-index.json')
    ]);
    let media={photos:0,videos:0};
    if(mediaFile?.content){
      try{const index=JSON.parse(decodeBase64Utf8(mediaFile.content));media={photos:(index.items||[]).filter(item=>item.type==='photo').length,videos:(index.items||[]).filter(item=>item.type==='video').length};}
      catch{media={photos:0,videos:0,indexAvailable:true};}
    }
    return {repository:{full_name:session.repo.full_name,html_url:session.repo.html_url,private:true},backup:backup?{exists:true,size:Number(backup.size)||0}:{exists:false,size:0},profile:profile?{exists:true,size:Number(profile.size)||0}:{exists:false,size:0},media};
  }
  async function portalListFiles(){
    await verifyPortalRepository();
    const data=await portalGetFile(PORTAL_FILES_ROOT);
    return (Array.isArray(data)?data:[]).filter(item=>item.type==='file').map(item=>({name:item.name,size:Number(item.size)||0,sha:item.sha,path:item.path}));
  }
  async function portalDownloadBlob(sha){
    await verifyPortalRepository();
    if(!/^[a-f0-9]{40}$/i.test(String(sha||'')))throw new Error('Ungültige GitHub-Dateireferenz.');
    const blob=await githubApi('/repos/'+session.repo.full_name+'/git/blobs/'+sha);
    if(Number(blob?.size)>PORTAL_MAX_FILE_BYTES)throw new Error('Diese Datei ist größer als das Cloud-Portal-Limit von 50 MiB.');
    if(blob?.encoding!=='base64'||typeof blob.content!=='string')throw new Error('GitHub hat keinen herunterladbaren Dateiinhalt geliefert.');
    return blob.content;
  }
  async function portalUploadFile(fileName,contentBase64){
    await verifyPortalRepository();
    const name=portalFileName(fileName);
    if(typeof contentBase64!=='string'||!/^[A-Za-z0-9+/]*={0,2}$/.test(contentBase64))throw new Error('Ungültiger Dateiinhalt.');
    const estimatedBytes=Math.floor(contentBase64.length*3/4);
    if(!estimatedBytes||estimatedBytes>PORTAL_MAX_FILE_BYTES)throw new Error('Datei ist leer oder größer als 50 MiB.');
    const path=PORTAL_FILES_ROOT+'/'+Date.now()+'-'+name;
    const result=await githubApi('/repos/'+session.repo.full_name+'/contents/'+portalEncodePath(path),{method:'PUT',body:JSON.stringify({message:'Upload Schleim Cloud file '+name,content:contentBase64,branch:session.repo.default_branch})});
    return {name:path.split('/').pop(),size:estimatedBytes,sha:result.content?.sha||null,path};
  }
  async function portalDeleteFile(fileName,sha){
    await verifyPortalRepository();
    const name=portalFileName(fileName);
    if(!/^[a-f0-9]{40}$/i.test(String(sha||'')))throw new Error('Ungültige GitHub-Dateireferenz.');
    const path=PORTAL_FILES_ROOT+'/'+name;
    await githubApi('/repos/'+session.repo.full_name+'/contents/'+portalEncodePath(path),{method:'DELETE',body:JSON.stringify({message:'Remove Schleim Cloud file '+name,sha,branch:session.repo.default_branch})});
    return {deleted:true,name};
  }
  window.SSOSCloudAccount=Object.freeze({
    mount:mountPanels,
    getAccount:()=>session?.user?{...session.user,repository:session.repo?.full_name||null,photoRepository:session.repo?.full_name||null,legacyPhotoRepository:session.legacyPhotosRepo?.full_name||null}:null,
    getState:()=>({ready:accountReady,authenticated:accountReady&&!installationStage&&!installationPending&&!!(session?.accessToken&&session?.user&&session?.repo)}),
    getPhotosRepository,
    ensurePhotosRepository,
    requestPhotosRepository,
    getLegacyPhotosRepository,
    requestLegacyPhotosRepository,
    getPortalOverview:portalOverview,
    listPortalFiles:portalListFiles,
    downloadPortalBlob:portalDownloadBlob,
    uploadPortalFile:portalUploadFile,
    deletePortalFile:portalDeleteFile
  });
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();