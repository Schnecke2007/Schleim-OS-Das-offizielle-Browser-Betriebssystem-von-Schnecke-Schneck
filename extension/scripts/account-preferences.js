(() => {
  "use strict";

  // The page is loaded inside the native Firefox Preferences pane, but remains
  // a moz-extension page so the established GitHub Device Flow and WebExtension
  // storage APIs retain their normal security principal.
  window.SSOS_PROFILE_BOOTSTRAP = Object.freeze({
    managed: false,
    desktop: true,
    nativeFirefox: true
  });

  const browserLanguage = String(navigator.language || "de").toLowerCase();
  document.body.dataset.language = browserLanguage.startsWith("nl")
    ? "nl"
    : browserLanguage.startsWith("en")
      ? "en"
      : "de";
})();
