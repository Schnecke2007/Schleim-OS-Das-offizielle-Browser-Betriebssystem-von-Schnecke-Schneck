/*
 * Privileged adapter for Firefox's native Login Manager.
 * All credentials leave this process only to the built-in Schleim extension,
 * which encrypts the complete snapshot before it is sent to Schleim Cloud.
 */
this.schleimNative = class extends ExtensionAPI {
  getAPI(context) {
    const isWebOrigin = value => /^https?:\/\//i.test(String(value || ""));
    const normalize = item => {
      const origin = String(item?.origin || "");
      const httpRealm = String(item?.httpRealm || "");
      const suppliedFormActionOrigin = String(item?.formActionOrigin || "");
      // Older Android exports stored only the login origin. Firefox's native
      // Login Manager requires either formActionOrigin or httpRealm; for a
      // normal web-form login the origin is the safe legacy fallback.
      const formActionOrigin = suppliedFormActionOrigin || (!httpRealm && isWebOrigin(origin) ? origin : "");
      return {
        origin,
        formActionOrigin,
        httpRealm,
        username: String(item?.username || ""),
        password: String(item?.password || ""),
        usernameField: String(item?.usernameField || ""),
        passwordField: String(item?.passwordField || ""),
        timeCreated: Number(item?.timeCreated) || 0,
        timeLastUsed: Number(item?.timeLastUsed) || 0,
        // Android stores updatedAt in epoch milliseconds. Firefox 161 Login Manager
        // metadata also expects epoch milliseconds; multiplying by 1000 makes the
        // timestamp exceed LoginManager.MAX_DATE_MS and causes the import to fail.
        timePasswordChanged: Number(item?.timePasswordChanged) || (Number(item?.updatedAt) > 0 ? Number(item.updatedAt) : 0),
        timesUsed: Number(item?.timesUsed) || 0
      };
    };
    const createLogin = entry => {
      const LoginInfo = new CC("@mozilla.org/login-manager/loginInfo;1", "nsILoginInfo", "init");
      const login = new LoginInfo(
        entry.origin,
        entry.formActionOrigin || null,
        entry.httpRealm || null,
        entry.username,
        entry.password,
        entry.usernameField,
        entry.passwordField
      );
      const meta = login.QueryInterface(Ci.nsILoginMetaInfo);
      if (entry.timeCreated > 0) meta.timeCreated = entry.timeCreated;
      if (entry.timeLastUsed > 0) meta.timeLastUsed = entry.timeLastUsed;
      if (entry.timePasswordChanged > 0) meta.timePasswordChanged = entry.timePasswordChanged;
      if (entry.timesUsed > 0) meta.timesUsed = entry.timesUsed;
      return login;
    };
    const getAllLogins = async () => {
      // Firefox 161 exposes getAllLogins() as an asynchronous Promise method.
      // Some older development builds exposed getAllLoginsAsync(); support both,
      // but never call the removed synchronous Login Manager API.
      const manager = Services.logins;
      const read = typeof manager.getAllLogins === "function"
        ? manager.getAllLogins.bind(manager)
        : typeof manager.getAllLoginsAsync === "function"
          ? manager.getAllLoginsAsync.bind(manager)
          : null;
      if (!read) {
        throw new Error("Firefox 161 stellt keine unterstützte Methode zum Lesen des nativen Passwortspeichers bereit.");
      }
      try {
        const entries = await read();
        if (!Array.isArray(entries)) {
          throw new Error("Firefox hat keine gültige Passwortliste zurückgegeben.");
        }
        return entries;
      } catch (error) {
        const detail = String(error?.message || error || "");
        throw new Error(
          "Firefox konnte den nativen Passwortspeicher nicht lesen. " +
          (detail && !/unexpected error occurred/i.test(detail)
            ? detail
            : "Prüfe, ob der Firefox-Passwortspeicher entsperrt ist und das Hauptpasswort akzeptiert wurde.")
        );
      }
    };
    const addLogin = async login => {
      if (typeof Services.logins.addLoginAsync === "function") {
        return Services.logins.addLoginAsync(login);
      }
      return Services.logins.addLogin(login);
    };
    const modifyLogin = async (oldLogin, newLogin) => {
      if (typeof Services.logins.modifyLoginAsync === "function") {
        return Services.logins.modifyLoginAsync(oldLogin, newLogin);
      }
      return Services.logins.modifyLogin(oldLogin, newLogin);
    };

    return {
      schleimNative: {
        async getPasswords() {
          // getAllLogins may prompt for Firefox's Primary Password. Never bypass it.
          // Firefox's current password store is asynchronous (and may use
          // the Rust-backed store). Prefer the async API and wait for it.
          const entries = await getAllLogins();
          const passwords = entries
            .map(normalize)
            .filter(entry => isWebOrigin(entry.origin));
          if (passwords.length > 20000) {
            throw new Error("Der native Firefox-Passwortspeicher enthält mehr als 20.000 Web-Logins. Das Profil wurde nicht gekürzt gesichert.");
          }
          return passwords;
        },

        async mergePasswords(entries) {
          if (!Array.isArray(entries) || entries.length > 20000) {
            throw new Error("Die Cloud-Sicherung enthält zu viele Passwort-Einträge.");
          }

          let added = 0;
          let updated = 0;
          let unchanged = 0;
          let rejected = 0;
          const errors = [];

          // Load once; refresh the in-memory snapshot after each successful
          // change to prevent duplicate imports within a single backup.
          const localLogins = await getAllLogins();
          for (const raw of entries) {
            const entry = normalize(raw);
            if (!isWebOrigin(entry.origin) || !entry.username && !entry.password ||
                entry.origin.length > 4096 || entry.password.length > 16384 ||
                entry.username.length > 4096 || entry.httpRealm.length > 4096) {
              rejected++;
              continue;
            }

            try {
              const existing = localLogins.find(item =>
                String(item.origin || "") === entry.origin &&
                String(item.formActionOrigin || "") === entry.formActionOrigin &&
                String(item.httpRealm || "") === entry.httpRealm &&
                String(item.username || "") === entry.username
              );

              if (!existing) {
                const login = createLogin(entry);
                await addLogin(login);
                localLogins.push(login);
                added++;
                continue;
              }

              const incomingChanged = Number(entry.timePasswordChanged) || 0;
              const localChanged = Number(existing.timePasswordChanged) || 0;
              if (entry.password !== String(existing.password || "") && incomingChanged > localChanged) {
                // A password only replaces a different local value when the
                // source timestamp is newer. A locally changed credential
                // therefore survives an older cloud snapshot.
                const replacement = createLogin(entry);
                await modifyLogin(existing, replacement);
                const index = localLogins.indexOf(existing);
                if (index >= 0) localLogins[index] = replacement;
                updated++;
              } else {
                unchanged++;
              }
            } catch (error) {
              // Continue with the remaining records; the caller receives a
              // rejected count and can retry after unlocking the Primary Password.
              rejected++;
              if (errors.length < 20) {
                errors.push({
                  origin: entry.origin.slice(0, 256),
                  message: String(error?.message || error || "Unbekannter Firefox-Login-Manager-Fehler")
                });
              }
              console.error("[Schleim Native Sync] Login Manager import failed", error);
            }
          }

          return { added, updated, unchanged, rejected, errors };
        }
      }
    };
  }
};
