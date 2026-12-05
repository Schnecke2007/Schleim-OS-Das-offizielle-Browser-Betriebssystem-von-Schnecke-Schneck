(() => {
  'use strict';

  if (window.top !== window || !/^https?:$/.test(location.protocol)) return;

  const promptId = 'schleim-password-prompt';
  let savedForOrigin = null;
  let promptNode = null;

  const usernameSelector = [
    'input[autocomplete="username"]',
    'input[type="email"]',
    'input[type="text"][name*="user" i]',
    'input[type="text"][id*="user" i]',
    'input[type="text"][name*="login" i]',
    'input[type="text"][id*="login" i]'
  ].join(',');

  const passwordSelector = 'input[type="password"]';

  function firstUsername(form) {
    const candidates = [...form.querySelectorAll(usernameSelector)];
    return candidates.find(input => !input.disabled && input.type !== 'hidden') || null;
  }

  function passwordFields(form) {
    return [...form.querySelectorAll(passwordSelector)].filter(input => !input.disabled);
  }

  function removePrompt() {
    promptNode?.remove();
    promptNode = null;
  }

  function createPanel(title, text) {
    removePrompt();
    const panel = document.createElement('section');
    panel.id = promptId;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', title);
    panel.style.cssText = [
      'position:fixed',
      'z-index:2147483647',
      'right:16px',
      'bottom:16px',
      'width:min(360px,calc(100vw - 32px))',
      'max-height:55vh',
      'overflow:auto',
      'padding:14px',
      'border:1px solid #9a7049',
      'border-radius:14px',
      'background:#251205',
      'color:#f4e8d8',
      'box-shadow:0 12px 40px #0009',
      'font:13px/1.45 Segoe UI, sans-serif'
    ].join(';');
    const heading = document.createElement('strong');
    heading.textContent = title;
    heading.style.cssText = 'display:block;font-size:14px;margin-bottom:5px';
    const copy = document.createElement('p');
    copy.textContent = text;
    copy.style.cssText = 'margin:0 0 10px;color:#d7c3ae';
    panel.append(heading, copy);
    document.documentElement.appendChild(panel);
    promptNode = panel;
    return panel;
  }

  async function showFillChoices(form, userField, passField) {
    if (savedForOrigin === null) {
      try {
        const response = await browser.runtime.sendMessage({ type: 'SSOS_VAULT_LIST' });
        savedForOrigin = Array.isArray(response?.items) ? response.items : [];
      } catch {
        savedForOrigin = [];
      }
    }
    if (!savedForOrigin.length || !form.isConnected) return;

    const panel = createPanel('Gespeicherte Logins', 'Wähle einen Eintrag aus. Das Passwort wird erst nach deinem Klick in das Formular eingesetzt.');
    for (const item of savedForOrigin.slice(0, 10)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = item.username + ' · ' + item.origin;
      button.style.cssText = 'display:block;width:100%;margin:6px 0;padding:9px;border:1px solid #795638;border-radius:8px;background:#3a2110;color:#f4e8d8;text-align:left;cursor:pointer';
      button.addEventListener('click', async () => {
        button.disabled = true;
        try {
          const secret = await browser.runtime.sendMessage({ type: 'SSOS_VAULT_GET', id: item.id });
          if (!secret?.password) throw new Error('Passwort wurde nicht zurückgegeben.');
          if (userField) {
            userField.value = secret.username;
            userField.dispatchEvent(new Event('input', { bubbles: true }));
            userField.dispatchEvent(new Event('change', { bubbles: true }));
          }
          passField.value = secret.password;
          passField.dispatchEvent(new Event('input', { bubbles: true }));
          passField.dispatchEvent(new Event('change', { bubbles: true }));
          removePrompt();
        } catch (error) {
          copy.textContent = error.message || 'Login konnte nicht geladen werden.';
          button.disabled = false;
        }
      });
      panel.appendChild(button);
    }
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Schließen';
    close.style.cssText = 'margin-top:7px;padding:8px 10px;border:1px solid #795638;border-radius:8px;background:transparent;color:#f4e8d8;cursor:pointer';
    close.addEventListener('click', removePrompt);
    panel.appendChild(close);
  }

  function showSaveChoice(form) {
    const userField = firstUsername(form);
    const passField = passwordFields(form).find(field => field.value.length > 0);
    if (!passField || !passField.value || !userField?.value?.trim()) return;
    if (promptNode) return;

    const panel = createPanel('Login speichern?', 'Schleim Browser kann diesen Login verschlüsselt im Windows-Datenschutzspeicher sichern.');
    const save = document.createElement('button');
    save.type = 'button';
    save.textContent = 'Login verschlüsselt speichern';
    save.style.cssText = 'padding:9px 10px;border:1px solid #d5a66d;border-radius:8px;background:#d5a66d;color:#251205;font-weight:700;cursor:pointer';
    save.addEventListener('click', async () => {
      save.disabled = true;
      try {
        await browser.runtime.sendMessage({
          type: 'SSOS_VAULT_SAVE',
          item: { username: userField.value.trim(), password: passField.value }
        });
        panel.querySelector('p').textContent = 'Login wurde verschlüsselt gespeichert.';
        save.remove();
        setTimeout(removePrompt, 1800);
        savedForOrigin = null;
      } catch (error) {
        panel.querySelector('p').textContent = error.message || 'Login konnte nicht gespeichert werden.';
        save.disabled = false;
      }
    });
    const skip = document.createElement('button');
    skip.type = 'button';
    skip.textContent = 'Nicht jetzt';
    skip.style.cssText = 'margin-left:7px;padding:9px 10px;border:1px solid #795638;border-radius:8px;background:#3a2110;color:#f4e8d8;cursor:pointer';
    skip.addEventListener('click', removePrompt);
    panel.append(save, skip);
  }

  function attach(form) {
    if (!(form instanceof HTMLFormElement) || form.dataset.schleimPasswordManager === '1') return;
    const passwords = passwordFields(form);
    if (!passwords.length) return;
    form.dataset.schleimPasswordManager = '1';
    const username = firstUsername(form);
    passwords[0].addEventListener('focus', () => {
      showFillChoices(form, username, passwords[0]).catch(() => {});
    }, { once: true });
    const offerSave = () => {
      window.setTimeout(() => showSaveChoice(form), 250);
    };
    form.addEventListener('submit', offerSave, true);
    for (const field of [username, ...passwords].filter(Boolean)) {
      field.addEventListener('change', offerSave);
    }
  }

  function scan(root = document) {
    root.querySelectorAll?.('form').forEach(attach);
    if (root instanceof HTMLFormElement) attach(root);
  }

  scan();
  const observer = new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType === Node.ELEMENT_NODE) scan(node);
      }
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
