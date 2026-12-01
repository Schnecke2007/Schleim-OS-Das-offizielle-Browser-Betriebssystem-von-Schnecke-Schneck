!include "MUI2.nsh"

!macro customUnWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Schleim Browser – Reparieren, aktualisieren oder deinstallieren"
  !define MUI_WELCOMEPAGE_TEXT "Im nächsten Schritt kannst du zwischen Reparatur, Updateprüfung und Deinstallation wählen. Reparatur und Update öffnen den offiziellen Windows-Installer und behalten deine Browserprofile."
  !insertmacro MUI_UNPAGE_WELCOME
!macroend

; The maintenance prompt must abort removal after launching repair or update check.
; The Windows release workflow regenerates the update manifest after publishing assets.
!macro customUnInstall
  MessageBox MB_YESNOCANCEL|MB_ICONQUESTION \
    "Wie möchtest du fortfahren? Ja: Installation reparieren. Nein: Nach Updates suchen. Abbrechen: Browser deinstallieren." \
    IDYES repair IDNO updates
  Goto uninstall

repair:
  ExecShell "open" "$INSTDIR\\Schleim Browser.exe" "--repair"
  Abort

updates:
  ExecShell "open" "$INSTDIR\\Schleim Browser.exe" "--check-for-updates"
  Abort

uninstall:
!macroend
