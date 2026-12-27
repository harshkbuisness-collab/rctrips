Set up the OpenAI Codex CLI in this session so you can generate images with my ChatGPT Plus account.

RULES (must follow)
- I do NOT have an OpenAI API key. Never ask for one, never open a credential form for api.openai.com, and never call the OpenAI API directly.
- Use only the Codex CLI signed in with my ChatGPT account (device login). Network hosts needed: auth.openai.com and chatgpt.com (plus npm registry for the install).
- Never ask me to paste passwords or tokens in chat.

STEPS
1. Install: npm install -g @openai/codex
2. Check login: codex login status
3. If not logged in, start the device login in the background:
   codex login --device-auth
   Then show me the link https://auth.openai.com/codex/device and the one-time code it prints. I will open the link, sign in with my ChatGPT account and enter the code. Wait until codex login status says I am logged in.
   (If a host is blocked by the network, tell me which host so I can allow it.)
4. Test with one image:
   codex exec --sandbox workspace-write --skip-git-repo-check "Use your built-in image generation tool to create: a simple red circle on a white background. Save it as test.png in the current directory." < /dev/null
   Confirm test.png exists (copies are also in ~/.codex/generated_images/) and show it to me.

HOW TO USE AFTER SETUP
- New image: codex exec --sandbox workspace-write --skip-git-repo-check "Use your built-in image generation tool to create: <description>. Save it as <name>.png in the current directory." < /dev/null
- With reference images: add -i ref1.png -i ref2.png, and put the prompt after -- (because -i takes several files).
- Edits of an existing image: start the prompt with "The exact same image as the reference: same character, same face, same camera angle, same scale, same outfit, same style, plain pure white background. The ONLY change: ..."
- If the safety check blocks a prompt, reword it (avoid body-part words) and retry once.
- The login is per machine/session: a new cloud session needs codex login --device-auth again.

When setup is done, reply: "Codex connected" plus the test image.
