param([Parameter(Mandatory)][string]$Expected)
$ErrorActionPreference = 'Stop'
if ($env:COMPUTERNAME -ne 'CODEX-VM') { throw 'VM de qualification requise' }
$dir = Join-Path $env:LOCALAPPDATA 'Programs\Raconte-moi-Qualification'
$target = Join-Path $dir 'Raconte-moi.exe'
$programs = [Environment]::GetFolderPath('Programs')
$entry = '{A3D582DB-CBE3-4E2D-96AF-72B85EF77D74}_is1'
$registry = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall'
$apps = @(Get-ChildItem $registry | Get-ItemProperty |
    Where-Object { $_.PSChildName -eq $entry -or $_.DisplayName -like 'Raconte-moi*' })
$shortcuts = @(Get-ChildItem -LiteralPath $programs -Filter 'Raconte-moi*.lnk' -Recurse)
if ($Expected -eq 'absent') {
    if ($apps.Count -or $shortcuts.Count -or (Test-Path $dir)) { throw 'Installation présente ou résiduelle' }
    'Absence vérifiée du dossier, du raccourci et de toute entrée de désinstallation'
    return
}
if ($apps.Count -ne 1 -or $apps[0].PSChildName -ne $entry -or $apps[0].DisplayVersion -ne "alpha-$Expected" -or
    $apps[0].InstallLocation.TrimEnd('\') -ne $dir -or $shortcuts.Count -ne 1) {throw 'Entrée ou raccourci inattendu'}
$link = (New-Object -ComObject WScript.Shell).CreateShortcut($shortcuts[0].FullName)
$work = Join-Path (Split-Path $PSScriptRoot) '.test\RM002'
if ($link.TargetPath -ne $target -or $link.WorkingDirectory -ne $work -or
    $link.Arguments -ne '--recette' -or !(Test-Path $work)) {throw 'Raccourci non isolé'}
$proof = Get-Content "$PSScriptRoot\..\bin\Qualification\$Expected.json" -Raw | ConvertFrom-Json
$manifest = Get-Content "$dir\Manifeste.json" -Raw | ConvertFrom-Json
if ((Get-FileHash $target).Hash -ne $proof.payloadSha256 -or $manifest.sha256 -ne $proof.payloadSha256 -or
    $manifest.revision -ne $proof.revision -or $manifest.version -ne $proof.version -or
    (Get-Item $target).VersionInfo.FileVersion -ne $Expected -or
    !(Test-Path "$dir\Notices.txt") -or !(Test-Path "$dir\unins000.exe")) {throw 'Charge installée incohérente'}
[pscustomobject]@{
    Version = $apps[0].DisplayVersion
    Entrées = $apps.Count
    Raccourcis = $shortcuts.Count
    Source = $manifest.revision
    SHA256 = $manifest.sha256
    Raccourci = $shortcuts[0].FullName
    Désinstallation = $apps[0].UninstallString
}
