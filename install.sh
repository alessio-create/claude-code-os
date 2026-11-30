#!/usr/bin/env sh
# Installs Claude Code OS into ~/.claude. Never overwrites a file you already have.
set -e
src=$(cd "$(dirname "$0")" && pwd)
dst="$HOME/.claude"

for dir in agents skills lessons hooks; do
  (cd "$src" && find "$dir" -type f) | while read -r f; do
    if [ -e "$dst/$f" ]; then echo "skip   $dst/$f (exists)"; continue; fi
    mkdir -p "$(dirname "$dst/$f")"
    cp "$src/$f" "$dst/$f"
    echo "added  $dst/$f"
  done
done

echo
echo "Done. Two manual steps:"
echo "1. Copy CLAUDE.md.example to $dst/CLAUDE.md (or merge it into yours)."
echo "2. Turn on the hooks you want: copy their entries from $dst/hooks/settings.example.json"
echo "   into the \"hooks\" section of $dst/settings.json. Nothing runs until you do."
echo "The memory hook (hooks/memory-distill.ps1) is Windows PowerShell only for now."
