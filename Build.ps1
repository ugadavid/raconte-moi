param([switch]$Recette)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
Set-Location $PSScriptRoot
$sha = git rev-parse HEAD
$version = ([xml](Get-Content RaconteMoi.csproj -Raw)).Project.PropertyGroup.Version
if ($sha -notmatch '^[a-f0-9]{40}$') { throw 'Révision Git introuvable' }
dotnet restore --locked-mode --source https://api.nuget.org/v3/index.json -p:NuGetAudit=false
if ($LASTEXITCODE) {throw 'Restauration impossible'}
if ($Recette) { npm run build -- --recette } else { npm run build }
if ($LASTEXITCODE) {throw 'Échec de la construction web'}
$packages = @((Get-Content obj/project.assets.json -Raw | ConvertFrom-Json).packageFolders.PSObject.Properties.Name)[0]
$runtime = Join-Path $packages 'microsoft.netcore.app.runtime.win-x64/10.0.15'
$wv = Join-Path $packages 'microsoft.web.webview2/1.0.4370.26'
$notices = Get-Content dist/notices.txt -Raw
Set-Content dist/notices.txt "Raconte-moi ! alpha-$version · $sha`n`n$notices" -Encoding utf8
foreach ($file in @("$runtime/LICENSE.TXT","$runtime/THIRD-PARTY-NOTICES.TXT","$wv/LICENSE.txt","$wv/NOTICE.txt")) {
    Add-Content dist/notices.txt -Value ([Environment]::NewLine + (Get-Content $file -Raw)) -Encoding utf8
}
if ($Recette) {
    dotnet build -c Release --no-restore -p:Recette=true -p:Revision=$sha
    if ($LASTEXITCODE) {throw 'Échec de la construction instrumentée'}
    $profile = '.test/session/Raconte-moi'
    New-Item -ItemType Directory -Force -Path $profile | Out-Null
    Copy-Item tests/lune.json "$profile/session.json.previous"
    Set-Content "$profile/session.json" '{' -NoNewline
    Set-Content "$profile/theme" 'dark' -NoNewline
    Set-Content .test/verdict.txt ''
    $p = Start-Process -FilePath '.\bin\Release\net10.0-windows\win-x64\Raconte-moi.exe' -ArgumentList '--recette' -PassThru
    if (!$p.WaitForExit(60000)) {throw 'Recette inachevée'}
    Get-Content .test/verdict.txt
    if ((Get-Content .test/verdict.txt -Tail 1) -ne 'FIN') {throw 'Échec de recette'}
} else {
    dotnet publish -c Release --no-restore -p:Recette=false -p:Revision=$sha -o bin/VM
    if ($LASTEXITCODE) {throw 'Échec de publication locale'}
    $exe = Get-Item bin/VM/Raconte-moi.exe
    if ($exe.VersionInfo.FileVersion -ne $version) { throw 'Version Windows inattendue' }
    Copy-Item dist/notices.txt bin/VM/Notices.txt
    Copy-Item examples/Complices.excalidraw bin/VM/
    $manifest = [ordered]@{
        application = 'Raconte-moi !'
        version = 'alpha-' + $exe.VersionInfo.FileVersion
        revision = $sha
        entree = $exe.Name
        plateforme = 'Windows x64, .NET autonome, WebView2 Evergreen requis'
        sha256 = (Get-FileHash $exe.FullName).Hash
    }
    $manifest | ConvertTo-Json | Set-Content -Encoding utf8 bin/VM/Manifeste.json
    $manifest.sha256 + '  ' + $exe.Name | Set-Content -Encoding ascii bin/VM/SHA256.txt
    $manifest
}
