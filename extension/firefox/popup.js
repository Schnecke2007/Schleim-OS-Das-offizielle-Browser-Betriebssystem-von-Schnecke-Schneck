'use strict';

document.getElementById('manage').addEventListener('click', () => {
  browser.runtime.openOptionsPage();
  window.close();
});
document.getElementById('account').addEventListener('click', () => {
  browser.tabs.create({ url: browser.runtime.getURL('firefox/options.html#account') });
  window.close();
});
document.getElementById('addons').addEventListener('click', () => {
  browser.tabs.create({ url: 'about:addons' });
  window.close();
});
