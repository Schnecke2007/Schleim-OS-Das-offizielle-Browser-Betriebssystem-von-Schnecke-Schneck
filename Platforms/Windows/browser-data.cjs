'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { safeHttpUrl } = require('./browser-utils.cjs');

const MAX_HISTORY = 500;
const MAX_BOOKMARKS = 1000;

class BrowserDataStore {
  constructor(baseDirectory, profileId, guest = false) {
    this.guest = guest;
    this.filePath = guest ? null : path.join(baseDirectory, profileId, 'browser-data-v1.json');
    this.state = { schemaVersion: 1, bookmarks: [], history: [], tabs: [] };
    this.load();
  }

  load() {
    if (!this.filePath) return;
    try {
      const loaded = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
      if (loaded && loaded.schemaVersion === 1) {
        this.state.bookmarks = Array.isArray(loaded.bookmarks) ? loaded.bookmarks.slice(0, MAX_BOOKMARKS) : [];
        this.state.history = Array.isArray(loaded.history) ? loaded.history.slice(0, MAX_HISTORY) : [];
        this.state.tabs = Array.isArray(loaded.tabs) ? loaded.tabs.slice(0, 20) : [];
      }
    } catch (error) {
      if (error.code !== 'ENOENT') {
        // Keep a clean in-memory store if the local JSON file is malformed.
        this.state = { schemaVersion: 1, bookmarks: [], history: [], tabs: [] };
      }
    }
  }

  persist() {
    if (!this.filePath || this.guest) return;
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    const temporary = this.filePath + '.tmp';
    fs.writeFileSync(temporary, JSON.stringify(this.state, null, 2), { mode: 0o600 });
    fs.renameSync(temporary, this.filePath);
  }

  getBookmarks() {
    return this.state.bookmarks.slice();
  }

  addBookmark(urlValue, titleValue = '') {
    const url = safeHttpUrl(urlValue);
    if (!url) throw new Error('Nur HTTP- und HTTPS-Adressen können gespeichert werden.');
    const existing = this.state.bookmarks.find(item => item.url === url);
    if (existing) {
      existing.title = String(titleValue || existing.title || url).slice(0, 300);
      existing.updatedAt = new Date().toISOString();
    } else {
      this.state.bookmarks.unshift({
        id: require('node:crypto').randomUUID(),
        url,
        title: String(titleValue || url).slice(0, 300),
        createdAt: new Date().toISOString()
      });
    }
    this.state.bookmarks = this.state.bookmarks.slice(0, MAX_BOOKMARKS);
    this.persist();
    return this.getBookmarks();
  }

  removeBookmark(id) {
    this.state.bookmarks = this.state.bookmarks.filter(item => item.id !== id);
    this.persist();
    return this.getBookmarks();
  }

  addHistory(urlValue, titleValue = '') {
    const url = safeHttpUrl(urlValue);
    if (!url) return this.getHistory();
    this.state.history = this.state.history.filter(item => item.url !== url);
    this.state.history.unshift({
      id: require('node:crypto').randomUUID(),
      url,
      title: String(titleValue || url).slice(0, 300),
      visitedAt: new Date().toISOString()
    });
    this.state.history = this.state.history.slice(0, MAX_HISTORY);
    this.persist();
    return this.getHistory();
  }

  getHistory() {
    return this.state.history.slice();
  }

  clearHistory() {
    this.state.history = [];
    this.persist();
    return [];
  }

  replaceData(data = {}) {
    const bookmarks = Array.isArray(data.bookmarks) ? data.bookmarks : [];
    const history = Array.isArray(data.history) ? data.history : [];
    const tabs = Array.isArray(data.tabs) ? data.tabs : [];
    this.state.bookmarks = bookmarks.slice(0, MAX_BOOKMARKS).flatMap(item => {
      if (!item || typeof item !== 'object') return [];
      const url = safeHttpUrl(item.url);
      if (!url) return [];
      return [{
        id: String(item.id || require('node:crypto').randomUUID()),
        url,
        title: String(item.title || url).slice(0, 300),
        createdAt: String(item.createdAt || item.created_at || new Date().toISOString())
      }];
    });
    this.state.history = history.slice(0, MAX_HISTORY).flatMap(item => {
      if (!item || typeof item !== 'object') return [];
      const url = safeHttpUrl(item.url);
      if (!url) return [];
      return [{
        id: String(item.id || require('node:crypto').randomUUID()),
        url,
        title: String(item.title || url).slice(0, 300),
        visitedAt: String(item.visitedAt || item.visited_at || new Date().toISOString())
      }];
    });
    this.state.tabs = tabs.slice(0, 20).flatMap(item => {
      if (!item || typeof item !== 'object') return [];
      const url = safeHttpUrl(item.url);
      return url ? [{ ...item, url }] : [];
    });
    this.persist();
    return { bookmarks: this.getBookmarks(), history: this.getHistory(), tabs: this.getTabs() };
  }

  getTabs() {
    return this.state.tabs.slice();
  }

  saveTabs(tabs) {
    this.state.tabs = Array.isArray(tabs)
      ? tabs.slice(0, 20).flatMap(item => {
          if (!item || typeof item !== 'object') return [];
          const url = safeHttpUrl(item.url);
          return url ? [{ ...item, url }] : [];
        })
      : [];
    this.persist();
    return this.getTabs();
  }
}

module.exports = { BrowserDataStore, MAX_HISTORY, MAX_BOOKMARKS };
