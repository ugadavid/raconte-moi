param(
    [string]$Iscc = "$env:USERPROFILE\AppData\Local\Programs\InnoSetup7\ISCC.exe",
    [string]$Previous = "$env:USERPROFILE\Documents\Livraisons\Raconte-moi-alpha-0.1.1.0-VM"
)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
Set-Location (Split-Path $PSScriptRoot)
$isolated = New-Item -ItemType Directory -Force .test/RM002
$output = New-Item -ItemType Directory -Force bin/Qualification
$projectVersion = ([xml](Get-Content RaconteMoi.csproj -Raw)).Project.PropertyGroup.Version
$original = 'CAE6E433D396A7C9D2D7B27CC2629331CEE45C529501CE06707CB3B572BD20D3'
foreach ($source in @($Previous, (Resolve-Path bin/VM).Path)) {
    $app = Get-Item -LiteralPath (Join-Path $source 'Raconte-moi.exe')
    $version = $app.VersionInfo.FileVersion
    $manifest = Get-Content -LiteralPath (Join-Path $source Manifeste.json) -Raw | ConvertFrom-Json
    $hash = (Get-FileHash $app.FullName).Hash
    if ($manifest.sha256 -ne $hash -or $manifest.version -ne "alpha-$version") { throw 'Manifeste incohérent' }
    if ($source -eq $Previous) {
        if ($hash -ne $original) { throw 'Prédécesseur différent de RM-001' }
    } elseif ($version -ne $projectVersion -or $manifest.revision -ne (git rev-parse HEAD)) {
        throw 'Reconstruire le binaire depuis le commit courant avec Build.ps1'
    }
    & $Iscc --quiet-progress "--output-dir=$output" --define=Qualification "--define=Payload=$source" "--define=IsolatedDir=$isolated" installer/Qualification.iss
    if ($LASTEXITCODE) {throw 'Compilation Inno impossible'}
    $setup = Get-Item -LiteralPath "$output\NON-LIVRABLE-RM002-alpha-$version.exe"
    if ($setup.VersionInfo.FileVersion.Trim() -ne $version -or
        $setup.VersionInfo.ProductVersion.Trim() -ne $manifest.version) { throw 'Version Setup inattendue' }
    [ordered]@{
        qualification = $true
        version = $manifest.version
        revision = $manifest.revision
        payloadSha256 = $hash
        setupSha256 = (Get-FileHash $setup.FullName).Hash
    } | ConvertTo-Json | Set-Content "$output\$version.json" -Encoding utf8
}
