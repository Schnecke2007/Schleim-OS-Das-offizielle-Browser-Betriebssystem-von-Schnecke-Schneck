(() => {
  'use strict';

  const OWNER = 'Schnecke2007';
  const REPOSITORY = 'Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck';
  const ADDON_ID = 'schleim-os-firefox@schneckeschneck.de';
  const RELEASES_API = 'https://api.github.com/repos/' + OWNER + '/' + REPOSITORY + '/releases?per_page=50';
  const RELEASES_PAGE = 'https://github.com/' + OWNER + '/' + REPOSITORY + '/releases';
  const RELEASE_TAG_PREFIX = 'schleim-browser-windows-x64-build-';

  const COPY = {
    de: {
      title: 'Schleim Browser · Wartung',
      description: 'Browser-Version, Updates und Installationsverwaltung.',
      installed: 'Installierte Version',
      check: 'Nach Browser-Updates suchen',
      checking: 'GitHub-Releases werden geprüft …',
      latest: 'Du verwendest bereits den neuesten veröffentlichten Schleim-Browser-Build.',
      available: 'Ein neuerer Schleim-Browser-Build ist verfügbar:',
      download: 'Browser-Update herunterladen',
      downloadStarted: 'Der Installer wurde an den Firefox-Download-Manager übergeben.',
      downloadFailure: 'Der Installer konnte nicht gestartet werden. Prüfe den Firefox-Download-Manager und versuche es erneut.',
      noRelease: 'Es wurde noch kein passender Windows-x64-Release gefunden. Bitte prüfe die Releases später erneut.',
      failure: 'Die Update-Prüfung ist fehlgeschlagen. Prüfe deine Internetverbindung und versuche es erneut.',
      repair: 'Installation reparieren / neu installieren',
      repairText: 'Lade den aktuellen Windows-Installer herunter, schließe Schleim Browser und führe den Installer über der vorhandenen Installation aus. Dadurch werden die Browserdateien erneut installiert. Deine Browserdaten werden von dieser Funktion nicht absichtlich gelöscht.',
      uninstall: 'Deinstallieren',
      uninstallText: 'Öffnet die Windows-App-Verwaltung. Wähle dort „Schleim Browser“ und anschließend „Deinstallieren“.',
      troubleshooting: 'Firefox-Diagnose öffnen',
      current: 'Aktueller Build',
      latestBuild: 'Veröffentlichter Build',
      updateHelp: 'Die Prüfung vergleicht die Buildnummer mit den offiziellen Schleim-Browser-Releases auf GitHub.'
    },
    en: {
      title: 'Schleim Browser · Maintenance',
      description: 'Browser version, updates and installation management.',
      installed: 'Installed version',
      check: 'Check for browser updates',
      checking: 'Checking GitHub releases …',
      latest: 'You are already using the latest published Schleim Browser build.',
      available: 'A newer Schleim Browser build is available:',
      download: 'Download browser update',
      downloadStarted: 'The installer was handed to the Firefox download manager.',
      downloadFailure: 'The installer download could not be started. Check Firefox downloads and try again.',
      noRelease: 'No matching Windows x64 release was found yet. Please check the releases again later.',
      failure: 'The update check failed. Check your internet connection and try again.',
      repair: 'Repair / reinstall browser',
      repairText: 'Download the latest Windows installer, close Schleim Browser and run the installer over the existing installation. This reinstalls the browser files. This function does not intentionally delete your browser data.',
      uninstall: 'Uninstall',
      uninstallText: 'Opens Windows Apps settings. Select “Schleim Browser” there and choose “Uninstall”.',
      troubleshooting: 'Open Firefox diagnostics',
      current: 'Current build',
      latestBuild: 'Published build',
      updateHelp: 'The check compares your build number with the official Schleim Browser releases on GitHub.'
    },
    nl: {
      title: 'Schleim Browser · Onderhoud',
      description: 'Browserversie, updates en installatiebeheer.',
      installed: 'Geïnstalleerde versie',
      check: 'Controleren op browserupdates',
      checking: 'GitHub-releases controleren …',
      latest: 'Je gebruikt al de nieuwste gepubliceerde Schleim Browser-build.',
      available: 'Er is een nieuwere Schleim Browser-build beschikbaar:',
      download: 'Browserupdate downloaden',
      downloadStarted: 'Het installatieprogramma is aan Firefox Downloadbeheer overgedragen.',
      downloadFailure: 'De download van het installatieprogramma kon niet worden gestart. Controleer Firefox-downloads en probeer het opnieuw.',
      noRelease: 'Er is nog geen overeenkomende Windows-x64-release gevonden. Controleer de releases later opnieuw.',
      failure: 'De updatecontrole is mislukt. Controleer je internetverbinding en probeer het opnieuw.',
      repair: 'Browser repareren / opnieuw installeren',
      repairText: 'Download het nieuwste Windows-installatieprogramma, sluit Schleim Browser en voer het installatieprogramma uit over de bestaande installatie. Hiermee worden de browserbestanden opnieuw geïnstalleerd. Deze functie verwijdert je browsergegevens niet opzettelijk.',
      uninstall: 'Verwijderen',
      uninstallText: 'Opent de Windows-appinstellingen. Selecteer daar “Schleim Browser” en kies “Verwijderen”.',
      troubleshooting: 'Firefox-diagnose openen',
      current: 'Huidige build',
      latestBuild: 'Gepubliceerde build',
      updateHelp: 'De controle vergelijkt je buildnummer met de officiële Schleim Browser-releases op GitHub.'
    }
  };

  const runtime = () => globalThis.browser?.runtime || globalThis.chrome?.runtime;
  const language = () => {
    const value = String(document.body?.dataset?.language || document.documentElement?.lang || 'de').toLowerCase();
    return value.startsWith('en') ? 'en' : value.startsWith('nl') ? 'nl' : 'de';
  };
  const releaseBuildNumber = tag => {
    const match = String(tag || '').match(/^schleim-browser-windows-x64-build-(\d+)$/);
    return match ? Number(match[1]) : 0;
  };

  async function getBuildInfo(api) {
    const response = await fetch(api.getURL('browser-build-info.json'), {
      cache: 'no-store',
      credentials: 'omit'
    });
    if (!response.ok) throw new Error('build-info-' + response.status);
    const info = await response.json();
    if (!Number.isInteger(Number(info.build_number)) || Number(info.build_number) < 0) {
      throw new Error('invalid-build-info');
    }
    return info;
  }

  async function getLatestRelease() {
    const response = await fetch(RELEASES_API, {
      method: 'GET',
      cache: 'no-store',
      credentials: 'omit',
      headers: { Accept: 'application/vnd.github+json' }
    });
    if (!response.ok) throw new Error('github-' + response.status);
    const releases = await response.json();
    if (!Array.isArray(releases)) throw new Error('invalid-releases');

    const candidates = releases
      .filter(release => release && !release.draft && !release.prerelease && release.tag_name)
      .map(release => ({ release, build: releaseBuildNumber(release.tag_name) }))
      .filter(item => item.build > 0)
      .sort((left, right) => right.build - left.build);

    for (const item of candidates) {
      const assets = Array.isArray(item.release.assets) ? item.release.assets : [];
      const installer = assets.find(asset =>
        asset &&
        asset.name === 'Schleim-Browser-Windows-x64-Installer.exe' &&
        asset.state === 'uploaded' &&
        Number(asset.size) > 5 * 1024 * 1024 &&
        asset.content_type === 'application/octet-stream' &&
        /^https:\/\/github\.com\/Schnecke2007\/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck\/releases\/download\/schleim-browser-windows-x64-build-\d+\/Schleim-Browser-Windows-x64-Installer\.exe$/.test(String(asset.browser_download_url || ''))
      );
      if (installer) return { ...item, installer };
    }
    return null;
  }

  function mount(root) {
    if (!root || root.dataset.nativeMaintenanceMounted === 'true') return;
    const api = runtime();
    const manifest = api?.getManifest?.();
    const addonId = manifest?.browser_specific_settings?.gecko?.id;
    if (addonId !== ADDON_ID) {
      root.hidden = true;
      return;
    }

    root.dataset.nativeMaintenanceMounted = 'true';
    const text = COPY[language()];
    root.innerHTML = [
      '<section class="ssos-maintenance-card" aria-labelledby="ssosMaintenanceTitle">',
      '<div class="ssos-maintenance-heading"><div><p class="eyebrow">SCHNECKE SCHNECK</p>',
      '<h3 id="ssosMaintenanceTitle">' + text.title + '</h3><p>' + text.description + '</p></div>',
      '<span class="ssos-maintenance-mark" aria-hidden="true">🐌</span></div>',
      '<div class="ssos-maintenance-version" data-maintenance-version>' + text.installed + ': …</div>',
      '<div class="ssos-maintenance-actions">',
      '<button class="app-button" type="button" data-maintenance-check>' + text.check + '</button>',
      '<a class="app-button secondary" data-maintenance-update href="' + RELEASES_PAGE + '" target="_blank" rel="noopener noreferrer" hidden>' + text.download + '</a>',
      '</div>',
      '<p class="ssos-maintenance-status" data-maintenance-status role="status" aria-live="polite"></p>',
      '<p class="ssos-maintenance-help">' + text.updateHelp + '</p>',
      '<div class="ssos-maintenance-subsection"><h4>' + text.repair + '</h4><p>' + text.repairText + '</p>',
      '<a class="app-button secondary" data-maintenance-repair href="' + RELEASES_PAGE + '" target="_blank" rel="noopener noreferrer">' + text.repair + '</a></div>',
      '<div class="ssos-maintenance-subsection"><h4>' + text.uninstall + '</h4><p>' + text.uninstallText + '</p>',
      '<a class="app-button secondary" href="ms-settings:appsfeatures">' + text.uninstall + '</a></div>',
      '<div class="ssos-maintenance-footer"><a href="about:support">' + text.troubleshooting + '</a></div>',
      '</section>'
    ].join('');

    const versionLabel = root.querySelector('[data-maintenance-version]');
    const checkButton = root.querySelector('[data-maintenance-check]');
    const updateLink = root.querySelector('[data-maintenance-update]');
    const repairLink = root.querySelector('[data-maintenance-repair]');
    const status = root.querySelector('[data-maintenance-status]');
    let buildInfo = null;
    let currentInstallerUrl = null;

    const beginInstallerDownload = async event => {
      event.preventDefault();
      if (!currentInstallerUrl) {
        globalThis.browser?.tabs?.create?.({ url: RELEASES_PAGE });
        return;
      }

      const downloads = globalThis.browser?.downloads;
      if (!downloads || typeof downloads.download !== 'function') {
        status.textContent = text.downloadFailure;
        status.classList.add('is-error');
        return;
      }

      try {
        const parsed = new URL(currentInstallerUrl);
        if (parsed.protocol !== 'https:' ||
            parsed.hostname !== 'github.com' ||
            !/^\/Schnecke2007\/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck\/releases\/download\/schleim-browser-windows-x64-build-\d+\/Schleim-Browser-Windows-x64-Installer\.exe$/.test(parsed.pathname)) {
          throw new Error('Rejected non-release installer URL');
        }
        event.currentTarget.setAttribute('aria-busy', 'true');
        status.classList.remove('is-error');
        status.textContent = text.checking;
        const downloadId = await downloads.download({
          url: currentInstallerUrl,
          filename: 'Schleim-Browser-Windows-x64-Installer.exe',
          conflictAction: 'uniquify',
          saveAs: true
        });
        if (!Number.isInteger(downloadId) || downloadId < 0) {
          throw new Error('Firefox did not return a valid download ID');
        }
        status.textContent = text.downloadStarted;
        status.classList.add('is-success');
      } catch (error) {
        console.warn('[Schleim Browser maintenance] Installer download failed.', error);
        status.textContent = text.downloadFailure;
        status.classList.add('is-error');
      } finally {
        event.currentTarget.removeAttribute('aria-busy');
      }
    };

    const runCheck = async () => {
      if (!checkButton || !status || !updateLink || !repairLink) return;
      checkButton.disabled = true;
      updateLink.hidden = true;
      status.classList.remove('is-success', 'is-error');
      status.textContent = text.checking;
      try {
        if (!buildInfo) buildInfo = await getBuildInfo(api);
        const latest = await getLatestRelease();
        if (!latest) {
          status.textContent = text.noRelease;
          status.classList.add('is-error');
          currentInstallerUrl = null;
          repairLink.href = RELEASES_PAGE;
          return;
        }

        const installedBuild = Number(buildInfo.build_number);
        const remoteBuild = latest.build;
        currentInstallerUrl = latest.installer.browser_download_url;
        repairLink.href = currentInstallerUrl;

        let browserVersion = buildInfo.browser_version || 'Firefox';
        try {
          const info = await globalThis.browser?.runtime?.getBrowserInfo?.();
          browserVersion = info?.version || browserVersion;
        } catch {}

        versionLabel.textContent = text.installed + ': ' + browserVersion + ' · ' +
          text.current + ': ' + installedBuild;

        if (remoteBuild > installedBuild) {
          status.textContent = text.available + ' ' + remoteBuild + ' · ' +
            text.latestBuild + ': ' + remoteBuild;
          status.classList.add('is-success');
          updateLink.href = currentInstallerUrl;
          updateLink.hidden = false;
        } else {
          status.textContent = text.latest + ' · ' + text.latestBuild + ': ' + remoteBuild;
          status.classList.add('is-success');
        }
      } catch (error) {
        console.warn('[Schleim Browser maintenance]', error);
        status.textContent = text.failure;
        status.classList.add('is-error');
      } finally {
        if (versionLabel && buildInfo) {
          versionLabel.textContent = text.installed + ': ' +
            (buildInfo.browser_version || 'Firefox') + ' · ' +
            text.current + ': ' + buildInfo.build_number;
        }
        checkButton.disabled = false;
      }
    };

    checkButton?.addEventListener('click', runCheck);
    updateLink?.addEventListener('click', beginInstallerDownload);
    repairLink?.addEventListener('click', beginInstallerDownload);
    getBuildInfo(api).then(info => {
      buildInfo = info;
      if (versionLabel) {
        versionLabel.textContent = text.installed + ': ' +
          (info.browser_version || 'Firefox') + ' · ' +
          text.current + ': ' + info.build_number;
      }
    }).catch(error => {
      console.warn('[Schleim Browser maintenance] Could not read build metadata.', error);
    });
    runCheck();
  }

  function scan() {
    document.querySelectorAll('[data-schleim-browser-maintenance]').forEach(mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scan, { once: true });
  } else {
    scan();
  }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
})();