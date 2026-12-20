(() => {
  "use strict";

  const ENVELOPE_FORMAT = "schleim-browser-encrypted-profile";

  function parse(raw) {
    if (typeof raw !== "string" || !raw.trim()) {
      throw new Error("GitHub hat keine gültige Firefox-Cloud-Sicherung geliefert.");
    }

    let response;
    try {
      response = JSON.parse(raw);
    } catch (error) {
      throw new Error("Die Firefox-Cloud-Sicherung ist kein gültiges JSON-Format.");
    }

    if (response?.format === ENVELOPE_FORMAT) {
      return response;
    }

    // The GitHub Contents endpoint can also return its standard file object.
    // Decode its Base64 content only; the payload itself remains AES-GCM sealed.
    if (response?.encoding === "base64" && typeof response.content === "string") {
      const encoded = response.content.replace(/\\s/g, "");
      if (!encoded || !/^[A-Za-z0-9+/]*={0,2}$/.test(encoded)) {
        throw new Error("Der Base64-Inhalt der Firefox-Cloud-Sicherung ist ungültig.");
      }
      let decoded;
      try {
        const binary = atob(encoded);
        const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
        decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch (error) {
        throw new Error("Der Base64-Inhalt der Firefox-Cloud-Sicherung ist beschädigt.");
      }
      let envelope;
      try {
        envelope = JSON.parse(decoded);
      } catch (error) {
        throw new Error("Der dekodierte Inhalt der Firefox-Cloud-Sicherung ist kein gültiges JSON.");
      }
      if (envelope?.format === ENVELOPE_FORMAT) {
        return envelope;
      }
    }

    throw new Error(
      "GitHub hat eine unbekannte Antwort für die Firefox-Sicherung geliefert. " +
      "Erwartet wurde eine AES-256-GCM-Sicherung."
    );
  }

  Object.defineProperty(globalThis, "SSOSNativeCloudEnvelope", {
    configurable: false,
    enumerable: false,
    writable: false,
    value: Object.freeze({ parse })
  });
})();
