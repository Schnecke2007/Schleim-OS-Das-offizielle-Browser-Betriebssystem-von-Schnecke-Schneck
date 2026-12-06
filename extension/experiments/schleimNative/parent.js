/*
 * Privileged adapter for Firefox's native Login Manager.
 * All credentials leave this process only to the built-in Schleim extension,
 * which encrypts the complete snapshot before it is sent to Schleim Cloud.
 */
this.schleimNative = class extends ExtensionAPI {
  getAPI(context) {
    const isWebOrigin = value => /^https?:\/\//i.test(String(value || ""));
    const normalize = item => ({
      origin: String(item?.origin || ""),
      formActionOrigin: String(item?.formActionOrigin || ""),
      httpRealm: String(item?.httpRealm || ""),
      username: String(item?.username || ""),
      password: String(item?.password || ""),
      usernameField: String(item?.usernameField || ""),
      passwordField: String(item?.passwordField || ""),
      timePasswordChanged: Number(item?.timePasswordChanged) || 0
    });
    const createLogin = entry => {
      const login = Cc["@mozilla.org/login-manager/loginInfo;1"].createInstance(Ci.nsILoginInfo);
      login.init(
        entry.origin,
        entry.formActionOrigin || null,
        entry.httpRealm || null,
        entry.username,
        entry.password,
        entry.usernameField,
        entry.passwordField
      );
      return login;
    };

    return {
      schleimNative: {
        async getPasswords() {
          // getAllLogins may prompt for Firefox's Primary Password. Never bypass it.
          const entries = Services.logins.getAllLogins();
          return entries
            .map(normalize)
            .filter(entry => isWebOrigin(entry.origin))
            .slice(0, 20000);
        },

        async mergePasswords(entries) {
          if (!Array.isArray(entries) || entries.length > 20000) {
            throw new Error("Die Cloud-Sicherung enthält zu viele Passwort-Einträge.");
          }

          let added = 0;
          let updated = 0;
          let unchanged = 0;
          let rejected = 0;

          for (const raw of entries) {
            const entry = normalize(raw);
            if (!isWebOrigin(entry.origin) || !entry.username && !entry.password ||
                entry.origin.length > 4096 || entry.password.length > 16384 ||
                entry.username.length > 4096 || entry.httpRealm.length > 4096) {
              rejected++;
              continue;
            }

            try {
              const matches = Services.logins.findLogins(
                {},
                entry.origin,
                entry.formActionOrigin || null,
                entry.httpRealm || null
              );
              const existing = matches.find(item =>
                String(item.username || "") === entry.username
              );

              if (!existing) {
                Services.logins.addLogin(createLogin(entry));
                added++;
                continue;
              }

              const incomingChanged = Number(entry.timePasswordChanged) || 0;
              const localChanged = Number(existing.timePasswordChanged) || 0;
              if (entry.password !== String(existing.password || "") && incomingChanged > localChanged) {
                // A password only replaces a different local value when the
                // source timestamp is newer. A locally changed credential
                // therefore survives an older cloud snapshot.
                Services.logins.modifyLogin(existing, createLogin(entry));
                updated++;
              } else {
                unchanged++;
              }
            } catch (error) {
              // Continue with the remaining records; the caller receives a
              // rejected count and can retry after unlocking the Primary Password.
              rejected++;
              console.error("[Schleim Native Sync] Login Manager import failed", error);
            }
          }

          return { added, updated, unchanged, rejected };
        }
      }
    };
  }
};
