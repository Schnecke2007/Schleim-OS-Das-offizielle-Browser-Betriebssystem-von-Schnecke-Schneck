(() => {
  'use strict';

  // Firefox can open about:home for its first startup tab even though
  // chrome_url_overrides.newtab already points to Schleim OS. Route only
  // the initial startup window(s), never later user-created Home tabs.
  let startupRouting = false;
  let routingTimer = null;

  async function routeFirefoxHome(tabId, url) {
    if (!startupRouting || !/^about:(?:home|welcome)$/.test(String(url || ''))) return;
    try {
      const tab = await browser.tabs.get(tabId);
      if (tab.incognito) return;
      await browser.tabs.update(tabId, {
        url: browser.runtime.getURL('pages/newtab.html')
      });
    } catch (error) {
      console.warn('[Schleim Browser] Could not route startup tab to Schleim OS.', error);
    }
  }

  function beginStartupRouting() {
    startupRouting = true;
    if (routingTimer !== null) clearTimeout(routingTimer);
    routingTimer = setTimeout(() => {
      startupRouting = false;
      routingTimer = null;
    }, 15000);

    browser.tabs.query({}).then(tabs => {
      for (const tab of tabs) {
        routeFirefoxHome(tab.id, tab.url);
      }
    }).catch(error => {
      console.warn('[Schleim Browser] Startup tab inspection failed.', error);
    });
  }

  browser.runtime.onStartup.addListener(beginStartupRouting);
  browser.tabs.onCreated.addListener(tab => {
    routeFirefoxHome(tab.id, tab.url);
  });
  browser.runtime.onInstalled.addListener(details => {
    if (details.reason === 'install') beginStartupRouting();
  });
  browser.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.url) routeFirefoxHome(tabId, changeInfo.url);
    else if (tab?.url) routeFirefoxHome(tabId, tab.url);
  });
})();
