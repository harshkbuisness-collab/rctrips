#!/usr/bin/env bash
# Usage: run.sh <name> <ref1[,ref2]> <description> [orientation]
set -u
name="$1"; refs="${2:-}"; desc="$3"; orient="${4:-square}"
root="$(cd "$(dirname "$0")" && pwd)"; job="$root/job_$name"
mkdir -p "$job" "$root/images"
args=()
IFS=',' read -ra R <<< "$refs"
for r in "${R[@]}"; do [ -n "$r" ] && [ -f "$r" ] && cp "$r" "$job/" && args+=(-i "$(basename "$r")"); done
cd "$job"; rm -f "$name.png"; touch .start
# prompt goes BEFORE -i (the -i flag takes multiple values and would swallow the prompt)
codex exec --sandbox workspace-write --skip-git-repo-check \
  "Use your built-in image generation tool to create: $desc. Orientation: $orient. Save it as $name.png in the current directory." \
  "${args[@]}" < /dev/null > codex.log 2>&1
if [ ! -f "$name.png" ]; then  # fallback: newest file in ~/.codex/generated_images
  f=$(find ~/.codex/generated_images -type f -newer .start 2>/dev/null | xargs -r ls -t | head -1)
  [ -n "$f" ] && cp "$f" "$name.png"
fi
[ -f "$name.png" ] && cp "$name.png" "$root/images/$name.png" && echo "OK $name" || { echo "FAIL $name (see $job/codex.log)"; exit 1; }
