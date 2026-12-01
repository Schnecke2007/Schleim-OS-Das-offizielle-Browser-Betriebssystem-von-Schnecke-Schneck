!include "MUI2.nsh"

!macro customUnWelcomePage
  !define MUI_WELCOMEPAGE_TITLE "Schleim Browser – Wartung oder Deinstallation"
  !define MUI_WELCOMEPAGE_TEXT "Du kannst den Browser deinstallieren oder auf der nächsten Seite eine Reparatur beziehungsweise Updateprüfung starten. Bei Reparatur und Update bleiben deine lokalen Browserprofile erhalten."
  !insertmacro MUI_UNPAGE_WELCOME
!macroend

!macro customUnInstallSection
  Section /o "un.Schleim Browser reparieren (aktuelle Installation erneut starten)" SEC_SCHLEIM_REPAIR
    ExecShell "" "$INSTDIR\Schleim Browser.exe" "--repair"
    Quit
  SectionEnd

  Section /o "un.Nach Updates suchen" SEC_SCHLEIM_UPDATE
    ExecShell "" "$INSTDIR\Schleim Browser.exe" "--check-for-updates"
    Quit
  SectionEnd
!macroend
