#define AppName "Schleim Browser"
#ifndef AppVersion
  #define AppVersion "0.3.0"
#endif
#ifndef Architecture
  #define Architecture "x64"
#endif
#ifndef StageDir
  #define StageDir "artifacts\stage"
#endif

[Setup]
AppId={{A5A9B6F0-2B37-4B5A-992B-8F7F9B8C6D13}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher=Schnecke Schneck
AppPublisherURL=https://github.com/Schnecke2007
AppSupportURL=https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck
DefaultDirName={localappdata}\Programs\Schleim Browser
DefaultGroupName=Schleim Browser
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed={#Architecture}
ArchitecturesInstallIn64BitMode={#Architecture}
OutputDir=artifacts\release
OutputBaseFilename=Schleim-Browser-Windows-{#Architecture}-Installer
SetupIconFile={#StageDir}\Firefox\firefox.exe
UninstallDisplayIcon={app}\SchleimBrowser.exe
WizardStyle=modern
Compression=lzma2/ultra64
SolidCompression=yes
CloseApplications=yes
RestartApplications=no
Uninstallable=yes

[Languages]
Name: "german"; MessagesFile: "compiler:Languages\German.isl"

[Tasks]
Name: "desktopicon"; Description: "Desktopverknüpfung erstellen"; GroupDescription: "Zusätzliche Verknüpfungen:"; Flags: unchecked

[Files]
Source: "{#StageDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\Schleim Browser"; Filename: "{app}\SchleimBrowser.exe"
Name: "{autodesktop}\Schleim Browser"; Filename: "{app}\SchleimBrowser.exe"; Tasks: desktopicon

[UninstallRun]
Filename: "{app}\SchleimBrowser.exe"; Parameters: "--unregister-native-host"; Flags: runhidden waituntilterminated

[Run]
Filename: "{app}\SchleimBrowser.exe"; Description: "Schleim Browser starten"; Flags: postinstall nowait skipifsilent
