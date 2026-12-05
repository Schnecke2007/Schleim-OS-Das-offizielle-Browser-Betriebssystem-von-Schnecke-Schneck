'use strict';

const NATIVE_HOST = 'schleim-browser';

async function sendNative(payload) {
  const response = await browser.runtime.sendNativeMessage(NATIVE_HOST, payload);
  if (!response || response.ok !== true) {
    throw new Error(response?.error || 'Der Schleim Browser Native Host hat nicht geantwortet.');
  }
  return response;
}

browser.runtime.onMessage.addListener((message, sender) => {
  if (!message || typeof message !== 'object') return undefined;

  if (message.type === 'SSOS_VAULT_LIST') {
    const origin = sender.url ? new URL(sender.url).origin : '';
    if (!origin || !['http:', 'https:'].includes(new URL(sender.url).protocol)) {
      throw new Error('Der Passwortspeicher ist nur auf normalen HTTP- und HTTPS-Webseiten verfügbar.');
    }
    return sendNative({ action: 'passwords.list' }).then(result => ({
      items: (result.items || []).filter(item => item.origin === origin)
    }));
  }

  if (message.type === 'SSOS_VAULT_GET') {
    const origin = sender.url ? new URL(sender.url).origin : '';
    if (!origin || !['http:', 'https:'].includes(new URL(sender.url).protocol)) {
      throw new Error('Ungültige Webseite für den Passwortspeicher.');
    }
    return sendNative({ action: 'passwords.get', id: String(message.id || '') }).then(result => {
      if (result.item?.origin !== origin) throw new Error('Der gespeicherte Login gehört zu einer anderen Webseite.');
      return result.item;
    });
  }

  if (message.type === 'SSOS_VAULT_SAVE') {
    const origin = sender.url ? new URL(sender.url).origin : '';
    if (!origin || !['http:', 'https:'].includes(new URL(sender.url).protocol)) {
      throw new Error('Ungültige Webseite für den Passwortspeicher.');
    }
    const item = message.item || {};
    return sendNative({
      action: 'passwords.save',
      item: {
        origin,
        username: String(item.username || ''),
        password: String(item.password || '')
      }
    });
  }

  return undefined;
});
