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
  const NATIVE_FIREFOX_BACKUP_PATH = PROFILE_NAME.toLowerCase() === 'standard'
    ? 'schleim-browser/profile-v1.enc'
    : 'schleim-browser/profiles/' + PROFILE_SLUG + '/profile-v1.enc';
  const NATIVE_ENVELOPE_FORMAT = 'schleim-browser-encrypted-profile';
  const NATIVE_PROFILE_FORMAT = 'schleim-browser-profile';
  const NATIVE_KDF_ITERATIONS = 180000;
  const NATIVE_BACKUP_MAX_BYTES = 45 * 1024 * 1024;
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
      authError:'GitHub-Anmeldung fehlgeschlagen.', backupError:'Cloud-Sicherung fehlgeschlagen.', sessionExpired:'Deine GitHub-Sitzung ist abgelaufen oder das Zugriffstoken wurde widerrufen. Melde dich erneut an.', networkError:'Keine Verbindung zu GitHub. Prüfe deine Internetverbindung und versuche es erneut.', serverError:'GitHub ist derzeit nicht erreichbar. Versuche es später erneut.',
      accountNotice:'Die Anmeldung für dein Schleim-Konto wird sicher über GitHub bestätigt. Dein GitHub-Passwort gibst du ausschließlich direkt bei GitHub ein. Schleim OS fragt es nicht ab und speichert es nicht. Prüfe bei der Gerätefreigabe, dass GitHub „Schleim OS Account“ anzeigt.',
      privacy:'Das Backup-Repository ist privat. Zugriffstokens werden lokal in den Erweiterungsdaten gespeichert und niemals in das Backup-Repository geschrieben. Du kannst die App-Berechtigung jederzeit in deinen GitHub-Einstellungen widerrufen.',
      signOutConfirm:'Möchtest du dich vom Schleim-Konto abmelden? Die private Sicherung auf GitHub bleibt erhalten.',
      signingIn:'GitHub-Anmeldung wird vorbereitet …', creating:'Privates Backup-Repository wird gesucht oder erstellt …',
      noPermission:'GitHub-App-Berechtigungen fehlen oder die App wurde nicht auf diesem Konto installiert.',
      ownerMismatch:'Das gefundene Repository gehört nicht zum angemeldeten GitHub-Konto.',
      retry:'Erneut versuchen', help:'Einrichtungsanleitung öffnen', lastBackup:'Letzte Cloud-Sicherung',
      notYet:'Noch keine Sicherung auf diesem Gerät', account:'Schleim-Konto (GitHub-Anmeldung)', nativeSyncNote:'Mozilla Sync bleibt deaktiviert. Nach der Anmeldung kannst du native Firefox-Daten mit einem eigenen Cloud-Passwort verschlüsselt sichern, wiederherstellen und zwischen Geräten abgleichen.',
      nativeSyncTitle:'Native Firefox-Daten',
      nativeSyncIntro:'Gemeinsames Android-/Windows-Profil: Lesezeichen, bis zu 5.000 Verlaufseinträge, gespeicherte Passwörter, offene Tabs und unterstützte Profileinstellungen. Die Sicherung verwendet dasselbe ZIP-Format und dieselbe AES-256-GCM-/PBKDF2-Verschlüsselung wie Android.',
      nativeSyncPassphrase:'Eigenes Cloud-Passwort (mindestens 12 Zeichen)',
      nativeSyncSave:'Firefox-Daten sichern',
      nativeSyncRestore:'Sicherung wiederherstellen',
      nativeSyncNow:'Geräte abgleichen',
      nativeSyncWarning:'Website-Cookies, aktive Website-Sitzungen und private Fenster werden wie auf Android nicht gesichert. Das Cloud-Passwort muss auf jedem Gerät identisch eingegeben werden und wird nicht gespeichert. Firefox kann beim Zugriff auf Passwörter zusätzlich sein Hauptpasswort abfragen.',
      nativeSyncSaved:'Die verschlüsselte Firefox-Sicherung wurde gespeichert.',
      nativeSyncNoBackup:'Es wurde noch keine native Firefox-Sicherung in der Schleim Cloud gefunden.',
      nativeSyncSaving:'Firefox-Daten werden gelesen und lokal verschlüsselt …',
      nativeSyncLoading:'Verschlüsselte Firefox-Sicherung wird geladen …',
      nativeSyncMerging:'Lokale Firefox-Daten werden mit der Cloud abgeglichen …',
      nativeSyncRestored:'Firefox-Daten wurden mit dem lokalen Profil zusammengeführt.',
      nativeSyncPartial:'Die Wiederherstellung wurde nur teilweise abgeschlossen. Nicht übernommene Daten werden ausdrücklich angezeigt.',
      nativeSyncCompleted:'Abgleich abgeschlossen. Die zusammengeführten Daten wurden erneut verschlüsselt in der Cloud gespeichert.',
      nativeSyncConfirm:'Das gemeinsame Browserprofil wird im privaten Schleim-Cloud-Repository gespeichert. Website-Cookies und aktive Website-Sitzungen werden nicht übertragen. Fortfahren?',
      nativeSyncRestoreConfirm:'Das gemeinsame Browserprofil wird mit dem aktuellen Firefox-Profil zusammengeführt. Vorhandene lokale Daten werden nicht pauschal gelöscht. Fortfahren?',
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
      authError:'GitHub sign-in failed.', backupError:'Cloud backup failed.', sessionExpired:'Your GitHub session expired or its access token was revoked. Sign in again.', networkError:'Cannot connect to GitHub. Check your internet connection and try again.', serverError:'GitHub is currently unavailable. Try again later.',
      accountNotice:'Your Schleim account sign-in is securely confirmed through GitHub. Enter your GitHub password only on GitHub; Schleim OS never asks for or stores it. When approving the device code, verify that GitHub identifies the app as “Schleim OS Account”.',
      privacy:'The backup repository is private. Access tokens are stored locally in the extension data and are never written to the backup repository. You can revoke the app authorization in your GitHub settings at any time.',
      signOutConfirm:'Sign out of the Schleim account? Your private GitHub backup will remain.',
      signingIn:'Preparing GitHub sign-in …', creating:'Looking for or creating your private backup repository …',
      noPermission:'GitHub App permissions are missing, or the app has not been installed on this account.',
      ownerMismatch:'The repository found does not belong to the signed-in GitHub account.',
      retry:'Try again', help:'Open setup guide', lastBackup:'Last cloud backup',
      notYet:'No backup on this device yet', account:'Schleim account (GitHub sign-in)', nativeSyncNote:'Mozilla Sync remains disabled. After signing in, you can encrypt native Firefox data with a separate cloud password, back it up, restore it and reconcile it between devices.',
      nativeSyncTitle:'Native Firefox data',
      nativeSyncIntro:'Shared Android/Windows profile: bookmarks, up to 5,000 history entries, saved passwords, open tabs and supported profile settings. The backup uses the same ZIP format and AES-256-GCM/PBKDF2 encryption as Android.',
      nativeSyncPassphrase:'Separate cloud password (at least 12 characters)',
      nativeSyncSave:'Back up Firefox data',
      nativeSyncRestore:'Restore backup',
      nativeSyncNow:'Synchronize devices',
      nativeSyncWarning:'Website cookies, active website sessions and private windows are not backed up, matching Android. Enter the same cloud passphrase on every device; it is never stored. Firefox may also request its Primary Password when accessing saved passwords.',
      nativeSyncSaved:'The encrypted Firefox backup was saved.',
      nativeSyncNoBackup:'No native Firefox backup was found in Schleim Cloud yet.',
      nativeSyncSaving:'Reading and encrypting Firefox data locally …',
      nativeSyncLoading:'Loading encrypted Firefox backup …',
      nativeSyncMerging:'Reconciling local Firefox data with Schleim Cloud …',
      nativeSyncRestored:'Firefox data was merged into the local profile.',
      nativeSyncPartial:'The restore only partially completed. Items that could not be imported are reported explicitly.',
      nativeSyncCompleted:'Synchronization finished. The merged data was encrypted and saved to the cloud again.',
      nativeSyncConfirm:'The shared browser profile will be saved to the private Schleim cloud repository. Website cookies and active website sessions are not transferred. Continue?',
      nativeSyncRestoreConfirm:'The shared browser profile will be merged with the current Firefox profile. Existing local data will not be deleted wholesale. Continue?',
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
      authError:'GitHub-aanmelding mislukt.', backupError:'Cloudback-up mislukt.', sessionExpired:'Je GitHub-sessie is verlopen of het toegangstoken is ingetrokken. Meld je opnieuw aan.', networkError:'Geen verbinding met GitHub. Controleer je internetverbinding en probeer het opnieuw.', serverError:'GitHub is momenteel niet bereikbaar. Probeer het later opnieuw.',
      accountNotice:'De aanmelding voor je Schleim-account wordt veilig via GitHub bevestigd. Voer je GitHub-wachtwoord uitsluitend bij GitHub in. Schleim OS vraagt het niet en slaat het niet op. Controleer bij de apparaatbevestiging of GitHub „Schleim OS Account“ toont.',
      privacy:'De back-uprepository is privé. Toegangstokens worden lokaal in de extensiegegevens opgeslagen en nooit in de back-uprepository geplaatst. Je kunt de app-machtiging op elk moment intrekken in je GitHub-instellingen.',
      signOutConfirm:'Afmelden bij het Schleim-account? Je privéback-up op GitHub blijft behouden.',
      signingIn:'GitHub-aanmelding voorbereiden …', creating:'Privéback-uprepository zoeken of maken …',
      noPermission:'GitHub-appmachtigingen ontbreken of de app is niet op dit account geïnstalleerd.',
      ownerMismatch:'De gevonden repository is niet van het aangemelde GitHub-account.',
      retry:'Opnieuw proberen', help:'Installatiehandleiding openen', lastBackup:'Laatste cloudback-up',
      notYet:'Nog geen back-up op dit apparaat', account:'Schleim-account (GitHub-aanmelding)', nativeSyncNote:'Mozilla Sync blijft uitgeschakeld. Na het aanmelden kun je native Firefox-gegevens met een apart cloudwachtwoord versleuteld opslaan, herstellen en tussen apparaten samenvoegen.',
      nativeSyncTitle:'Native Firefox-gegevens',
      nativeSyncIntro:'Gedeeld Android-/Windows-profiel: bladwijzers, maximaal 5.000 geschiedenisitems, opgeslagen wachtwoorden, open tabbladen en ondersteunde profielinstellingen. De back-up gebruikt hetzelfde ZIP-formaat en dezelfde AES-256-GCM/PBKDF2-versleuteling als Android.',
      nativeSyncPassphrase:'Eigen cloudwachtwoord (minstens 12 tekens)',
      nativeSyncSave:'Firefox-gegevens opslaan',
      nativeSyncRestore:'Back-up herstellen',
      nativeSyncNow:'Apparaten synchroniseren',
      nativeSyncWarning:'Websitecookies, actieve websitesessies en privétabbladen worden net als op Android niet opgeslagen. Voer op elk apparaat hetzelfde cloudwachtwoord in; het wordt niet bewaard. Firefox kan bij toegang tot wachtwoorden ook om het hoofdwachtwoord vragen.',
      nativeSyncSaved:'De versleutelde Firefox-back-up is opgeslagen.',
      nativeSyncNoBackup:'Er is nog geen native Firefox-back-up gevonden in Schleim Cloud.',
      nativeSyncSaving:'Firefox-gegevens lezen en lokaal versleutelen …',
      nativeSyncLoading:'Versleutelde Firefox-back-up laden …',
      nativeSyncMerging:'Lokale Firefox-gegevens met Schleim Cloud samenvoegen …',
      nativeSyncRestored:'Firefox-gegevens zijn samengevoegd met het lokale profiel.',
      nativeSyncPartial:'De herstelactie is gedeeltelijk voltooid. Gegevens die niet konden worden geïmporteerd worden expliciet vermeld.',
      nativeSyncCompleted:'Synchronisatie voltooid. De samengevoegde gegevens zijn opnieuw versleuteld en opgeslagen in de cloud.',
      nativeSyncConfirm:'Het gedeelde browserprofiel wordt opgeslagen in de privérepository van Schleim Cloud. Websitecookies en actieve websitesessies worden niet overgedragen. Doorgaan?',
      nativeSyncRestoreConfirm:'Het gedeelde browserprofiel wordt samengevoegd met het huidige Firefox-profiel. Bestaande lokale gegevens worden niet in één keer verwijderd. Doorgaan?',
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
  function cloudErrorMessage(error, fallback=t('backupError')) {
    const status = Number(error?.status) || 0;
    const message = String(error?.message || '');
    if (status === 401 || /invalid_grant|expired_token|bad credentials|token expired/i.test(message)) return t('sessionExpired');
    if (status === 403) return t('repoPermission');
    if (status >= 500) return t('serverError');
    if (error?.name === 'TypeError' || /failed to fetch|networkerror|load failed|offline|connection/i.test(message)) return t('networkError');
    return message || fallback;
  }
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
    if (!response.ok) {
      const error = new Error(data.error_description || data.message || ('GitHub HTTP '+response.status));
      error.status = response.status;
      throw error;
    }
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
      deviceFlow=null;installationStage=false;try{verificationWindow?.close();}catch{} verificationWindow=null;mountPanels();setStatus(cloudErrorMessage(error,t('authError')),true);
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
      deviceFlow=null;installationPending=false;installationStage=false;session=null;storageRemove().catch(()=>{});mountPanels();setStatus(cloudErrorMessage(error,t('authError')),true);notifyAccountState();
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
      await storageRemove();session=null;mountPanels();notifyAccountState();throw new Error(t('sessionExpired'));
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
  function nativeZipCrc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }
  function nativeJoinBytes(parts) {
    const total = parts.reduce((sum, part) => sum + part.length, 0);
    const output = new Uint8Array(total);
    let offset = 0;
    for (const part of parts) { output.set(part, offset); offset += part.length; }
    return output;
  }
  function nativeCreateAndroidProfileZip(profile) {
    const filename = new TextEncoder().encode('profile.json');
    const contents = new TextEncoder().encode(JSON.stringify(profile, null, 2) + '\n');
    if (contents.length > NATIVE_BACKUP_MAX_BYTES) throw new Error('Das Browser-Profil überschreitet das Android-kompatible Backup-Limit von 45 MiB.');
    const crc = nativeZipCrc32(contents);
    const local = new Uint8Array(30 + filename.length + contents.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0,0x04034b50,true); lv.setUint16(4,20,true); lv.setUint16(6,0x0800,true);
    lv.setUint16(8,0,true); lv.setUint16(10,0,true); lv.setUint16(12,0,true);
    lv.setUint32(14,crc,true); lv.setUint32(18,contents.length,true); lv.setUint32(22,contents.length,true);
    lv.setUint16(26,filename.length,true); lv.setUint16(28,0,true);
    local.set(filename,30); local.set(contents,30+filename.length);
    const central = new Uint8Array(46 + filename.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0,0x02014b50,true); cv.setUint16(4,20,true); cv.setUint16(6,20,true);
    cv.setUint16(8,0x0800,true); cv.setUint16(10,0,true); cv.setUint16(12,0,true); cv.setUint16(14,0,true);
    cv.setUint32(16,crc,true); cv.setUint32(20,contents.length,true); cv.setUint32(24,contents.length,true);
    cv.setUint16(28,filename.length,true); cv.setUint16(30,0,true); cv.setUint16(32,0,true);
    cv.setUint16(34,0,true); cv.setUint16(36,0,true); cv.setUint32(38,0,true); cv.setUint32(42,0,true);
    central.set(filename,46);
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    ev.setUint32(0,0x06054b50,true); ev.setUint16(4,0,true); ev.setUint16(6,0,true);
    ev.setUint16(8,1,true); ev.setUint16(10,1,true); ev.setUint32(12,central.length,true);
    ev.setUint32(16,local.length,true); ev.setUint16(20,0,true);
    const zip = nativeJoinBytes([local,central,end]);
    if (zip.length > NATIVE_BACKUP_MAX_BYTES) throw new Error('Die ZIP-Sicherung überschreitet das Android-kompatible Backup-Limit von 45 MiB.');
    return zip;
  }
  async function nativeReadAndroidProfileZip(bytes) {
    if (!(bytes instanceof Uint8Array) || bytes.length < 22 || bytes.length > NATIVE_BACKUP_MAX_BYTES) throw new Error('Die Android-kompatible ZIP-Sicherung ist beschädigt oder zu groß.');
    const view = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    const searchStart = Math.max(0,bytes.length-65557);
    let endOffset = -1;
    for (let offset=bytes.length-22; offset>=searchStart; offset--) {
      if (view.getUint32(offset,true)===0x06054b50) { endOffset=offset; break; }
    }
    if (endOffset<0) throw new Error('Das ZIP-Endverzeichnis der Android-Sicherung fehlt.');
    const entryCount=view.getUint16(endOffset+10,true);
    const centralSize=view.getUint32(endOffset+12,true);
    const centralOffset=view.getUint32(endOffset+16,true);
    if (!entryCount || entryCount>5000 || centralOffset+centralSize>endOffset) throw new Error('Das ZIP-Verzeichnis der Android-Sicherung ist ungültig.');
    let offset=centralOffset;
    let profileBytes=null;
    const decoder=new TextDecoder('utf-8',{fatal:true});
    for (let index=0; index<entryCount; index++) {
      if (offset+46>bytes.length || view.getUint32(offset,true)!==0x02014b50) throw new Error('Ein ZIP-Verzeichniseintrag der Android-Sicherung ist ungültig.');
      const flags=view.getUint16(offset+8,true), method=view.getUint16(offset+10,true);
      const expectedCrc=view.getUint32(offset+16,true), compressedSize=view.getUint32(offset+20,true);
      const uncompressedSize=view.getUint32(offset+24,true), nameLength=view.getUint16(offset+28,true);
      const extraLength=view.getUint16(offset+30,true), commentLength=view.getUint16(offset+32,true);
      const localOffset=view.getUint32(offset+42,true), nameStart=offset+46;
      if (nameStart+nameLength+extraLength+commentLength>bytes.length) throw new Error('Ein Dateiname in der Android-Sicherung ist abgeschnitten.');
      const name=decoder.decode(bytes.slice(nameStart,nameStart+nameLength));
      if (!name || name.startsWith('/') || name.includes('\\') || name.split('/').includes('..')) throw new Error('Die Android-Sicherung enthält einen ungültigen Dateipfad.');
      if ((flags&1)!==0 || compressedSize>NATIVE_BACKUP_MAX_BYTES || uncompressedSize>NATIVE_BACKUP_MAX_BYTES || localOffset+30>bytes.length) {
        throw new Error('Ein ZIP-Eintrag der Android-Sicherung ist verschlüsselt, zu groß oder ungültig.');
      }
      if (name==='profile.json') {
        if (view.getUint32(localOffset,true)!==0x04034b50) throw new Error('Der Profil-Dateikopf der Android-Sicherung ist ungültig.');
        const localNameLength=view.getUint16(localOffset+26,true), localExtraLength=view.getUint16(localOffset+28,true);
        const dataStart=localOffset+30+localNameLength+localExtraLength, dataEnd=dataStart+compressedSize;
        if (dataEnd>bytes.length) throw new Error('Die Profildaten der Android-Sicherung sind abgeschnitten.');
        const compressed=bytes.slice(dataStart,dataEnd);
        let contents;
        if (method===0) contents=compressed;
        else if (method===8) {
          if (typeof DecompressionStream!=='function') throw new Error('Dieser Firefox-Build kann das DEFLATE-Format der Android-Sicherung nicht lesen.');
          try {
            const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
            contents=new Uint8Array(await new Response(stream).arrayBuffer());
          } catch { throw new Error('Die DEFLATE-Komprimierung der Android-Sicherung konnte nicht gelesen werden.'); }
        } else throw new Error('Die Android-Sicherung verwendet ein nicht unterstütztes ZIP-Kompressionsformat.');
        if (contents.length!==uncompressedSize || nativeZipCrc32(contents)!==expectedCrc) throw new Error('Die Profildaten der Android-Sicherung haben eine ungültige Prüfsumme.');
        profileBytes=contents;
      }
      offset=nameStart+nameLength+extraLength+commentLength;
    }
    if (!profileBytes) throw new Error('Die Android-Sicherung enthält keine profile.json.');
    try { return JSON.parse(decoder.decode(profileBytes)); }
    catch { throw new Error('Die Profildaten der Android-Sicherung enthalten kein gültiges JSON.'); }
  }
  async function encryptNativeFirefoxPayload(profile,passphrase) {
    if (typeof passphrase!=='string' || passphrase.length<12) throw new Error(t('nativeSyncPassphraseRequired'));
    const zipped=nativeCreateAndroidProfileZip(profile);
    const salt=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12));
    const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(passphrase),'PBKDF2',false,['deriveKey']);
    const key=await crypto.subtle.deriveKey(
      {name:'PBKDF2',salt,iterations:NATIVE_KDF_ITERATIONS,hash:'SHA-256'},
      material,{name:'AES-GCM',length:256},false,['encrypt']
    );
    const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,tagLength:128},key,zipped));
    return {
      format:NATIVE_ENVELOPE_FORMAT,schemaVersion:1,cipher:'AES-256-GCM',kdf:'PBKDF2WithHmacSHA256',
      iterations:NATIVE_KDF_ITERATIONS,salt:nativeBytesToBase64(salt),iv:nativeBytesToBase64(iv),
      ciphertext:nativeBytesToBase64(ciphertext)
    };
  }
  async function decryptNativeFirefoxPayload(envelope,passphrase) {
    if (!envelope || envelope.format!==NATIVE_ENVELOPE_FORMAT || envelope.schemaVersion!==1 ||
        envelope.cipher!=='AES-256-GCM' || envelope.kdf!=='PBKDF2WithHmacSHA256' ||
        !Number.isInteger(Number(envelope.iterations)) || Number(envelope.iterations)<100000 || Number(envelope.iterations)>500000) {
      throw new Error('Die native Sicherung ist kein gültiges Android-kompatibles Schleim-Browser-Backup.');
    }
    if (typeof passphrase!=='string' || passphrase.length<12) throw new Error(t('nativeSyncPassphraseRequired'));
    const salt=nativeBase64ToBytes(envelope.salt), iv=nativeBase64ToBytes(envelope.iv), ciphertext=nativeBase64ToBytes(envelope.ciphertext);
    if (salt.length!==16 || iv.length!==12 || ciphertext.length<16 || ciphertext.length>NATIVE_BACKUP_MAX_BYTES+16) throw new Error('Die verschlüsselte Android-Sicherung ist beschädigt oder zu groß.');
    const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(passphrase),'PBKDF2',false,['deriveKey']);
    const key=await crypto.subtle.deriveKey(
      {name:'PBKDF2',salt,iterations:Number(envelope.iterations),hash:'SHA-256'},
      material,{name:'AES-GCM',length:256},false,['decrypt']
    );
    let zipped;
    try { zipped=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,tagLength:128},key,ciphertext)); }
    catch { throw new Error('Das Cloud-Passwort ist falsch oder die Android-kompatible Sicherung wurde beschädigt.'); }
    if (zipped.length>NATIVE_BACKUP_MAX_BYTES) throw new Error('Die entschlüsselte Android-Sicherung überschreitet das Limit von 45 MiB.');
    return nativeReadAndroidProfileZip(zipped);
  }
  function nativeProfileArray(profile,key) {
    try {
      const raw=profile?.preferences?.[key]??'[]';
      const value=typeof raw==='string'?JSON.parse(raw):raw;
      return Array.isArray(value)?value:[];
    } catch { return []; }
  }

  function hasNativeFirefoxPasswordBridge() {
    const nativeApi = globalThis.browser?.schleimNative;
    if (typeof nativeApi?.getPasswords === 'function' && typeof nativeApi?.mergePasswords === 'function') return true;
    return window.SSOS_PROFILE_BOOTSTRAP?.nativeFenix === true &&
      typeof globalThis.browser?.runtime?.sendNativeMessage === 'function';
  }
  async function nativeGetPasswords() {
    const nativeApi = globalThis.browser?.schleimNative;
    if (typeof nativeApi?.getPasswords === 'function') {
      try {
        const entries = await nativeApi.getPasswords();
        if (!Array.isArray(entries)) throw new Error('Firefox hat keine gültige Passwortliste zurückgegeben.');
        return entries;
      } catch (error) {
        const detail = String(error?.message || error || '');
        throw new Error('Firefox konnte den nativen Passwortspeicher nicht lesen. ' +
          (detail && !/unexpected error occurred/i.test(detail) ? detail : 'Firefox hat keine genaue Fehlerursache gemeldet. ' +
            'Prüfe, ob der Firefox-Passwortspeicher entsperrt ist.'));
      }
    }
    if (window.SSOS_PROFILE_BOOTSTRAP?.nativeFenix === true &&
        typeof globalThis.browser?.runtime?.sendNativeMessage === 'function') {
      let response;
      try {
        response = await browser.runtime.sendNativeMessage('browser', { action: 'passwords.get' });
      } catch (error) {
        throw new Error('Fenix konnte die verschlüsselten gespeicherten Passwörter nicht lesen: ' +
          String(error?.message || error || 'Unbekannter GeckoView-Fehler'));
      }
      if (!response?.ok || !Array.isArray(response.passwords)) {
        throw new Error(response?.error || 'Fenix hat keine gültige native Passwortliste zurückgegeben.');
      }
      if (response.truncated === true) {
        throw new Error('Der native Fenix-Passwortspeicher enthält mehr als 20.000 Web-Logins. Das Profil wurde nicht gekürzt gesichert.');
      }
      return response.passwords;
    }
    throw new Error(t('nativeSyncUnavailable'));
  }
  async function nativeMergePasswords(entries) {
    const nativeApi = globalThis.browser?.schleimNative;
    if (typeof nativeApi?.mergePasswords === 'function') {
      try {
        return await nativeApi.mergePasswords(entries);
      } catch (error) {
        throw new Error('Firefox konnte die gesicherten Passwörter nicht in den nativen Passwortspeicher übernehmen: ' +
          String(error?.message || error || 'Unbekannter Firefox-Fehler'));
      }
    }
    if (window.SSOS_PROFILE_BOOTSTRAP?.nativeFenix === true &&
        typeof globalThis.browser?.runtime?.sendNativeMessage === 'function') {
      let response;
      try {
        response = await browser.runtime.sendNativeMessage('browser', {
          action: 'passwords.merge',
          entries
        });
      } catch (error) {
        throw new Error('Fenix konnte die gesicherten Passwörter nicht in den nativen Passwortspeicher übernehmen: ' +
          String(error?.message || error || 'Unbekannter GeckoView-Fehler'));
      }
      if (!response?.ok) {
        throw new Error(response?.error || 'Fenix hat die native Passwortwiederherstellung abgelehnt.');
      }
      return response;
    }
    throw new Error(t('nativeSyncUnavailable'));
  }
  function summarizeNativeRestore(results) {
    const names = {
      bookmarks: 'Lesezeichen',
      passwords: 'Passwörter',
      tabs: 'Tabs',
      history: 'Verlauf'
    };
    const pieces = [];
    const failures = [];
    for (const [key, value] of Object.entries(results || {})) {
      const name = names[key] || key;
      const item = value || {};
      const added = Number(item.added ?? item.opened ?? 0);
      const updated = Number(item.updated || 0);
      const unchanged = Number(item.unchanged ?? item.skipped ?? 0);
      const rejected = Number(item.rejected || 0);
      pieces.push(name + ': +' + added + (updated ? ', aktualisiert ' + updated : '') +
        (unchanged ? ', unverändert ' + unchanged : '') +
        (rejected ? ', fehlgeschlagen ' + rejected : ''));
      if (item.error || rejected > 0) {
        const detail = item.error || item.errors?.slice?.(0, 2).map(error => error?.message).filter(Boolean).join(' / ');
        failures.push(name + (detail ? ': ' + detail : ': ' + rejected + ' Einträge konnten nicht übernommen werden'));
      }
    }
    return { text: pieces.join(' · '), failures };
  }
  async function collectNativeFirefoxData() {
    if (!window.SSOS_PROFILE_BOOTSTRAP?.nativeFirefox || !hasNativeFirefoxPasswordBridge()) throw new Error(t('nativeSyncUnavailable'));
    const [bookmarkTree,historyItems,tabs,passwords]=await Promise.all([
      browser.bookmarks.getTree(),
      browser.history.search({text:'',startTime:0,maxResults:NATIVE_HISTORY_LIMIT}),
      browser.tabs.query({}),
      nativeGetPasswords()
    ]);
    if (!Array.isArray(bookmarkTree)||!Array.isArray(historyItems)||!Array.isArray(tabs)||!Array.isArray(passwords)) throw new Error('Firefox hat unvollständige Profildaten zurückgegeben.');
    const bookmarks=[];
    function flattenBookmarks(nodes,depth=0) {
      if (depth>20||!Array.isArray(nodes)) return;
      for (const node of nodes.slice(0,20000)) {
        if (node?.url&&nativeSafeUrl(node.url)) bookmarks.push({
          id:String(node.id||crypto.randomUUID()),title:String(node.title||node.url).slice(0,2048),
          url:String(node.url),createdAt:Number(node.dateAdded)||Date.now()
        });
        else if (Array.isArray(node?.children)) flattenBookmarks(node.children,depth+1);
      }
    }
    flattenBookmarks(bookmarkTree);
    const history=historyItems.filter(item=>nativeSafeUrl(item?.url)&&Number(item.lastVisitTime)>0)
      .slice(0,NATIVE_HISTORY_LIMIT).map(item=>({
        url:String(item.url),title:String(item.title||'').slice(0,2048),visitedAt:Number(item.lastVisitTime)
      }));
    const regularTabs=tabs.filter(tab=>!tab.incognito&&nativeSafeUrl(tab.url)).slice(0,1000);
    const openTabs=regularTabs.map(tab=>({url:String(tab.url),title:String(tab.title||'').slice(0,2048)}));
    const activeTabIndex=Math.max(0,regularTabs.findIndex(tab=>tab.active));
    const safePasswords=passwords.slice(0,NATIVE_PASSWORD_LIMIT).map((item,index)=>({
      guid:String(item.guid||item.id||crypto.randomUUID()||index),
      origin:String(item.origin||''),formActionOrigin:String(item.formActionOrigin||''),
      httpRealm:String(item.httpRealm||''),username:String(item.username||''),password:String(item.password||''),
      usernameField:String(item.usernameField||''),passwordField:String(item.passwordField||''),
      timeCreated:Number(item.timeCreated)||0,timeLastUsed:Number(item.timeLastUsed)||0,
      timePasswordChanged:Number(item.timePasswordChanged)||0,timesUsed:Number(item.timesUsed)||0
    }));
    return {
      format:NATIVE_PROFILE_FORMAT,schemaVersion:1,exportedAt:new Date().toISOString(),
      ownerLogin:String(session.user.login),
      preferences:{
        browser_bookmarks:JSON.stringify(bookmarks),browser_history:JSON.stringify(history),
        saved_open_tabs:JSON.stringify(openTabs),saved_active_tab:activeTabIndex,
        desktop_mode:window.SSOS_PROFILE_BOOTSTRAP?.nativeFenix!==true
      },
      passwords:safePasswords,addons:[],windowsExtensions:[],firefoxData:{bookmarkTree}
    };
  }
  function validateNativeFirefoxPayload(profile) {
    if (!profile||profile.format!==NATIVE_PROFILE_FORMAT||profile.schemaVersion!==1||
        String(profile.ownerLogin||'')!==String(session?.user?.login||'')||
        !profile.preferences||typeof profile.preferences!=='object'||Array.isArray(profile.preferences)||
        !Array.isArray(profile.passwords)||profile.passwords.length>NATIVE_PASSWORD_LIMIT) {
      throw new Error('Die Sicherung ist ungültig oder gehört zu einem anderen Schleim-Konto.');
    }
    const bookmarks=nativeProfileArray(profile,'browser_bookmarks');
    const history=nativeProfileArray(profile,'browser_history');
    const tabs=nativeProfileArray(profile,'saved_open_tabs');
    if (bookmarks.length>20000||history.length>NATIVE_HISTORY_LIMIT||tabs.length>1000) throw new Error('Die Android-kompatible Sicherung enthält mehr Browserdaten als unterstützt.');
    return profile;
  }
  async function mergeNativeBookmarks(remoteTree) {
    const localTree = await browser.bookmarks.getTree();
    const localRoot = localTree?.[0];
    const remoteRoot = remoteTree?.[0];
    if (!localRoot?.id || !remoteRoot || !Array.isArray(remoteRoot.children)) {
      return { added: 0, unchanged: 0, rejected: 0, errors: [] };
    }

    // Firefox exposes a virtual Places root. Creating bookmarks directly below
    // it fails; imports must target one of its real top-level bookmark folders.
    const localFolders = (localRoot.children || []).filter(item => item && !item.url);
    const destination = localFolders.find(item => String(item.id || '').toLowerCase().includes('unfiled'))
      || localFolders.find(item => String(item.id || '').toLowerCase().includes('toolbar'))
      || localFolders.find(item => String(item.id || '').toLowerCase().includes('mobile'))
      || localFolders.find(item => Array.isArray(item.children));
    if (!destination?.id) throw new Error('Firefox hat keinen gültigen Zielordner für importierte Lesezeichen bereitgestellt.');

    let added = 0;
    let unchanged = 0;
    let rejected = 0;
    const errors = [];
    async function mergeNodes(nodes, parentId, depth) {
      if (depth > 20 || !Array.isArray(nodes)) return;
      for (const node of nodes.slice(0, 20000)) {
        try {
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
        } catch (error) {
          rejected++;
          if (errors.length < 10) errors.push({
            title: String(node?.title || ''),
            url: String(node?.url || ''),
            message: String(error?.message || error)
          });
          console.error('[Schleim Native Sync] Bookmark import failed', node, error);
        }
      }
    }

    // Android exports a flat browser_bookmarks list rather than Firefox's
    // native bookmarkTree. Put those items into Unfiled Bookmarks (or a real
    // fallback folder) instead of attempting to create them under Places root.
    if (String(remoteRoot.id || '') === 'android-root') {
      await mergeNodes(remoteRoot.children, destination.id, 0);
    } else {
      const localTopLevel = localRoot.children || [];
      for (const remoteFolder of remoteRoot.children) {
        try {
          const matchingFolder = localTopLevel.find(item => item.id === remoteFolder.id)
            || localTopLevel.find(item => !item.url && item.title === remoteFolder.title);
          if (matchingFolder?.id && Array.isArray(remoteFolder.children)) {
            await mergeNodes(remoteFolder.children, matchingFolder.id, 0);
          } else {
            await mergeNodes([remoteFolder], destination.id, 0);
          }
        } catch (error) {
          rejected++;
          if (errors.length < 10) errors.push({
            title: String(remoteFolder?.title || ''),
            message: String(error?.message || error)
          });
          console.error('[Schleim Native Sync] Top-level bookmark folder import failed', remoteFolder, error);
        }
      }
    }
    return { added, unchanged, rejected, errors };
  }
  async function mergeNativeHistory(entries) {
    let added = 0;
    let unchanged = 0;
    let rejected = 0;
    const errors = [];
    const allowed = new Set(['link', 'typed', 'auto_bookmark', 'auto_subframe', 'manual_subframe', 'generated', 'auto_toplevel', 'form_submit', 'reload', 'keyword', 'keyword_generated']);
    for (const item of entries.slice(0, NATIVE_HISTORY_LIMIT)) {
      if (!nativeSafeUrl(item?.url)) { rejected++; continue; }
      try {
        const incomingVisits = Array.isArray(item.visits) ? item.visits : [];
        const currentVisits = await browser.history.getVisits({ url: item.url }).catch(() => []);
        const currentTimes = new Set((Array.isArray(currentVisits) ? currentVisits : [])
          .map(visit => Math.round(Number(visit.visitTime) / 1000)));
        const candidates = incomingVisits.length
          ? incomingVisits
          : [{ visitTime: Number(item.lastVisitTime) || 0, transition: 'link' }];
        for (const visit of candidates.slice(-100)) {
          const visitTime = Number(visit.visitTime) || 0;
          const key = Math.round(visitTime / 1000);
          if (!visitTime || currentTimes.has(key)) { unchanged++; continue; }
          const transition = allowed.has(visit.transition) ? visit.transition : 'link';
          try {
            await browser.history.addUrl({
              url: item.url,
              title: String(item.title || ''),
              visitTime,
              transition
            });
            currentTimes.add(key);
            added++;
          } catch (error) {
            rejected++;
            if (errors.length < 10) errors.push({ url: item.url, message: String(error?.message || error) });
            console.error('[Schleim Native Sync] History import failed for URL', item.url, error);
          }
        }
      } catch (error) {
        rejected++;
        if (errors.length < 10) errors.push({ url: item.url, message: String(error?.message || error) });
        console.error('[Schleim Native Sync] Could not process history item', item?.url, error);
      }
    }
    return { added, unchanged, rejected, errors };
  }
  async function mergeNativeTabs(entries) {
    const existing=await browser.tabs.query({});
    const byUrl=new Map((existing||[])
      .filter(tab=>!tab.incognito&&nativeSafeUrl(tab.url))
      .map(tab=>[String(tab.url),tab]));
    let opened=0,skipped=0,rejected=0;
    const errors=[];
    for (const entry of entries.slice(0,1000)) {
      const url=String(entry?.url||'');
      if (!nativeSafeUrl(url)) {
        rejected++;
        if(errors.length<10) errors.push({url,message:'Ungültige Tab-URL.'});
        continue;
      }
      const existingTab=byUrl.get(url);
      try {
        if (existingTab) {
          if (entry?.active && Number.isInteger(existingTab.id)) {
            await browser.tabs.update(existingTab.id,{active:true});
          }
          skipped++;
          continue;
        }
        const tab=await browser.tabs.create({url,active:entry?.active===true});
        byUrl.set(url,tab);
        opened++;
      } catch(error) {
        rejected++;
        if(errors.length<10) errors.push({url,message:String(error?.message||error)});
        console.error('[Schleim Native Sync] Tab restore failed',url,error);
      }
    }
    return {opened,skipped,rejected,errors};
  }
  async function mergeNativeFirefoxData(profile) {
    validateNativeFirefoxPayload(profile);
    const preferences=profile.preferences||{};
    const flatBookmarks=nativeProfileArray(profile,'browser_bookmarks');
    const bookmarkTree=Array.isArray(profile.firefoxData?.bookmarkTree)
      ? profile.firefoxData.bookmarkTree
      : [{id:'android-root',title:'Schleim Cloud',children:flatBookmarks.map((item,index)=>({
          id:String(item?.id||index),title:String(item?.title||item?.url||''),url:String(item?.url||'')
        }))}];
    const history=nativeProfileArray(profile,'browser_history').map(item=>({
      url:String(item?.url||''),title:String(item?.title||''),lastVisitTime:Number(item?.visitedAt)||0,visits:[]
    }));
    const activeIndex=Number.isInteger(preferences.saved_active_tab)?preferences.saved_active_tab:Math.max(0,Number(preferences.saved_active_tab)||0);
    const tabs=nativeProfileArray(profile,'saved_open_tabs').map((item,index)=>({
      url:String(item?.url||''),title:String(item?.title||''),active:index===activeIndex
    }));

    // Import each data class independently. A single invalid history entry or
    // bookmark must not prevent saved passwords and open tabs from being restored.
    const results = {};
    async function runImport(name, operation) {
      try {
        results[name] = await operation();
      } catch (error) {
        console.error('[Schleim Native Sync] ' + name + ' restore failed', error);
        results[name] = {
          added: 0,
          unchanged: 0,
          rejected: 1,
          error: String(error?.message || error)
        };
      }
    }

    await runImport('bookmarks', () => mergeNativeBookmarks(bookmarkTree));
    await runImport('passwords', () => nativeMergePasswords(profile.passwords||[]));
    await runImport('tabs', () => mergeNativeTabs(tabs));
    await runImport('history', () => mergeNativeHistory(history));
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
    if (!globalThis.SSOSNativeCloudEnvelope?.parse) {
      throw new Error('Der Schleim-Cloud-Parser für Firefox-Sicherungen wurde nicht geladen. Starte Schleim Browser neu.');
    }
    return globalThis.SSOSNativeCloudEnvelope.parse(raw);
  }
  async function runNativeFirefoxCloudAction(action) {
    if (!session?.user || !session?.repo?.private) throw new Error(t('authError'));
    if (!window.SSOS_PROFILE_BOOTSTRAP?.nativeFirefox || !hasNativeFirefoxPasswordBridge()) throw new Error(t('nativeSyncUnavailable'));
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
        let payload;
        try {
          payload = validateNativeFirefoxPayload(await decryptNativeFirefoxPayload(envelope, passphrase));
        } catch (error) {
          const detail = String(error?.message || error || '');
          if (/unexpected error occurred/i.test(detail)) {
            throw new Error('Die Cloud-Sicherung konnte nicht entschlüsselt oder gelesen werden. ' +
              'Prüfe das Cloud-Passwort und die Integrität der Datei profile-v1.enc. ' +
              'Technischer Fehler: ' + detail);
          }
          throw error;
        }
        const results = await mergeNativeFirefoxData(payload);
        const report = summarizeNativeRestore(results);
        if (report.failures.length) {
          throw new Error(t('nativeSyncPartial') + ' ' +
            report.failures.join(' · ') + (report.text ? ' | Ergebnis: ' + report.text : ''));
        }
        setStatus(t('nativeSyncRestored') + ' ' + report.text);
        return;
      }
      if (action === 'sync') {
        setStatus(t('nativeSyncMerging'));
        let envelope = null;
        try { envelope = await downloadNativeFirefoxBackup(); }
        catch (error) { if (error.status !== 404) throw error; }
        if (envelope) {
          const remote = validateNativeFirefoxPayload(await decryptNativeFirefoxPayload(envelope, passphrase));
          const results = await mergeNativeFirefoxData(remote);
          const report = summarizeNativeRestore(results);
          if (report.failures.length) {
            throw new Error(t('nativeSyncPartial') + ' ' +
              report.failures.join(' · '));
          }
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
      console.error('[Schleim Account] Cloud/profile action failed', action?.dataset || {}, error);
      setStatus(cloudErrorMessage(error,t('backupError')),true);
    }finally{if(button?.isConnected)button.disabled=false;}
  }
  function init() {
    mountPanels();
    storageGet().then(async value=>{
      let validationError = null;
      if(value?.accessToken&&value?.user&&value?.repo){
        session=value;
        try {
          if(!await appInstallationDetected()){
            // Keep the locally stored session. The user may reinstall the app;
            // a missing installation is not proof that the token is invalid.
            installationStage=true;
            validationError = new Error(t('installationMissing'));
          }
        } catch(error) {
          if(Number(error?.status)===401){
            session=null;
            await storageRemove();
            validationError = new Error(t('sessionExpired'));
          } else {
            // Network outages, GitHub 5xx responses and permission errors must
            // never silently delete a recoverable session.
            validationError = error;
          }
        }
      }
      accountReady=true;
      mountPanels();
      if(validationError) setStatus(cloudErrorMessage(validationError,t('authError')),true);
      notifyAccountState();
    }).catch(error=>{
      // Storage read failures do not authorize deleting the persisted session.
      accountReady=true;
      mountPanels();
      setStatus(cloudErrorMessage(error,t('authError')),true);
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