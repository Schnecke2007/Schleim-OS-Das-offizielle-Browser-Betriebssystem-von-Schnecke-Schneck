(() => {
  'use strict';
  const button = document.getElementById('open-account');
  if (!button) return;
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      const runtime = globalThis.browser?.runtime || globalThis.chrome?.runtime;
      const tabs = globalThis.browser?.tabs || globalThis.chrome?.tabs;
      if (!runtime?.getURL || !tabs?.create) throw new Error('Firefox tab API is unavailable.');
      const url = runtime.getURL('pages/newtab.html?desktopOpenAccount=1');
      await tabs.create({ url, active: true });
      window.close();
    } catch (error) {
      console.error('[Schleim Browser] Could not open Schleim account panel:', error);
      button.disabled = false;
      button.textContent = 'Konto konnte nicht geöffnet werden';
    }
  });
})();