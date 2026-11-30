# Image generation (Codex + ChatGPT Plus)

- Always generate images with the Codex CLI (signed in with ChatGPT Plus via `codex login --device-auth`). Never use an OpenAI API key and never call api.openai.com directly.
  `codex exec --sandbox workspace-write --skip-git-repo-check "Use your built-in image generation tool to create: <description>. Save it as <name>.png in the current directory."`
  Generated files also land in `~/.codex/generated_images/`.
- Reference images: add `-i ref1.png -i ref2.png` to `codex exec`, AFTER the prompt (`-i` takes multiple values and swallows a prompt placed after it).
- Edits of an existing image: start the prompt with "The exact same image as the reference: same character, same face, same camera angle, same scale, same outfit, same style, plain pure white background. The ONLY change: ...".
- Batch: `./run.sh <name> <ref1[,ref2]> <description> [orientation]` copies refs into `job_<name>/`, runs `codex exec` there with `< /dev/null`, copies `<name>.png` back to `images/`. `./launch.py jobs.tsv` runs 3 jobs in parallel (TSV columns: name, refs, prompt, orientation).
- If an image is blocked by the safety check, reword the prompt (avoid body-part words like "buttocks") and retry once.
- Commit generated images (`images/`) to the repo so another machine can rebuild the work.

# Shared memory between Claude accounts
- Before any task: `git pull`, read `PROJECT_STATUS.md` and `git log --oneline -15`; verify against the live site/admin before trusting docs; continue from "Next steps".
- After every significant task: update `PROJECT_STATUS.md` (state, pending, bugs, exact next steps, history entry on top), commit and push. Never overwrite or delete another account's entries; pull/rebase before pushing.
- Keep token use low: read only relevant files and recent changes, no full-repo scans, short outputs.
- Never commit credentials (admin login stays with the owner).
