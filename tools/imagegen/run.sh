#!/usr/bin/env bash
# Usage: ./run.sh <name> <ref1[,ref2]> <description> [orientation]
#   orientation: portrait (1024x1536, 2:3) | landscape (1536x1024, 3:2) | square (1024x1024, 1:1, default)
#   refs: comma-separated paths, or "" / "-" for none
# Generates <name>.png with the Codex CLI (ChatGPT Plus login, no API key).
set -euo pipefail

name="$1"; refs="${2:-}"; desc="$3"; orient="${4:-square}"
dir="$(cd "$(dirname "$0")" && pwd)"
job="$dir/job_$name"
mkdir -p "$job"

args=()
if [ -n "$refs" ] && [ "$refs" != "-" ]; then
  IFS=',' read -ra R <<< "$refs"
  for r in "${R[@]}"; do
    [ -z "$r" ] && continue
    cp "$r" "$job/"
    args+=(-i "$(basename "$r")")
  done
fi

case "$orient" in
  portrait)  size="portrait 1024x1536 pixels (2:3 aspect ratio)" ;;
  landscape) size="landscape 1536x1024 pixels (3:2 aspect ratio)" ;;
  *)         size="square 1024x1024 pixels (1:1 aspect ratio)" ;;
esac

pre=""
[ ${#args[@]} -gt 0 ] && pre="Use the attached reference image(s). "
prompt="${pre}Use your built-in image generation tool to create: ${desc} Image size: ${size}. Save it as ${name}.png in the current directory."

cd "$job"
# -i is variadic, so the prompt goes after "--"; stdin from /dev/null so parallel runs never block.
codex exec --sandbox workspace-write --skip-git-repo-check "${args[@]}" -- "$prompt" < /dev/null > codex.log 2>&1 || true

if [ -f "$job/$name.png" ]; then
  cp "$job/$name.png" "$dir/$name.png"
  echo "OK $name -> $dir/$name.png"
else
  echo "FAIL $name (see $job/codex.log)"; exit 1
fi
