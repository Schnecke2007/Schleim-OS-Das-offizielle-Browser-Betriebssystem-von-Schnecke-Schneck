'use strict';

const { URL } = require('node:url');

function safeHttpUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (!url.hostname) return null;
    return url.href;
  } catch {
    return null;
  }
}

function normalizeAddressInput(value) {
  const input = String(value || '').trim();
  if (!input) return null;

  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(input)) {
    return safeHttpUrl(input);
  }

  const hostLike = /^(localhost|(?:\d{1,3}\.){3}\d{1,3}|\[[0-9a-f:]+\]|[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:[:/][^\s]*)?)$/i;
  if (hostLike.test(input)) return safeHttpUrl('https://' + input);

  return 'https://www.google.com/search?q=' + encodeURIComponent(input);
}

function cleanProfileName(value) {
  const name = String(value || '').trim().slice(0, 40);
  if (!name || /[\u0000-\u001f]/.test(name)) {
    throw new Error('Bitte gib einen gültigen Profilnamen ein.');
  }
  return name;
}

function findHttpUrlInArgs(args) {
  if (!Array.isArray(args)) return null;
  for (const value of args) {
    const url = safeHttpUrl(value);
    if (url) return url;
  }
  return null;
}

module.exports = { safeHttpUrl, normalizeAddressInput, cleanProfileName, findHttpUrlInArgs };
