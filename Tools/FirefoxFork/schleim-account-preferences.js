/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */
"use strict";

const SCHLEIM_ACCOUNT_ADDON_ID = "schleim-os-firefox@schneckeschneck.de";
const SCHLEIM_ACCOUNT_PAGE = "pages/account-preferences.html";
const ACCOUNT_FRAME_ID = "schleimAccountFrame";
const ACCOUNT_ERROR_ID = "schleimAccountFrameError";

// Keep state per iframe. Firefox may recreate a Preferences pane when the
// user leaves it and opens it again; a process-wide boolean would then leave
// the replacement iframe empty.
const frameStates = new WeakMap();

let addonManager = null;

function showSchleimAccountError(message) {
  const errorNode = document.getElementById(ACCOUNT_ERROR_ID);
  if (!errorNode) {
    console.error("[Schleim Browser] " + message);
    return;
  }
  errorNode.hidden = false;
  errorNode.textContent = message;
}

function clearSchleimAccountError() {
  const errorNode = document.getElementById(ACCOUNT_ERROR_ID);
  if (errorNode) {
    errorNode.hidden = true;
    errorNode.textContent = "";
  }
}

function setFrameState(frame, state) {
  frameStates.set(frame, state);
  frame.dataset.schleimAccountState = state;
}

async function loadSchleimAccountPage(frame = document.getElementById(ACCOUNT_FRAME_ID), { retry = false } = {}) {
  if (!frame) {
    return;
  }

  const currentState = frameStates.get(frame);
  if (currentState === "loading" || currentState === "loaded") {
    return;
  }
  if (currentState === "failed" && !retry) {
    return;
  }

  setFrameState(frame, "loading");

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

    // Do not call the iframe loaded merely because its src was assigned.
    // Wait for the actual navigation event and expose a retryable failure.
    frame.addEventListener("load", () => {
      if (frameStates.get(frame) !== "loading") {
        return;
      }
      setFrameState(frame, "loaded");
      clearSchleimAccountError();
    }, { once: true });

    frame.addEventListener("error", () => {
      setFrameState(frame, "failed");
      showSchleimAccountError(
        "Der Schleim-Account konnte nicht geöffnet werden. Öffne den Bereich erneut, um den Ladevorgang zu wiederholen."
      );
    }, { once: true });

    frame.setAttribute("src", pageUrl);
  } catch (error) {
    setFrameState(frame, "failed");
    console.error("[Schleim Browser] Could not load the native account preferences page.", error);
    showSchleimAccountError(
      "Der Schleim-Account konnte nicht geladen werden. Prüfe, ob das integrierte Schleim-OS-Add-on aktiv ist, und öffne den Bereich erneut."
    );
  }
}

let schleimAccountPaneRegistered = false;

function registerSchleimAccountPane() {
  if (schleimAccountPaneRegistered) {
    return true;
  }

  // about:preferences requires every legacy in-content pane to be registered
  // before gotoPref() can initialize its template. Without this registration,
  // Firefox logs "Unknown in-content prefs category" and leaves the click inert.
  // Firefox exposes register_module as a global function. Depending on the
  // Preferences script loading mode it may not be mirrored on window.
  const registerModule = typeof window.register_module === "function"
    ? window.register_module.bind(window)
    : (typeof register_module === "function" ? register_module : null);
  if (!registerModule) {
    console.error("[Schleim Browser] Firefox Preferences register_module() is unavailable.");
    return false;
  }

  registerModule("paneSchleimAccount", {
    init() {
      void loadSchleimAccountPage();
    },
  });
  schleimAccountPaneRegistered = true;
  return true;
}

function observeSchleimAccountFrame() {
  // Firefox dispatches this event after the Preferences navigation component
  // has activated a view. Retrying here also recovers from a transient
  // AddonManager/extension-startup failure.
  document.addEventListener("paneshown", event => {
    if (event.detail?.category !== "paneSchleimAccount") {
      return;
    }
    void loadSchleimAccountPage(document.getElementById(ACCOUNT_FRAME_ID), { retry: true });
  });

  const observer = new MutationObserver(() => {
    void loadSchleimAccountPage();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  // Handle the case where the account pane already exists when this script
  // runs, as well as a pane inserted later from Firefox's template.
  void loadSchleimAccountPage();
}

// Register immediately when Preferences globals are already available. If this
// script was evaluated earlier during document parsing, retry at DOMContentLoaded
// (before the user can activate the new pane).
if (!registerSchleimAccountPane()) {
  document.addEventListener("DOMContentLoaded", () => {
    if (!registerSchleimAccountPane()) {
      showSchleimAccountError(
        "Die Schleim-Account-Einstellungen konnten nicht in Firefox registriert werden. Bitte starte Schleim Browser neu."
      );
    }
  }, { once: true });
}

if (document.documentElement) {
  observeSchleimAccountFrame();
} else {
  document.addEventListener("DOMContentLoaded", observeSchleimAccountFrame, { once: true });
}
