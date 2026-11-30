# RC Trips — shared working rules (both Claude accounts)

Two Claude accounts work on this project alternately. This repo is the shared memory. Act as one developer.

## Start of every session (keep it cheap)
1. `git pull` (or `git fetch --depth=20 origin main && git log --oneline -15 origin/main`).
2. Read `PROJECT_STATUS.md` → "Next steps" and "In progress". Read only the files those point to.
3. Verify live state before trusting the doc (admin list / public page / `git diff`), then continue exactly where it stopped.
4. Never redo completed work. Never ask the user for progress that is recorded here.

## After every significant task
- Update `PROJECT_STATUS.md`: what was done (with package/record IDs), files changed, pending, bugs, exact next step. Add one line to "Task history" (date, account if known, summary).
- Commit small and often, `git pull --rebase` before `git push`. Never force-push. Never overwrite or revert another account's changes; if they conflict, keep both and note it in the status file.
- Before creating anything on rctrips.com admin, re-check the admin list for an existing record (the other account may have created it). Update, don't duplicate.

## Token economy
Read only relevant files and recent diffs, no full-repo scans. Short outputs. No repeated explanations. Batch related tool calls.

## Project: rctrips.com admin (CodeIgniter site, no source in this repo)
- Admin: https://rctrips.com/admin (role select = Super Admin). Credentials come from the user; never commit them. Scripts read env `RCTRIPS_ADMIN_EMAIL`, `RCTRIPS_ADMIN_PASSWORD`.
- Network hosts needed: rctrips.com, www.rctrips.com (+ image sources as needed).
- Upload pipeline: `tools/admin/` (Playwright + Python). See PROJECT_STATUS.md → "How the site works" before touching it.

## Image generation (Codex + ChatGPT Plus)
- Always generate images with the Codex CLI signed in with the ChatGPT Plus account. Never use or ask for an OpenAI API key; never call api.openai.com.
  - Setup: `npm install -g @openai/codex`; `codex login status`; if logged out run `codex login --device-auth` in background, give user https://auth.openai.com/codex/device + code. Hosts: auth.openai.com, chatgpt.com.
  - `codex exec --sandbox workspace-write --skip-git-repo-check "Use your built-in image generation tool to create: <desc>. Save it as <name>.png in the current directory." < /dev/null` (copies also in ~/.codex/generated_images/).
- Reference images: add `-i ref1.png -i ref2.png`; `-i` is variadic so put the prompt after `--`.
- Edits: start the prompt with "The exact same image as the reference: same character, same face, same camera angle, same scale, same outfit, same style, plain pure white background. The ONLY change: ...".
- Batch: `tools/imagegen/run.sh <name> <ref1[,ref2]> <description> [portrait|landscape|square]`; `python3 tools/imagegen/launch.py jobs.tsv` (3 parallel; TSV: name, refs, prompt, orientation).
- If blocked by the safety check, reword (avoid body-part words) and retry once.
- Commit generated images (final crops go in `assets/images/`).
