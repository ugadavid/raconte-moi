param([string]$Iscc = "$env:USERPROFILE\AppData\Local\Programs\InnoSetup7\ISCC.exe")
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
Set-Location (Split-Path $PSScriptRoot)
$kit = Join-Path $PSScriptRoot Corail
$lines = Get-Content "$kit\SHA256SUMS.txt"
if ($lines.Count -ne 29) { throw 'Kit incomplet' }
$names = @()
foreach ($line in $lines) {
    $expected, $file = $line -split '  ',2
    if ($names -contains $file -or (Get-FileHash -LiteralPath (Join-Path $kit $file)).Hash -ne $expected) {
        throw 'Empreinte Corail invalide'
    }
    $names += $file
}
if (git status --porcelain) {throw 'Construire depuis une révision Git propre'}
& .\Build.ps1
$manifest = Get-Content bin/VM/Manifeste.json -Raw | ConvertFrom-Json
$version = $manifest.version
& $Iscc --quiet-progress installer/Setup.iss
if ($LASTEXITCODE) {throw 'Échec de compilation Inno'}
$setup = Get-Item "bin/Prive/Raconte-moi-$version-Setup.exe"
if ($setup.VersionInfo.FileVersion.Trim() -ne $version.Substring(6) -or
    $setup.VersionInfo.ProductVersion.Trim() -ne $version) {throw 'Version Inno incorrecte'}
$manifest | Add-Member -NotePropertyMembers @{
    setup = $setup.Name
    setupSha256 = (Get-FileHash $setup.FullName).Hash
    inno = (& $Iscc --version | Out-String).Trim()
    appId = '{A3D582DB-CBE3-4E2D-96AF-72B85EF77D74}'
    kitSha256 = (Get-FileHash "$kit\SHA256SUMS.txt").Hash
}
$manifest | ConvertTo-Json | Set-Content bin/Prive/Manifeste.json -Encoding utf8
$notice = Get-Content installer/Transfert.md -Raw
$notice.Replace('@version@',$version).Replace('@setup@',$setup.Name).Replace('@revision@',$manifest.revision) |
    Set-Content bin/Prive/Lisez-moi.md -Encoding utf8
@($setup.Name,'Manifeste.json','Lisez-moi.md') | ForEach-Object {
    (Get-FileHash "bin/Prive/$_").Hash + '  ' + $_
} | Set-Content bin/Prive/SHA256SUMS.txt -Encoding ascii
Get-Content bin/Prive/Manifeste.json
