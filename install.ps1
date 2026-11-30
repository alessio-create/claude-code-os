# Installs Claude Code OS into ~/.claude. Never overwrites a file you already have.
$ErrorActionPreference = 'Stop'
$src = $PSScriptRoot
$dst = Join-Path $env:USERPROFILE '.claude'

foreach ($dir in 'agents', 'skills', 'lessons', 'hooks') {
    Get-ChildItem -Recurse -File (Join-Path $src $dir) | ForEach-Object {
        $target = Join-Path $dst ($_.FullName.Substring($src.Length + 1))
        if (Test-Path $target) { Write-Host "skip   $target (exists)"; return }
        New-Item -ItemType Directory -Force (Split-Path $target) | Out-Null
        Copy-Item $_.FullName $target
        Write-Host "added  $target"
    }
}

$hook = (Join-Path $dst 'hooks\memory-distill.ps1') -replace '\\', '/'
Write-Host @"

Done. Three manual steps:
1. Copy CLAUDE.md.example to $dst\CLAUDE.md (or merge it into yours).
2. Turn on the hooks you want: copy their entries from $dst\hooks\settings.example.json
   into the "hooks" section of $dst\settings.json. Nothing runs until you do.
3. Turn on the memory hook: add this to $dst\settings.json under "hooks":
   "SessionEnd": [{ "hooks": [{ "type": "command", "command": "powershell -NoProfile -ExecutionPolicy Bypass -File $hook", "timeout": 15 }] }]
"@
