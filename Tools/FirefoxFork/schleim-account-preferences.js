/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */
"use strict";

const SCHLEIM_ACCOUNT_ADDON_ID = "schleim-os-firefox@schneckeschneck.de";
const SCHLEIM_ACCOUNT_PAGE = "pages/account-preferences.html";
const ACCOUNT_FRAME_ID = "schleimAccountFrame";
const ACCOUNT_ERROR_ID = "schleimAccountFrameError";

let addonManager = null;
let frameLookupStarted = false;

function showSchleimAccountError(message) {
  const errorNode = document.getElementById(ACCOUNT_ERROR_ID);
  if (!errorNode) {
    console.error("[Schleim Browser] " + message);
    return;
  }
  errorNode.hidden = false;
  errorNode.textContent = message;
}

async function loadSchleimAccountPage() {
  const frame = document.getElementById(ACCOUNT_FRAME_ID);
  if (!frame || frame.dataset.schleimAccountState) {
    return;
  }

  if (frameLookupStarted) {
    return;
  }
  frameLookupStarted = true;
  frame.dataset.schleimAccountState = "loading";

  try {
    if (!addonManager) {
      ({ AddonManager: addonManager } = ChromeUtils.importESModule(
        "resource://gre/modules/AddonManager.sys.mjs"
      ));
    }

    const addon = await addonManager.getAddonByID(SCHLEIM_ACCOUNT_ADDON_ID);
    if (!addon || !addon.isActive) {
      throw new Error("Das integrierte Schleim-OS-Add-on ist nicht aktiv.");
    }

    const pageUri = addon.getResourceURI(SCHLEIM_ACCOUNT_PAGE);
    const pageUrl = pageUri && pageUri.spec;
    if (typeof pageUrl !== "string" || !pageUrl.startsWith("moz-extension:")) {
      throw new Error("Die interne Schleim-Account-Seite konnte nicht aufgelöst werden.");
    }

    frame.setAttribute("src", pageUrl);
    frame.dataset.schleimAccountState = "loaded";
  } catch (error) {
    frame.dataset.schleimAccountState = "failed";
    console.error("[Schleim Browser] Could not load the native account preferences page.", error);
    showSchleimAccountError(
      "Der Schleim-Account konnte nicht geladen werden. Prüfe, ob das integrierte Schleim-OS-Add-on aktiv ist, und starte den Browser neu."
    );
  }
}

function observeSchleimAccountFrame() {
  const observer = new MutationObserver(() => {
    void loadSchleimAccountPage();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  void loadSchleimAccountPage();
}

if (document.documentElement) {
  observeSchleimAccountFrame();
} else {
  document.addEventListener("DOMContentLoaded", observeSchleimAccountFrame, { once: true });
}
