#define Label "Raconte-moi !"
#define Payload "..\bin\VM"
#define Numeric GetVersionNumbersString(SourcePath + Payload + "\Raconte-moi.exe")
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
VersionInfoDescription=Installation de {#Label}
VersionInfoProductName={#Label}
DefaultDirName={localappdata}\Programs\Raconte-moi
DisableDirPage=yes
DisableProgramGroupPage=yes
DisableWelcomePage=no
DisableReadyPage=no
DisableFinishedPage=no
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
WizardStyle=modern dynamic
OutputDir=..\bin\Prive
OutputBaseFilename=Raconte-moi-{#Version}-Setup
Compression=lzma2/fast
SolidCompression=yes
UninstallDisplayIcon={app}\Raconte-moi.exe
UninstallDisplayName={#Label}
SetupIconFile=Corail\Windows\Raconte-moi.ico
WizardImageFile=Corail\Assistant\Atelier-*.png
WizardSmallImageFile=Corail\Assistant\Corail-*.png
CloseApplications=no
RestartApplications=no

[Languages]
Name: "fr"; MessagesFile: "compiler:Languages\French.isl"

[Messages]
fr.SetupWindowTitle=Installation de {#Label}
fr.WelcomeLabel1=Bienvenue dans%n{#Label}
fr.WelcomeLabel2=Une idée, un trait, une histoire.%n%nCet assistant va installer {#Label} sur votre ordinateur.
fr.ClickNext=Cliquez sur « Suivant » pour continuer.
fr.ReadyLabel1=Vous allez installer {#Label} pour votre compte Windows.
fr.ReadyLabel2b=Cliquez sur « Installer » pour continuer.
fr.InstallingLabel=Veuillez patienter pendant l’installation de {#Label}
fr.FinishedHeadingLabel=Installation%nterminée
fr.FinishedLabel={#Label} est installé sur votre ordinateur.
fr.FinishedLabelNoIcons={#Label} est installé sur votre ordinateur.
fr.ClickFinish=Cliquez sur « Terminer » pour fermer cet assistant.

[Files]
Source: "{#Payload}\Raconte-moi.exe"; DestDir: "{app}"; Flags: replacesameversion
Source: "{#Payload}\Notices.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#Payload}\Manifeste.json"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#Payload}\SHA256.txt"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{userprograms}\{#Label}"; Filename: "{app}\Raconte-moi.exe"; WorkingDir: "{app}"

[Run]
Filename: "{app}\Raconte-moi.exe"; WorkingDir: "{app}"; Description: "Lancer Raconte-moi !"; Flags: postinstall nowait skipifsilent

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
  Result := HasRuntime(HKLM32) or HasRuntime(HKCU32);
  if not Result then
    SuppressibleMsgBox('Microsoft Edge WebView2 Evergreen est requis. Installez ou réparez le runtime depuis la page Microsoft puis relancez cette installation.' + #13#10 +
      'https://developer.microsoft.com/microsoft-edge/webview2/', mbError, MB_OK, IDOK);
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  Result := '';
  if CheckForMutexes('Local\McSkys.RaconteMoi') or CheckForMutexes('Local\McSkys.RaconteMoi.tests') then
    Result := 'Fermez Raconte-moi ! avant de continuer.';
end;
