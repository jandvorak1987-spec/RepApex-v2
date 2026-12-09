<#
  Sestaví a podepíše RepApex APK z tohoto rozbaleného (apktool) projektu.

  Příklad:
    .\build-apk.ps1 -Apktool C:\nastroje\apktool.jar -Keystore C:\klice\repapex.jks -KeyAlias repapex

  Heslo ke keystore se zadá interaktivně v apksigner (neukládá se do skriptu ani historie).
#>
param(
  [Parameter(Mandatory = $true)][string]$Apktool,
  [Parameter(Mandatory = $true)][string]$Keystore,
  [Parameter(Mandatory = $true)][string]$KeyAlias,
  [string]$BuildTools = ''
)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot

if (-not $BuildTools) {
  $sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { Join-Path $env:LOCALAPPDATA 'Android\Sdk' }
  $BuildTools = Get-ChildItem (Join-Path $sdk 'build-tools') -Directory | Sort-Object { [version]($_.Name -replace '[^\d.].*$', '') } | Select-Object -Last 1 -ExpandProperty FullName
}
$zipalign = Join-Path $BuildTools 'zipalign.exe'
$apksigner = Join-Path $BuildTools 'apksigner.bat'
foreach ($tool in @($Apktool, $zipalign, $apksigner, $Keystore)) {
  if (-not (Test-Path $tool)) { throw "Nenalezeno: $tool" }
}

# Kontrola syntaxe doplňků před sestavením (pokud je k dispozici Node.js).
if (Get-Command node -ErrorAction SilentlyContinue) {
  $tmp = Join-Path $env:TEMP 'repapex-check.mjs'
  Copy-Item (Join-Path $root 'assets\public\src\repapex-hud.js') $tmp -Force
  node --check $tmp; if ($LASTEXITCODE) { throw 'Syntaxe repapex-hud.js je chybná.' }
  node --check (Join-Path $root 'assets\public\repapex-preboot.js'); if ($LASTEXITCODE) { throw 'Syntaxe repapex-preboot.js je chybná.' }
}

# Kopie src/ musí odpovídat assets/public/src/ (do APK se balí ta v assets).
foreach ($f in 'repapex-hud.js', 'repapex-hud.css') {
  Copy-Item (Join-Path $root "assets\public\src\$f") (Join-Path $root "src\$f") -Force
}

$version = (Select-String -Path (Join-Path $root 'apktool.yml') -Pattern 'versionName:\s*(\S+)').Matches[0].Groups[1].Value
$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Force $dist | Out-Null
$unsigned = Join-Path $dist "RepApex-v$version-unsigned.apk"
$aligned = Join-Path $dist "RepApex-v$version-aligned.apk"
$final = Join-Path $dist "RepApex-v$version.apk"

java -jar $Apktool b $root -o $unsigned; if ($LASTEXITCODE) { throw 'apktool b selhal.' }
& $zipalign -f -p 4 $unsigned $aligned; if ($LASTEXITCODE) { throw 'zipalign selhal.' }
& $apksigner sign --ks $Keystore --ks-key-alias $KeyAlias --out $final $aligned; if ($LASTEXITCODE) { throw 'apksigner selhal.' }
& $apksigner verify $final; if ($LASTEXITCODE) { throw 'Ověření podpisu selhalo.' }
Remove-Item $unsigned, $aligned -ErrorAction SilentlyContinue
Write-Host "Hotovo: $final"
