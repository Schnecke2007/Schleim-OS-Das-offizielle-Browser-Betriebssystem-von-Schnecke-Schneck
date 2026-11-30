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

  function renderPanelContent(name, data) {
    const host = $('#panel-content');
    host.replaceChildren();
    $('#panel-title').textContent = ({
      bookmarks: 'Lesezeichen',
      history: 'Verlauf',
      downloads: 'Downloads',
      find: 'Auf Seite suchen',
      passwords: 'Passwortmanager',
      vpn: 'WireGuard VPN'
    })[name] || 'Browser';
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
    button.addEventListener('click', () => command(button.dataset.command));
  });
  $('#new-tab').addEventListener('click', () => command('new-tab'));
  $('#go').addEventListener('click', () => command('navigate', { value: $('#address').value }));
  $('#address').addEventListener('keydown', event => {
    if (event.key === 'Enter') $('#go').click();
  });

  $('#show-bookmarks').addEventListener('click', () => showPanel('bookmarks'));
  $('#show-history').addEventListener('click', () => showPanel('history'));
  $('#show-downloads').addEventListener('click', () => showPanel('downloads'));
  $('#show-passwords').addEventListener('click', () => showPanel('passwords'));
  $('#show-vpn').addEventListener('click', () => showPanel('vpn'));
  $('#open-account-dashboard').addEventListener('click', () => command('open-account'));
  $('#show-find').addEventListener('click', () => showPanel('find'));
  $('#show-print').addEventListener('click', () => command('print'));
  $('#save-pdf').addEventListener('click', () => command('save-pdf'));
  $('#save-bookmark').addEventListener('click', () => command('bookmark-current'));
  $('#switch-profile').addEventListener('click', () => command('profile-picker'));
  $('#close-panel').addEventListener('click', () => showPanel(null));

  api.onPasswords(items => { if (activePanel === 'passwords') renderPanelContent('passwords', items); });
  api.onVpnProfiles(items => { if (activePanel === 'vpn') renderPanelContent('vpn', items); });
  api.onTabsChanged(renderTabs);
  api.onProfileActive(profile => {
    $('#profile').textContent = profile.guest ? 'Gast' : profile.name;
    document.body.classList.toggle('guest-mode', !!profile.guest);
  });
  api.onActiveUrl(url => {
    if (document.activeElement !== $('#address')) $('#address').value = url || '';
  });
  api.onFocusAddress(() => { $('#address').focus(); $('#address').select(); });
  api.onBrowserData(data => {
    if (activePanel === 'bookmarks') renderPanelContent('bookmarks', data.bookmarks);
    if (activePanel === 'history') renderPanelContent('history', data.history);
  });
  api.onBookmarks(items => {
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
  });
  api.onBrowserError(report);
  api.onBrowserToast(message => {
    const toast = $('#toast');
    toast.textContent = message || '';
    toast.classList.add('visible');
    window.setTimeout(() => toast.classList.remove('visible'), 3200);
  });
}
