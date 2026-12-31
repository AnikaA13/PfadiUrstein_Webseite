param([Parameter(Mandatory)][ValidatePattern('^[a-z0-9][a-z0-9_-]{0,63}$')][string]$Release)
$ErrorActionPreference = 'Stop'
$repo = Split-Path $PSScriptRoot -Parent
$browser = Join-Path $repo 'dist/pfadi-urstein/browser'
$destination = Join-Path $repo "dist/releases/$Release"
if (!(Test-Path -LiteralPath (Join-Path $browser 'index.html'))) { throw 'Zuerst npm run build ausführen.' }
if (Test-Path -LiteralPath $destination) { throw 'Diese Version existiert bereits. Eine neue Versionskennung verwenden.' }
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$staging = Join-Path $repo ('dist/releases/build-' + [guid]::NewGuid().ToString('N'))
[void][IO.Directory]::CreateDirectory($staging)
function Write-Zip([string]$Source, [string]$Prefix, [string]$FileName) {
    $zip = [IO.Compression.ZipFile]::Open((Join-Path $staging $FileName), 'Create')
    try {
        foreach ($file in Get-ChildItem -File -Recurse -LiteralPath $Source) {
            $relative = $file.FullName.Substring($Source.Length + 1).Replace('\','/')
            [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file.FullName, "$Prefix/$relative")
        }
    } finally { $zip.Dispose() }
}
Write-Zip (Join-Path $PSScriptRoot 'urstein-public') 'urstein-public' 'urstein-public.zip'
# The zip holds one folder named like the release. It is extracted inside wp-content/urstein on the server.
Write-Zip $browser $Release 'website.zip'
Move-Item -LiteralPath $staging -Destination $destination
Get-ChildItem -LiteralPath $destination -File | Get-FileHash -Algorithm SHA256 | Format-List
