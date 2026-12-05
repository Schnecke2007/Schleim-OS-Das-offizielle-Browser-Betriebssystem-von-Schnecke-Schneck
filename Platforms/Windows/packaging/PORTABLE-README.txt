Schleim Browser – Portable-Version

1. ZIP-Datei vollständig in einen eigenen Ordner entpacken.
2. SchleimBrowser.exe starten.
3. Beim ersten Start dem Schleim-Design zustimmen.
4. Firefox wird aus dem Ordner Firefox gestartet; Browserdaten liegen im Ordner Data.

Wichtig:
- Die Firefox-Engine und die Schleim-WebExtension sind in diesem Paket enthalten.
- Eine separate Firefox-Installation ist nicht erforderlich.
- WireGuard-Steuerung setzt WireGuard for Windows voraus. Der VPN-Client wird nicht mitgeliefert; beim Installieren oder Entfernen eines Tunnels kann Windows eine Administratorbestätigung verlangen.
- Die lokale DPAPI-Verschlüsselung ist an dein Windows-Benutzerkonto gebunden. Für Gerätewechsel verwende die verschlüsselte Schleim-Cloud-Sicherung.
- Vor dem vollständigen Löschen des Portable-Ordners die Native-Messaging-Registrierung entfernen:
  SchleimBrowser.exe --portable --unregister-native-host
- Die Portable-Version ist eine Alpha-Veröffentlichung. Sichere wichtige Browserdaten zusätzlich an einem zweiten Ort.
