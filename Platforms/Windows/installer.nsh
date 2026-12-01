!include "MUI2.nsh"

!macro customUnWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Schleim Browser – Reparieren, aktualisieren oder deinstallieren"
  !define MUI_WELCOMEPAGE_TEXT "Im nächsten Schritt kannst du zwischen Reparatur, Updateprüfung und Deinstallation wählen. Reparatur und Update öffnen den offiziellen Windows-Installer und behalten deine Browserprofile."
  !insertmacro MUI_UNPAGE_WELCOME
  !insertmacro MUI_UNPAGE_COMPONENTS
!macroend

!macro customUnInstall
  MessageBox MB_YESNOCANCEL|MB_ICONQUESTION \
    "Wie möchtest du mit Schleim Browser fortfahren?$\\r$\\n$\\r$\\nJa: Installation reparieren (aktuellen Installer erneut öffnen)$\\r$\\nNein: Nach Updates suchen$\\r$\\nAbbrechen: Browser vollständig deinstallieren" \
    IDYES repair IDNO updates uninstall

repair:
  ExecShell "open" "$INSTDIR\\Schleim Browser.exe" "--repair"
  Abort

updates:
  ExecShell "open" "$INSTDIR\\Schleim Browser.exe" "--check-for-updates"
  Abort

uninstall:
!macroend
