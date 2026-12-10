Unicode true
RequestExecutionLevel user

!include "FileFunc.nsh"
!include "LogicLib.nsh"
!include "StrFunc.nsh"
${StrStr}

!ifndef BROWSER_DIR
  !error "BROWSER_DIR must point to the verified Firefox distribution directory."
!endif
!ifndef OUTPUT_FILE
  !error "OUTPUT_FILE must point to the portable Schleim Browser EXE."
!endif
!ifndef PORTABLE_BUILD_ID
  !error "PORTABLE_BUILD_ID must identify this build."
!endif

!ifdef PORTABLE_TESTMODE
  SilentInstall silent
!else
  !ifndef AGB_FILE
    !error "AGB_FILE must point to Schnecke Schneck's official German terms."
  !endif
  !include "MUI2.nsh"
  !define MUI_PAGE_HEADER_TEXT "Schnecke Schneck – Allgemeine Geschäftsbedingungen"
  !define MUI_PAGE_HEADER_SUBTEXT "Bitte lies und akzeptiere die Bedingungen, bevor Schleim Browser entpackt wird."
  !insertmacro MUI_PAGE_LICENSE "${AGB_FILE}"
  !insertmacro MUI_PAGE_INSTFILES
  !insertmacro MUI_LANGUAGE "German"
!endif

Name "Schleim Browser Portable"
OutFile "${OUTPUT_FILE}"
InstallDir "$EXEDIR\Schleim-Browser-Portable"
AutoCloseWindow true
ShowInstDetails nevershow
SetCompressor /SOLID lzma

Var LaunchBrowser

Function .onInit
  StrCpy $LaunchBrowser "1"
  ${GetParameters} $R0
  ${StrStr} $R1 $R0 "/extract-only"
  StrCmp $R1 "" +2
  StrCpy $LaunchBrowser "0"
!ifndef PORTABLE_TESTMODE
  IfSilent silent_execution
  Goto continue_initialization
  silent_execution:
    MessageBox MB_ICONSTOP|MB_OK "Eine stille Ausführung ist deaktiviert. Bitte starte Schleim Browser regulär und akzeptiere zuvor die AGB von Schnecke Schneck."
    Abort
  continue_initialization:
!endif
FunctionEnd

Section "Portable Schleim Browser"
  CreateDirectory "$INSTDIR"

  ; Keep the profile next to this EXE. The profile folder is never included
  ; in the self-extractor and is preserved when a newer build is unpacked.
  IfFileExists "$INSTDIR\portable.ini" check_build extract_browser

  check_build:
    ReadINIStr $R0 "$INSTDIR\portable.ini" "Build" "ID"
    StrCmp $R0 "${PORTABLE_BUILD_ID}" launch_browser extract_browser

  extract_browser:
    SetOutPath "$INSTDIR"
    SetOverwrite try
    File /r "${BROWSER_DIR}\*.*"
    CreateDirectory "$INSTDIR\profile"
    WriteINIStr "$INSTDIR\portable.ini" "Build" "ID" "${PORTABLE_BUILD_ID}"

  launch_browser:
    CreateDirectory "$INSTDIR\profile"
    StrCmp $LaunchBrowser "0" extraction_complete
    Exec '"$INSTDIR\firefox.exe" -no-remote -profile "$INSTDIR\profile"'

  extraction_complete:
SectionEnd
