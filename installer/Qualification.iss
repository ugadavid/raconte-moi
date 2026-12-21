#ifndef Qualification
  #error Script réservé à la qualification.
#endif
#define Label "Raconte-moi ! (qualification RM-002)"
#ifdef Predecessor
  #define InstallFolder "Raconte-moi"
  #define Shortcut "Raconte-moi !"
#else
  #define InstallFolder "Raconte-moi-Qualification"
  #define Shortcut Label
#endif
#define Numeric GetVersionNumbersString(Payload + "\Raconte-moi.exe")
#define Version "alpha-" + Numeric
#define RuntimeKey "Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"

[Setup]
AppId={{A3D582DB-CBE3-4E2D-96AF-72B85EF77D74}
AppName={#Label}
AppVersion={#Version}
AppVerName={#Label} {#Version}
AppPublisher=McSkys
VersionInfoCompany=McSkys
VersionInfoVersion={#Numeric}
VersionInfoProductVersion={#Numeric}
VersionInfoProductTextVersion={#Version}
VersionInfoDescription={#Label} — essai non livrable
VersionInfoProductName={#Label}
DefaultDirName={localappdata}\Programs\{#InstallFolder}
UsePreviousAppDir=no
DisableDirPage=yes
DisableProgramGroupPage=yes
DisableWelcomePage=no
DisableReadyPage=no
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
WizardStyle=modern dynamic
OutputBaseFilename=NON-LIVRABLE-RM002-{#Version}
Compression=lzma2/fast
SolidCompression=yes
UninstallDisplayIcon={app}\Raconte-moi.exe
UninstallDisplayName={#Label}
CloseApplications=no
RestartApplications=no
; Le prédécesseur conserve l’identité de RM-001. Voir Setup.iss pour Corail.

[Languages]
Name: "fr"; MessagesFile: "compiler:Languages\French.isl"

[Messages]
fr.WelcomeLabel2=Essai privé d’installation de [name/ver] sur CODEX_VM.%n%nCette construction de qualification est non livrable. Le raccourci ouvre uniquement le profil de recette.

[Files]
Source: "{#Payload}\Raconte-moi.exe"; DestDir: "{app}"
Source: "{#Payload}\Notices.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#Payload}\Manifeste.json"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#Payload}\SHA256.txt"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{userprograms}\{#Shortcut}"; Filename: "{app}\Raconte-moi.exe"; Parameters: "--recette"; WorkingDir: "{#IsolatedDir}"

[Code]
function HasRuntime(Root: Integer): Boolean;
var
  Value: String;
  Parsed: Int64;
begin
  Result := RegQueryStringValue(Root, '{#RuntimeKey}', 'pv', Value) and
    StrToVersion(Value, Parsed) and (Parsed > 0);
end;

function InitializeSetup(): Boolean;
begin
  Result := False;
  if (CompareText(GetComputerNameString, 'CODEX-VM') <> 0) or
     not DirExists('{#IsolatedDir}') then begin
    SuppressibleMsgBox('Qualification réservée à CODEX_VM avec le profil de test préparé.', mbError, MB_OK, IDOK);
    exit;
  end;
  if not (HasRuntime(HKLM32) or HasRuntime(HKCU32)) then begin
    SuppressibleMsgBox('Microsoft Edge WebView2 Evergreen est requis. Installez ou réparez le runtime depuis la page Microsoft puis relancez cette installation.' + #13#10 +
      'https://developer.microsoft.com/microsoft-edge/webview2/', mbError, MB_OK, IDOK);
    exit;
  end;
  Result := True;
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  Result := '';
  if CompareText(ExpandConstant('{app}'), ExpandConstant('{localappdata}\Programs\{#InstallFolder}')) <> 0 then
    Result := 'Emplacement de qualification inattendu.'
  else if CheckForMutexes('Local\McSkys.RaconteMoi.tests') then
    Result := 'Fermez la fenêtre de recette de Raconte-moi ! avant de continuer.';
end;
