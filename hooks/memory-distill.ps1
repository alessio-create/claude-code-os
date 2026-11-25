# SessionEnd hook: distill a finished session into memory + journal.md. ASCII only, PowerShell 5.1+.
# Hook mode (no args): reads the hook JSON on stdin, applies guards, starts itself detached as worker.
# Worker mode: -Transcript <path> -Mem <memory dir>. Logs to ~/.claude/memory-distill.log
# Memory dir: $env:CLAUDE_MEMORY_DIR if set, else Claude Code's auto-memory folder for the session's cwd.
param([string]$Transcript = '', [string]$Mem = '')

$log = Join-Path $env:USERPROFILE '.claude\memory-distill.log'
function Log($m) { "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') $m" | Out-File -FilePath $log -Encoding utf8 -Append }

if (-not $Transcript) {
    if ($env:CLAUDE_MEMORY_DISTILL) { exit 0 }          # the distill session itself: no recursion
    try { $in = [Console]::In.ReadToEnd() | ConvertFrom-Json } catch { exit 0 }
    $t = $in.transcript_path
    if (-not $t -or -not (Test-Path $t)) { exit 0 }
    if ((Get-Item $t).Length -lt 80KB) { exit 0 }       # short sessions: nothing durable
    $m = $env:CLAUDE_MEMORY_DIR
    if (-not $m) {
        # Claude Code keys project folders by the cwd with every non-alphanumeric char replaced by '-'
        $slug = [regex]::Replace([string]$in.cwd, '[^A-Za-z0-9]', '-')
        $m = Join-Path $env:USERPROFILE ".claude\projects\$slug\memory"
    }
    if (-not (Test-Path $m)) { New-Item -ItemType Directory -Force $m | Out-Null }
    Start-Process powershell -WindowStyle Hidden -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$PSCommandPath`"", '-Transcript', "`"$t`"", '-Mem', "`"$m`"")
    exit 0
}

# ---- worker ----
$env:CLAUDE_MEMORY_DISTILL = '1'
Log "start $Transcript"
# Keep only the conversation text (no tool calls/results, no system reminders), last ~150 KB.
# Transcripts can reach hundreds of MB: read only the last 20 MB, skip huge lines (images, tool dumps).
$parts = New-Object System.Collections.Generic.List[string]
$fs = [IO.File]::Open($Transcript, 'Open', 'Read', 'ReadWrite')
if ($fs.Length -gt 20MB) { [void]$fs.Seek(-20MB, 'End') }
$sr = New-Object IO.StreamReader($fs, [Text.Encoding]::UTF8)
if ($fs.Position -gt 0) { [void]$sr.ReadLine() }       # drop the partial first line
while ($null -ne ($line = $sr.ReadLine())) {
    if ($line.Length -gt 500000 -or $line -notmatch '"type":"(user|assistant)"') { continue }
    try { $o = $line | ConvertFrom-Json } catch { continue }
    if ($o.type -ne 'user' -and $o.type -ne 'assistant') { continue }
    $c = $o.message.content
    $texts = if ($c -is [string]) { @($c) } else { @($c | Where-Object { $_.type -eq 'text' } | ForEach-Object { $_.text }) }
    foreach ($x in $texts) {
        $x = [regex]::Replace($x, '(?s)<system-reminder>.*?</system-reminder>', '').Trim()
        if ($x) { $parts.Add("[$($o.type)] $x") }
    }
}
$sr.Close()
$text = $parts -join "`n`n"
if ($text.Length -gt 150000) { $text = $text.Substring($text.Length - 150000) }
$excerpt = Join-Path $env:TEMP ("distill-" + [IO.Path]::GetFileNameWithoutExtension($Transcript) + '.txt')
[IO.File]::WriteAllText($excerpt, $text, (New-Object Text.UTF8Encoding $false))

$prompt = @"
You distill ONE finished Claude Code session into the user's persistent memory.
Transcript excerpt (user + assistant text only): $excerpt
Memory folder: $Mem (index: MEMORY.md, one line per memory; one fact per file, with the frontmatter used by the existing files).

1. The excerpt is your ONLY source of new facts. Read it first and fully. Then read MEMORY.md and only the memory files its topics touch. Never record changes you merely notice in the memory folder (other sessions write there too).
2. Save only DURABLE things: the user's preferences and corrections (type feedback, with Why / How to apply), project state changes and decisions with absolute dates, pointers to external resources. Skip chat-only details.
3. The session often saved its own memories already. If the fact is already in a file, do nothing. Update an existing file instead of creating a duplicate; keep its frontmatter. New file: add its line to MEMORY.md.
4. Never write passwords, tokens, keys or personal data of third parties.
5. Append at the VERY END of journal.md (never in the middle): '## YYYY-MM-DD . <topic>' plus 1-3 bullets on what was done and what is next.
Output: one line per file changed, or 'nothing new'.
"@
Set-Location $Mem
$out = $prompt | & claude -p --model sonnet --add-dir $Mem --allowedTools Read Glob Grep Edit Write 2>&1
Log ("exit $LASTEXITCODE :: " + (($out | Out-String).Trim() -replace '\s+', ' '))
Remove-Item $excerpt -ErrorAction SilentlyContinue
