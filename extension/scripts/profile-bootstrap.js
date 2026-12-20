(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const desktopId = params.get('desktopProfile');
  const desktopName = params.get('desktopName');
  const desktopGuest = params.get('desktopGuest') === '1';
  const desktopOpenAccount = params.get('desktopOpenAccount') === '1';
  async function getNativeProfile() {
    if (desktopId) return { profileId: desktopId, profileName: desktopName || (desktopGuest ? 'Gast' : 'Windows-Profil'), guest: desktopGuest, managed: true, desktop: true };
    try {
      const manifest = globalThis.browser?.runtime?.getManifest?.() || globalThis.chrome?.runtime?.getManifest?.();
      if (manifest?.browser_specific_settings?.gecko?.id === 'schleim-os-firefox@schneckeschneck.de') {
        return { managed: false, desktop: true, nativeFirefox: true };
      }
      if (globalThis.browser?.runtime?.sendNativeMessage) {
        const response = await browser.runtime.sendNativeMessage('browser', { action: 'profile.current' });
        if (response?.ok && response.profileId) return {
          profileId: response.profileId,
          profileName: response.profileName || 'Android-Profil',
          guest: !!response.guest,
          managed: true,
          desktop: false,
          nativeFirefox: response.nativeFirefox === true && response.passwordStorage === 'geckoview',
          nativeFenix: response.nativeFirefox === true && response.passwordStorage === 'geckoview'
        };
      }
    } catch {}
    return { managed: false, desktop: false };
  }
  function load(src) {
    return new Promise((resolve,reject) => {
      const script=document.createElement('script');
      script.src=src;script.async=false;
      script.onload=resolve;script.onerror=()=>reject(new Error('Schleim-OS-Modul konnte nicht geladen werden: '+src));
      document.body.appendChild(script);
    });
  }
  getNativeProfile().then(async profile => {
    window.SSOS_PROFILE_BOOTSTRAP=profile;
    // The native Firefox build generates this file from the repository's three AGB originals.
    // It is optional for the regular Chromium extension package.
    try { await load('../locales/official-terms.js'); }
    catch (error) { console.info('[Schleim OS] Bundled source AGB file is not present in this browser package.', error); }

    const scripts=[
      '../locales/legal-translations.js',
      '../scripts/profile-manager.js',
      '../scripts/app.js',
      '../scripts/personalization.js',
      '../scripts/update-center.js',
      '../scripts/native-browser-maintenance.js',
      '../scripts/schleim-account.js',
      '../scripts/schleim-photos-cloud.js',
      '../scripts/schleim-photo-ai.js',
      '../scripts/slime-store-admin.js'
    ];
    for (const src of scripts) await load(src);
    if (desktopOpenAccount) setTimeout(() => document.querySelector('#openProfile')?.click(), 350);
  }).catch(error => {
    const message=document.createElement('p');
    message.textContent=error.message||'Schleim OS konnte nicht gestartet werden.';
    message.style.cssText='position:fixed;inset:20px;z-index:20000;color:white;background:#251205;padding:24px';
    document.body.appendChild(message);
  });
})();
