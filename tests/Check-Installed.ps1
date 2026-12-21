param(
    [Parameter(Mandatory)][string]$Manifest,
    [ValidateSet('Closed','Open','Absent')][string]$State = 'Closed',
    [switch]$Predecessor
)
$ErrorActionPreference = 'Stop'
if ($env:COMPUTERNAME -ne 'CODEX-VM') {throw 'Contrôle réservé à CODEX_VM'}
$dir = Join-Path $env:LOCALAPPDATA 'Programs\Raconte-moi'
$target = Join-Path $dir 'Raconte-moi.exe'
$root = Get-Item -LiteralPath "$env:LOCALAPPDATA\McSkys\Recette-Raconte-moi"
if (!$root.PSIsContainer -or $root.LinkType) {throw 'Isolation absente'}
$meta = Get-Content -LiteralPath $Manifest -Raw | ConvertFrom-Json
$registry = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall'
$entries = @(Get-ChildItem $registry | Get-ItemProperty | Where-Object {
    $_.PSChildName -eq ($meta.appId+'_is1') -or $_.DisplayName -like 'Raconte-moi*'
})
$links = @(Get-ChildItem -LiteralPath ([Environment]::GetFolderPath('Programs')) -Filter 'Raconte-moi*.lnk' -Recurse)
$running = @(Get-Process Raconte-moi -ErrorAction SilentlyContinue)
if ($State -eq 'Absent') {
    if ($entries.Count -or $links.Count -or $running.Count -or (Test-Path $dir)) {throw 'État non vierge'}
    'Absence contrôlée'
    return
}
if ($Predecessor) {
    $old = Get-Content "$PSScriptRoot\..\bin\Qualification\0.1.1.0.json" -Raw | ConvertFrom-Json
    $meta.version = $old.version
    $meta.revision = $old.revision
    $meta.sha256 = $old.payloadSha256
}
if ($entries.Count -ne 1 -or $links.Count -ne 1 -or $entries[0].PSChildName -ne ($meta.appId+'_is1') -or
    $entries[0].DisplayVersion -ne $meta.version -or $entries[0].InstallLocation.TrimEnd('\') -ne $dir -or
    $entries[0].UninstallString.Trim('"') -ne "$dir\unins000.exe" -or !(Test-Path "$dir\unins000.exe") -or
    $entries[0].DisplayIcon.Trim('"') -ne $target) {throw 'Contrôle entrée Windows impossible'}
$link = (New-Object -ComObject WScript.Shell).CreateShortcut($links[0].FullName)
$argsExpected = if ($Predecessor) {'--recette'} else {''}
$work = if ($Predecessor) {$root.FullName} else {$dir}
if ($link.TargetPath -ne $target -or $link.WorkingDirectory -ne $work -or $link.Arguments -ne $argsExpected) {
    throw 'Raccourci incorrect'
}
$installed = Get-Content "$dir\Manifeste.json" -Raw | ConvertFrom-Json
if ((Get-FileHash $target).Hash -ne $meta.sha256 -or $installed.sha256 -ne $meta.sha256 -or
    $installed.revision -ne $meta.revision -or $installed.version -ne $meta.version -or
    (Get-Item $target).VersionInfo.FileVersion -ne $meta.version.Substring(6) -or
    !(Test-Path "$dir\Notices.txt")) {throw 'Fichier installé différent du manifeste'}
if ($State -eq 'Open') {
    if ($running.Count -ne 1 -or $running[0].Path -ne $target) {throw 'Processus inattendu'}
    $journal = "$root\.test\session\Logs\Raconte-moi\atelier.jsonl"
    $last = Get-Content $journal -Tail 1 | ConvertFrom-Json
    if ($last.version -ne $meta.version -or ([datetime]$last.utc).ToUniversalTime() -lt $running[0].StartTime.ToUniversalTime()) {
        throw 'Démarrage isolé non confirmé'
    }
} elseif ($running.Count) {throw 'Atelier ouvert'}
[pscustomobject]@{
    Version = $meta.version
    Entrées = $entries.Count
    Raccourcis = $links.Count
    Source = $installed.revision
    Raccourci = $links[0].FullName
    Processus = $running.Count
    PIDAtelier = $running.Id
    Cible = $target
    Arguments = $link.Arguments
}
