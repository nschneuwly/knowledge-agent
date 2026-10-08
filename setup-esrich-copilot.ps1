$ErrorActionPreference = 'Stop'
$repo = (git rev-parse --show-toplevel) -replace '/', '\'
if (-not (Test-Path "$repo\.github")) { Write-Error "Kein .github-Ordner gefunden unter $repo"; return }
$settingsFile = "$env:APPDATA\Code\User\settings.json"
if (-not (Test-Path $settingsFile)) { New-Item -ItemType File -Path $settingsFile -Force | Out-Null; '{}' | Set-Content $settingsFile -Encoding UTF8 }

function ConvertTo-OrderedHashtable {
    param($obj)
    if ($null -eq $obj) { return $null }
    if ($obj -is [System.Collections.IDictionary]) {
        $h = [ordered]@{}
        foreach ($k in $obj.Keys) { $h[$k] = ConvertTo-OrderedHashtable $obj[$k] }
        return $h
    }
    if ($obj -is [System.Management.Automation.PSCustomObject]) {
        $h = [ordered]@{}
        foreach ($p in $obj.PSObject.Properties) { $h[$p.Name] = ConvertTo-OrderedHashtable $p.Value }
        return $h
    }
    if ($obj -is [System.Collections.IEnumerable] -and -not ($obj -is [string])) {
        return @($obj | ForEach-Object { ConvertTo-OrderedHashtable $_ })
    }
    return $obj
}

$raw = Get-Content $settingsFile -Raw
$settings = if ([string]::IsNullOrWhiteSpace($raw)) { [ordered]@{} } else { ConvertTo-OrderedHashtable ($raw | ConvertFrom-Json) }
$map = [ordered]@{
    'chat.promptFilesLocations'       = "$repo\.github\prompts"
    'chat.instructionsFilesLocations' = "$repo\.github\instructions"
    'chat.modeFilesLocations'         = "$repo\.github\skills"
}
foreach ($key in $map.Keys) {
    $path = $map[$key]
    if (-not (Test-Path $path)) { Write-Host "skip  $key  (Ordner fehlt: $path)"; continue }
    if (-not $settings.Contains($key)) { $settings[$key] = [ordered]@{} }
    $settings[$key][$path] = $true
    Write-Host "OK   $key -> $path"
}
$settings | ConvertTo-Json -Depth 20 | Set-Content $settingsFile -Encoding UTF8
Write-Host ""
Write-Host "Verifikation:"
foreach ($key in $map.Keys) {
    if (-not $settings.Contains($key)) { continue }
    foreach ($p in $settings[$key].Keys) {
        $count = if (Test-Path $p) { (Get-ChildItem $p -Recurse -File -ErrorAction SilentlyContinue).Count } else { 0 }
        $mark = if (Test-Path $p) { 'OK' } else { 'XX' }
        Write-Host "  $mark  $p  ($count files)"
    }
}
Write-Host ""
Write-Host "-> VS Code neu starten, damit die Settings greifen."
