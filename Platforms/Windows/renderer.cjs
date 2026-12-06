'use strict';

const api = window.schleimDesktop;
const $ = selector => document.querySelector(selector);
const report = message => {
  const node = $('#error');
  if (node) node.textContent = message || '';
  else console.error(message);
};

if ($('#profiles')) {
  async function renderProfiles() {
    const profiles = await api.listProfiles();
    const host = $('#profiles');
    host.replaceChildren();
    if (!profiles.length) {
      const empty = document.createElement('section');
      empty.className = 'card';
      const title = document.createElement('b');
      title.textContent = 'Noch keine Profile angelegt';
      const description = document.createElement('p');
      description.className = 'muted';
      description.textContent = 'Erstelle dein erstes Profil oder starte als Gast.';
      empty.append(title, description);
      host.append(empty);
      return;
    }
    profiles.forEach(profile => {
      const row = document.createElement('section');
      row.className = 'card profile';
      const details = document.createElement('div');
      const name = document.createElement('b');
      name.textContent = profile.name;
      const description = document.createElement('p');
      description.className = 'muted';
      description.textContent = 'Eigenes Browserprofil mit separaten Website-Daten';
      details.append(name, description);
      const actions = document.createElement('div');
      actions.className = 'profile-actions';
      const open = document.createElement('button');
      open.type = 'button';
      open.textContent = 'Öffnen';
      open.addEventListener('click', async () => {
        try { await api.openProfile(profile.id); } catch (error) { report(error.message); }
      });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'secondary';
      remove.textContent = 'Löschen';
      remove.addEventListener('click', async () => {
        try { await api.deleteProfile(profile.id); await renderProfiles(); }
        catch (error) { report(error.message); }
      });
      actions.append(open, remove);
      row.append(details, actions);
      host.append(row);
    });
  }

  $('#create').addEventListener('click', async () => {
    try {
      const profiles = await api.createProfile($('#profileName').value);
      $('#profileName').value = '';
      await renderProfiles();
      if (profiles.length === 1) await api.openProfile(profiles[0].id);
    } catch (error) {
      report(error.message);
    }
  });
  $('#profileName').addEventListener('keydown', event => {
    if (event.key === 'Enter') $('#create').click();
  });
  $('#guest').addEventListener('click', async () => {
    try { await api.startGuest(); } catch (error) { report(error.message); }
  });
  $('#account').addEventListener('click', async () => {
    try { await api.openAccount(); } catch (error) { report(error.message); }
  });
  renderProfiles().catch(error => report(error.message));
} else {
  const tabsNode = $('#tabs');
  const panel = $('#tool-panel');
  let activePanel = null;
  let latestDownloads = [];

  const command = (type, extra = {}) => api.sendBrowserCommand({ type, ...extra });
  const createActionButton = (label, action, className = '') => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.addEventListener('click', action);
    return button;
  };

  function renderTabs(tabs) {
    tabsNode.querySelectorAll('.tab').forEach(node => node.remove());
    const active = tabs.find(tab => tab.active);
    if (active && active.url && document.activeElement !== $('#address')) {
      $('#address').value = active.url;
    }
    tabs.forEach(tab => {
      const item = document.createElement('div');
      item.className = 'tab' + (tab.active ? ' active' : '');
      item.dataset.tabId = tab.id;
      const title = document.createElement('button');
      title.type = 'button';
      title.className = 'tab-select';
      title.textContent = tab.title || 'Neuer Tab';
      title.title = tab.url || '';
      title.addEventListener('click', () => command('switch-tab', { id: tab.id }));
      const close = createActionButton('×', () => command('close-tab', { id: tab.id }), 'tab-close');
      close.setAttribute('aria-label', 'Tab schließen');
      item.append(title, close);
      tabsNode.insertBefore(item, $('#new-tab'));
    });
  }

  function showPanel(name) {
    activePanel = name;
    panel.hidden = !name;
    panel.dataset.panel = name || '';
    command(name ? 'show-panel' : 'close-panel', name ? { panel: name } : {});
    if (name === 'find') $('#find-query').focus();
    if (name === 'settings') renderPanelContent('settings');
    if (name === 'extensions') api.listExtensions().then(renderExtensionPanel).catch(error => report(error.message));
    if (name === 'cloud') api.getCloudStatus().then(renderCloudPanel).catch(error => report(error.message));
  }

  function addPanelRow(container, titleValue, subtitleValue, action, secondaryAction) {
    const row = document.createElement('div');
    row.className = 'panel-row';
    const details = document.createElement('div');
    details.className = 'panel-row-details';
    const title = document.createElement('b');
    title.textContent = titleValue || '(Ohne Titel)';
    const subtitle = document.createElement('small');
    subtitle.textContent = subtitleValue || '';
    details.append(title, subtitle);
    const open = createActionButton('Öffnen', action, 'small-button');
    row.append(details, open);
    if (secondaryAction) row.append(createActionButton('×', secondaryAction, 'small-button secondary'));
    container.append(row);
  }


  function renderBookmarkBar(items) {
    const host = $('#bookmark-items');
    if (!host) return;
    host.replaceChildren();
    (Array.isArray(items) ? items : []).slice(0, 8).forEach(item => {
      const button = createActionButton(item.title || item.url, () => command('open-url', { url: item.url }), 'bookmark-chip');
      button.title = item.url || '';
      host.append(button);
    });
  }

  async function renderExtensionPanel(items) {
    const host = $('#panel-content');
    host.replaceChildren();
    $('#panel-title').textContent = 'Chromium Add-on Store';

    const entries = Array.isArray(items) ? items : [];
    let catalog;
    try {
      catalog = await api.getExtensionStoreCatalog();
    } catch (error) {
      report(error.message || 'Der Add-on-Katalog konnte nicht geladen werden.');
      catalog = { categories: [] };
    }

    const tabs = document.createElement('div');
    tabs.className = 'extension-tabs';
    const storePane = document.createElement('div');
    storePane.className = 'extension-view';
    const installedPane = document.createElement('div');
    installedPane.className = 'extension-view';
    installedPane.hidden = true;

    const storeTab = createActionButton('Store entdecken', () => showPane('store'), 'small-button');
    const installedTab = createActionButton('Installiert (' + entries.length + ')', () => showPane('installed'), 'small-button secondary');
    tabs.append(storeTab, installedTab);
    host.append(tabs, storePane, installedPane);

    function showPane(name) {
      const storeActive = name === 'store';
      storePane.hidden = !storeActive;
      installedPane.hidden = storeActive;
      storeTab.className = storeActive ? 'small-button' : 'small-button secondary';
      installedTab.className = storeActive ? 'small-button secondary' : 'small-button';
      if (!storeActive) renderInstalled();
    }

    const intro = document.createElement('p');
    intro.className = 'muted';
    intro.textContent = 'Entdecke Erweiterungen im offiziellen Chrome Web Store. Du kannst kompatible Add-ons als ZIP oder aus einem entpackten Ordner in dein aktuelles Schleim-Profil installieren.';
    storePane.append(intro);

    const searchRow = document.createElement('div');
    searchRow.className = 'extension-search';
    const search = document.createElement('input');
    search.type = 'search';
    search.className = 'extension-search-input';
    search.placeholder = 'Erweiterungen suchen …';
    search.setAttribute('aria-label', 'Chrome-Erweiterungen suchen');
    const searchButton = createActionButton('Suchen', () => api.searchExtensionStore(search.value).catch(error => report(error.message)), 'small-button');
    search.addEventListener('keydown', event => {
      if (event.key === 'Enter') searchButton.click();
    });
    searchRow.append(search, searchButton);
    storePane.append(searchRow);

    const storeActions = document.createElement('div');
    storeActions.className = 'panel-actions';
    storeActions.append(
      createActionButton('Chrome Web Store öffnen', () => api.searchExtensionStore('').catch(error => report(error.message)), 'small-button'),
      createActionButton('ZIP installieren', async () => {
        try {
          const updated = await api.installExtensionZip();
          await renderExtensionPanel(updated);
          showPane('installed');
        } catch (error) { report(error.message); }
      }, 'small-button'),
      createActionButton('Ordner installieren', async () => {
        try {
          const updated = await api.installExtension();
          await renderExtensionPanel(updated);
          showPane('installed');
        } catch (error) { report(error.message); }
      }, 'small-button secondary')
    );
    storePane.append(storeActions);

    const categoryHeading = document.createElement('b');
    categoryHeading.textContent = 'Kategorien';
    storePane.append(categoryHeading);
    const categoryGrid = document.createElement('div');
    categoryGrid.className = 'extension-store-grid';
    for (const category of (Array.isArray(catalog.categories) ? catalog.categories : [])) {
      const card = document.createElement('section');
      card.className = 'extension-store-card';
      const title = document.createElement('b');
      title.textContent = (category.icon ? category.icon + ' ' : '') + (category.name || category.id || 'Kategorie');
      const description = document.createElement('p');
      description.className = 'muted';
      description.textContent = category.description || '';
      const open = createActionButton('Ansehen', () => api.searchExtensionStore(category.search || category.name || '').catch(error => report(error.message)), 'small-button secondary');
      card.append(title, description, open);
      categoryGrid.append(card);
    }
    storePane.append(categoryGrid);

    const note = document.createElement('p');
    note.className = 'muted extension-store-note';
    note.textContent = 'Hinweis: Der Chrome Web Store lässt sich durchsuchen. Electron kann aber nicht den Chrome-Installationsdialog verwenden und lädt nur entpackte Erweiterungen mit einem Teil der Chrome-APIs. Deshalb werden hier ZIP-Pakete und Erweiterungsordner installiert; CRX-Dateien und nicht unterstützte APIs sind nicht kompatibel.';
    storePane.append(note);

    function renderInstalled() {
      installedPane.replaceChildren();
      const heading = document.createElement('div');
      heading.className = 'extension-installed-heading';
      const count = document.createElement('b');
      count.textContent = entries.length + (entries.length === 1 ? ' installierte Erweiterung' : ' installierte Erweiterungen');
      const refresh = createActionButton('Aktualisieren', async () => {
        try { await renderExtensionPanel(await api.listExtensions()); }
        catch (error) { report(error.message); }
      }, 'small-button secondary');
      heading.append(count, refresh);
      installedPane.append(heading);
      if (!entries.length) {
        const empty = document.createElement('p');
        empty.className = 'muted';
        empty.textContent = 'In diesem Profil sind noch keine zusätzlichen Erweiterungen installiert.';
        installedPane.append(empty);
        return;
      }
      for (const item of entries) {
        const row = document.createElement('div');
        row.className = 'panel-row extension-installed-row';
        const details = document.createElement('div');
        details.className = 'panel-row-details';
        const title = document.createElement('b');
        title.textContent = item.name || 'Erweiterung';
        const subtitle = document.createElement('small');
        subtitle.textContent = 'Version ' + (item.version || '—') + ' · Manifest V' + (item.manifestVersion || '—') +
          (item.lastError ? ' · ' + item.lastError : '');
        details.append(title, subtitle);
        const toggle = createActionButton(item.enabled ? 'Deaktivieren' : 'Aktivieren', async () => {
          try {
            const updated = await api.toggleExtension(item.id, !item.enabled);
            await renderExtensionPanel(updated);
            showPane('installed');
          } catch (error) { report(error.message); }
        }, 'small-button');
        const remove = createActionButton('Entfernen', async () => {
          try {
            const updated = await api.removeExtension(item.id);
            await renderExtensionPanel(updated);
            showPane('installed');
          } catch (error) { report(error.message); }
        }, 'small-button secondary');
        row.append(details, toggle, remove);
        installedPane.append(row);
      }
    }

    showPane('store');
  }

async function beginCloudLogin() {
    try {
      const flow = await api.beginCloudLogin();
      const host = $('#panel-content');
      host.replaceChildren();
      const heading = document.createElement('b');
      heading.textContent = 'GitHub-Geräteanmeldung';
      const code = document.createElement('p');
      code.className = 'cloud-code';
      code.textContent = flow.userCode;
      code.style.cssText = 'font-size:24px;letter-spacing:.18em;font-weight:800;color:#f5ddb3;margin:3px 0';
      const detail = document.createElement('p');
      detail.className = 'muted';
      detail.textContent = 'Öffne GitHub, gib den oben angezeigten Code ein und bestätige den Zugriff auf Schleim OS Account.';
      const buttons = document.createElement('div');
      buttons.className = 'panel-actions';
      buttons.append(
        createActionButton('GitHub öffnen', () => command('open-url', { url: flow.verificationUri }), 'small-button'),
        createActionButton('Code kopieren', () => {
          if (navigator.clipboard?.writeText) navigator.clipboard.writeText(flow.userCode).then(() => toast('Gerätecode kopiert.')).catch(() => report('Code konnte nicht kopiert werden.'));
        }, 'small-button secondary')
      );
      const status = document.createElement('p');
      status.className = 'muted';
      status.textContent = 'Warte auf Bestätigung bei GitHub …';
      host.append(heading, code, detail, buttons, status);
      const expiresAt = Number(flow.expiresAt) || (Date.now() + 15 * 60 * 1000);
      const interval = Math.max(5, Number(flow.intervalSeconds) || 5) * 1000;
      while (Date.now() < expiresAt && activePanel === 'cloud') {
        await new Promise(resolve => window.setTimeout(resolve, interval));
        const result = await api.pollCloudLogin();
        if (!result.pending) {
          toast('Schleim-Konto erfolgreich verbunden.');
          renderCloudPanel(await api.getCloudStatus());
          return;
        }
        status.textContent = 'Noch keine Bestätigung. GitHub wird erneut geprüft …';
      }
      if (activePanel === 'cloud') {
        report('Der Gerätecode ist abgelaufen. Starte die Anmeldung erneut.');
        renderCloudPanel(await api.getCloudStatus());
      }
    } catch (error) {
      report(error.message);
      if (activePanel === 'cloud') {
        try { renderCloudPanel(await api.getCloudStatus()); } catch {}
      }
    }
  }

  function renderCloudPanel(status) {
    const host = $('#panel-content');
    host.replaceChildren();
    $('#panel-title').textContent = 'Schleim Cloud';
    if (!status || !status.account) {
      const note = document.createElement('p');
      note.className = 'muted';
      note.textContent = 'Verbinde dein GitHub-Konto mit dem privaten Repository schleim-os-cloud. Der Windows-Browser verwendet dasselbe verschlüsselte Profilformat wie die Android-App.';
      const login = createActionButton('Mit GitHub verbinden', beginCloudLogin, 'small-button');
      host.append(note, login);
      return;
    }
    const account = status.account;
    const summary = document.createElement('div');
    summary.className = 'panel-row';
    const details = document.createElement('div');
    details.className = 'panel-row-details';
    const title = document.createElement('b');
    title.textContent = account.name || account.login;
    const subtitle = document.createElement('small');
    subtitle.textContent = account.repository + (account.lastBackupAt ? ' · Letzte Sicherung: ' + new Date(account.lastBackupAt).toLocaleString() : ' · Noch keine Sicherung');
    details.append(title, subtitle);
    summary.append(details);
    host.append(summary);
    if (!status.hasPassphrase) {
      const note = document.createElement('p');
      note.className = 'muted';
      note.textContent = 'Lege ein mindestens 12 Zeichen langes Backup-Passwort fest. Verwende auf Android und Windows dasselbe Passwort. Es wird lokal verschlüsselt gespeichert und nicht an GitHub übertragen.';
      const input = document.createElement('input');
      input.className = 'cloud-passphrase';
      input.type = 'password';
      input.minLength = 12;
      input.autocomplete = 'new-password';
      input.placeholder = 'Schleim-Cloud-Passwort (mind. 12 Zeichen)';
      const save = createActionButton('Passwort sicher speichern', async () => {
        try {
          await api.setCloudPassphrase(input.value);
          input.value = '';
          toast('Cloud-Passwort lokal verschlüsselt gespeichert.');
          renderCloudPanel(await api.getCloudStatus());
        } catch (error) { report(error.message); }
      }, 'small-button');
      host.append(note, input, save);
    } else {
      const note = document.createElement('p');
      note.className = 'muted';
      note.textContent = 'Das Backup-Passwort ist auf diesem Windows-Profil verschlüsselt gespeichert. Die Cloud-Sicherung wird vor dem Upload mit AES-256-GCM verschlüsselt.';
      const actions = document.createElement('div');
      actions.className = 'panel-actions';
      actions.append(
        createActionButton('Jetzt in der Cloud sichern', async () => {
          try {
            const result = await api.backupCloud();
            toast('Browser-Profil verschlüsselt synchronisiert (' + Math.round(result.bytes / 1024) + ' KB).');
            renderCloudPanel(await api.getCloudStatus());
          } catch (error) { report(error.message); }
        }, 'small-button'),
        createActionButton('Cloud-Backup wiederherstellen', async () => {
          if (!window.confirm('Das aktuelle Windows-Browserprofil wird durch die Cloud-Sicherung ersetzt. Fortfahren?')) return;
          try {
            const result = await api.restoreCloud();
            toast('Wiederhergestellt: ' + result.bookmarks + ' Lesezeichen, ' + result.history + ' Verlaufseinträge, ' + result.passwords + ' Passwörter.');
            renderCloudPanel(await api.getCloudStatus());
          } catch (error) { report(error.message); }
        }, 'small-button'),
        createActionButton('WireGuard-Profile abgleichen', async () => {
          try {
            const result = await api.syncCloudVpn();
            toast('VPN-Cloud: ' + result.downloaded + ' geladen · ' + result.uploaded + ' hochgeladen' +
              (result.conflicts ? ' · ' + result.conflicts + ' Konflikte ausgelassen' : ''));
            if (activePanel === 'vpn') api.listVpnProfiles().then(items => renderPanelContent('vpn', items));
          } catch (error) { report(error.message); }
        }, 'small-button secondary')
      );
      host.append(note, actions);
    }
    const signOut = createActionButton('GitHub-Konto trennen', async () => {
      try {
        await api.signOutCloud();
        renderCloudPanel(await api.getCloudStatus());
      } catch (error) { report(error.message); }
    }, 'small-button secondary');
    host.append(signOut);
  }

  function renderPanelContent(name, data) {
    const host = $('#panel-content');
    host.replaceChildren();
    $('#panel-title').textContent = ({
      bookmarks: 'Lesezeichen',
      history: 'Verlauf',
      downloads: 'Downloads',
      find: 'Auf Seite suchen',
      passwords: 'Passwortmanager',
      vpn: 'WireGuard VPN',
      extensions: 'Erweiterungen',
      settings: 'Einstellungen',
      cloud: 'Schleim Cloud'
    })[name] || 'Browser';
    if (name === 'settings') {
      const note = document.createElement('p');
      note.className = 'muted';
      note.textContent = 'Windows-Browseroptionen. Die Android-spezifische DNS-over-HTTPS-Konfiguration und die Android-Rolle als Standardbrowser werden hier durch Windows-Netzwerk- und App-Einstellungen ersetzt.';
      const actions = document.createElement('div');
      actions.className = 'panel-actions';
      actions.append(
        createActionButton('Desktop-/Mobile-Ansicht wechseln', () => command('toggle-desktop-mode'), 'small-button'),
        createActionButton('Benachrichtigung testen', () => command('test-notification'), 'small-button'),
        createActionButton('Windows-Standardbrowser wählen', () => command('open-default-browser-settings'), 'small-button'),
        createActionButton('Nach Updates suchen', () => command('check-for-updates'), 'small-button')
      );
      host.append(note, actions);
      return;
    }
    if (name === 'extensions') { renderExtensionPanel(data); return; }
    if (name === 'cloud') { renderCloudPanel(data); return; }
    if (name === 'find') {
      const input = document.createElement('input');
      input.id = 'find-query';
      input.type = 'search';
      input.placeholder = 'Text auf dieser Seite suchen';
      const find = createActionButton('Suchen', () => command('find-next', { value: input.value }), 'small-button');
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter') command('find-next', { value: input.value });
      });
      host.append(input, find);
      return;
    }
    if (name === 'passwords') {
      const form = document.createElement('form');
      form.className = 'panel-actions';
      const origin = document.createElement('input');
      origin.type = 'url';
      origin.required = true;
      origin.placeholder = 'https://website.example';
      origin.setAttribute('aria-label', 'Webseite');
      origin.style.minWidth = '220px';
      origin.style.height = '32px';
      origin.style.padding = '0 9px';
      origin.style.borderRadius = '8px';
      origin.style.background = '#422c1e';
      origin.style.color = '#fff';
      origin.style.border = '1px solid #694c34';
      const username = document.createElement('input');
      username.required = true;
      username.autocomplete = 'username';
      username.placeholder = 'Benutzername';
      username.setAttribute('aria-label', 'Benutzername');
      username.style.cssText = origin.style.cssText;
      const password = document.createElement('input');
      password.type = 'password';
      password.required = true;
      password.autocomplete = 'new-password';
      password.placeholder = 'Passwort';
      password.setAttribute('aria-label', 'Passwort');
      password.style.cssText = origin.style.cssText;
      const save = createActionButton('Sicher speichern', () => {}, 'small-button');
      save.type = 'submit';
      form.append(origin, username, password, save);
      form.addEventListener('submit', async event => {
        event.preventDefault();
        try {
          await api.savePassword({ origin: origin.value, username: username.value, password: password.value });
          password.value = '';
          renderPanelContent('passwords', await api.listPasswords());
        } catch (error) { report(error.message); }
      });
      const note = document.createElement('p');
      note.className = 'muted';
      note.textContent = 'Passwörter werden profilgetrennt mit Windows-sicherer Verschlüsselung gespeichert. Speichere nur nach eigener Bestätigung.';
      host.append(form, note);
      const entries = Array.isArray(data) ? data : [];
      if (!entries.length) {
        const empty = document.createElement('p');
        empty.className = 'muted';
        empty.textContent = 'Noch keine Logins gespeichert.';
        host.append(empty);
        return;
      }
      entries.forEach(entry => {
        const row = document.createElement('div');
        row.className = 'panel-row';
        const details = document.createElement('div');
        details.className = 'panel-row-details';
        const title = document.createElement('b');
        title.textContent = entry.origin;
        const subtitle = document.createElement('small');
        subtitle.textContent = entry.username;
        details.append(title, subtitle);
        const reveal = createActionButton('Anzeigen', async () => {
          try {
            const item = await api.getPassword(entry.id);
            subtitle.textContent = item.username + ' · ' + item.password;
          } catch (error) { report(error.message); }
        }, 'small-button');
        const copy = createActionButton('Kopieren', async () => {
          try { await api.copyPassword(entry.id); toast('Passwort in Zwischenablage kopiert.'); }
          catch (error) { report(error.message); }
        }, 'small-button');
        const remove = createActionButton('Löschen', async () => {
          try {
            await api.removePassword(entry.id);
            renderPanelContent('passwords', await api.listPasswords());
          } catch (error) { report(error.message); }
        }, 'small-button secondary');
        row.append(details, reveal, copy, remove);
        host.append(row);
      });
      return;
    }
    if (name === 'vpn') {
      const importButton = createActionButton('WireGuard .conf importieren', async () => {
        try { renderPanelContent('vpn', await api.importVpnProfile()); }
        catch (error) { report(error.message); }
      }, 'small-button');
      const note = document.createElement('p');
      note.className = 'muted';
      note.textContent = 'Profile werden verschlüsselt gespeichert. WireGuard für Windows muss installiert sein. Aktivierung benötigt gegebenenfalls Administratorrechte und kann den Verkehr entsprechend AllowedIPs systemweit routen (kein Android-App-Split-Tunnel).';
      host.append(importButton, note);
      const entries = Array.isArray(data) ? data : [];
      if (!entries.length) {
        const empty = document.createElement('p');
        empty.className = 'muted';
        empty.textContent = 'Noch keine VPN-Profile importiert.';
        host.append(empty);
        return;
      }
      entries.forEach(entry => {
        const row = document.createElement('div');
        row.className = 'panel-row';
        const details = document.createElement('div');
        details.className = 'panel-row-details';
        const title = document.createElement('b');
        title.textContent = entry.name;
        const subtitle = document.createElement('small');
        subtitle.textContent = 'WireGuard-Tunnel · verschlüsselt gespeichert';
        details.append(title, subtitle);
        const connect = createActionButton('Verbinden', async () => {
          try { await api.connectVpnProfile(entry.id); renderPanelContent('vpn', await api.listVpnProfiles()); toast('WireGuard-Verbindung angefordert.'); }
          catch (error) { report(error.message); }
        }, 'small-button');
        const disconnect = createActionButton('Trennen', async () => {
          try { await api.disconnectVpnProfile(entry.id); renderPanelContent('vpn', await api.listVpnProfiles()); toast('WireGuard-Tunnel beendet.'); }
          catch (error) { report(error.message); }
        }, 'small-button');
        connect.hidden = entry.connected === true;
        disconnect.hidden = entry.connected !== true;
        const remove = createActionButton('Entfernen', async () => {
          try {
            await api.removeVpnProfile(entry.id);
            renderPanelContent('vpn', await api.listVpnProfiles());
          } catch (error) { report(error.message); }
        }, 'small-button secondary');
        row.append(details, connect, disconnect, remove);
        host.append(row);
      });
      return;
    }
    if (name === 'bookmarks') {
      const bookmarks = Array.isArray(data) ? data : [];
      if (!bookmarks.length) {
        const empty = document.createElement('p');
        empty.className = 'muted';
        empty.textContent = 'Noch keine Lesezeichen gespeichert. Mit Strg+D oder der Lesezeichen-Schaltfläche speicherst du die aktuelle Seite.';
        host.append(empty);
        return;
      }
      bookmarks.forEach(item => addPanelRow(host, item.title, item.url,
        () => command('open-url', { url: item.url }),
        () => command('bookmark-remove', { id: item.id })));
      return;
    }
    if (name === 'history') {
      const history = Array.isArray(data) ? data : [];
      const actions = document.createElement('div');
      actions.className = 'panel-actions';
      actions.append(createActionButton('Verlauf löschen', () => command('history-clear'), 'small-button secondary'));
      host.append(actions);
      if (!history.length) {
        const empty = document.createElement('p');
        empty.className = 'muted';
        empty.textContent = 'Der Verlauf ist leer.';
        host.append(empty);
        return;
      }
      history.forEach(item => addPanelRow(host, item.title, item.url,
        () => command('open-url', { url: item.url })));
      return;
    }
    if (name === 'downloads') {
      const downloads = Array.isArray(data) ? data : latestDownloads;
      const actions = document.createElement('div');
      actions.className = 'panel-actions';
      actions.append(createActionButton('Download-Ordner öffnen', () => command('download-show-folder'), 'small-button secondary'));
      host.append(actions);
      if (!downloads.length) {
        const empty = document.createElement('p');
        empty.className = 'muted';
        empty.textContent = 'Noch keine Downloads in dieser Sitzung.';
        host.append(empty);
        return;
      }
      downloads.slice().reverse().forEach(item => addPanelRow(
        item.filename || 'Download',
        item.state === 'completed' ? item.path : (item.state + ' · ' + (item.percent == null ? '—' : item.percent + '%')),
        () => item.path && command('download-open', { path: item.path })
      ));
    }
  }

  document.querySelectorAll('[data-command]').forEach(button => {
    button.addEventListener('click', () => {
      if (button.closest('#browser-menu-popup') && !menuPopup.hidden) {
        menuPopup.hidden = true;
        menuButton.setAttribute('aria-expanded', 'false');
        api.setMenuOpen(false);
      }
      command(button.dataset.command);
    });
  });
  $('#new-tab').addEventListener('click', () => command('new-tab'));
  $('#go').addEventListener('click', () => command('navigate', { value: $('#address').value }));
  $('#address').addEventListener('keydown', event => {
    if (event.key === 'Enter') $('#go').click();
  });

  $('#save-bookmark').addEventListener('click', () => command('bookmark-current'));
  $('#manage-bookmarks').addEventListener('click', () => showPanel('bookmarks'));
  $('#switch-profile').addEventListener('click', () => command(document.body.classList.contains('guest-mode') ? 'leave-guest' : 'profile-picker'));
  $('#close-panel').addEventListener('click', () => showPanel(null));
  const menuButton = $('#browser-menu-button');
  const menuPopup = $('#browser-menu-popup');
  menuButton.addEventListener('click', event => {
    event.stopPropagation();
    const opening = menuPopup.hidden;
    menuPopup.hidden = !opening;
    menuButton.setAttribute('aria-expanded', String(opening));
    api.setMenuOpen(opening);
  });
  document.querySelectorAll('#browser-menu-popup [data-panel]').forEach(button => {
    button.addEventListener('click', () => {
      showPanel(button.dataset.panel);
      menuPopup.hidden = true;
      menuButton.setAttribute('aria-expanded', 'false');
      api.setMenuOpen(false);
    });
  });
  document.addEventListener('click', event => {
    if (!menuPopup.hidden && !menuPopup.contains(event.target) && !menuButton.contains(event.target)) {
      menuPopup.hidden = true;
      menuButton.setAttribute('aria-expanded', 'false');
      api.setMenuOpen(false);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menuPopup.hidden) {
      menuPopup.hidden = true;
      menuButton.setAttribute('aria-expanded', 'false');
      api.setMenuOpen(false);
      menuButton.focus();
    }
  });

  api.onPasswords(items => { if (activePanel === 'passwords') renderPanelContent('passwords', items); });
  api.onVpnProfiles(items => { if (activePanel === 'vpn') renderPanelContent('vpn', items); });
  api.onExtensions(items => { if (activePanel === 'extensions') renderExtensionPanel(items); });
  api.onTabsChanged(renderTabs);
  api.onProfileActive(profile => {
    $('#profile').textContent = profile.guest ? 'Gast' : profile.name;
    document.body.classList.toggle('guest-mode', !!profile.guest);
    document.querySelectorAll('[data-regular-only]').forEach(node => { node.hidden = !!profile.guest; });
    document.querySelectorAll('[data-guest-only]').forEach(node => { node.hidden = !profile.guest; });
  });
  api.onActiveUrl(url => {
    if (document.activeElement !== $('#address')) $('#address').value = url || '';
  });
  api.onFocusAddress(() => { $('#address').focus(); $('#address').select(); });
  api.onBrowserData(data => {
    renderBookmarkBar(data.bookmarks);
    if (activePanel === 'bookmarks') renderPanelContent('bookmarks', data.bookmarks);
    if (activePanel === 'history') renderPanelContent('history', data.history);
  });
  api.onBookmarks(items => {
    renderBookmarkBar(items);
    if (activePanel === 'bookmarks') renderPanelContent('bookmarks', items);
  });
  api.onHistory(items => {
    if (activePanel === 'history') renderPanelContent('history', items);
  });
  api.onDownloads(items => {
    latestDownloads = Array.isArray(items) ? items : [];
    if (activePanel === 'downloads') renderPanelContent('downloads', latestDownloads);
  });
  api.onDownloadChanged(item => {
    latestDownloads = latestDownloads.filter(existing => existing.id !== item.id);
    latestDownloads.push(item);
    if (activePanel === 'downloads') renderPanelContent('downloads', latestDownloads);
  });
  api.onPanel(name => {
    activePanel = name;
    panel.hidden = !name;
    if (name === 'find') renderPanelContent('find');
    if (name === 'settings') renderPanelContent('settings');
    if (name === 'extensions') api.listExtensions().then(renderExtensionPanel).catch(error => report(error.message));
    if (name === 'cloud') api.getCloudStatus().then(renderCloudPanel).catch(error => report(error.message));
  });
  api.onBrowserError(report);
  api.onBrowserToast(message => {
    const toast = $('#toast');
    toast.textContent = message || '';
    toast.classList.add('visible');
    window.setTimeout(() => toast.classList.remove('visible'), 3200);
  });
}
