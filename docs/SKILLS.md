# Installed Claude skills (per machine — reinstall in each new container)
```bash
for x in "coreyhaines31/marketingskills marketing-skills@marketingskills" "AgriciDaniel/claude-blog claude-blog@agricidaniel-blog" "AgriciDaniel/claude-seo claude-seo@agricidaniel-claude-seo" "blader/humanizer humanizer@humanizer" "conorbronsdon/avoid-ai-writing avoid-ai-writing@conorbronsdon-skills"; do set -- $x; claude plugin marketplace add $1; claude plugin install $2 --scope user; done
git clone --depth 1 https://github.com/zubair-trabzada/geo-seo-claude /tmp/geo && bash /tmp/geo/install.sh </dev/null
git clone --depth 1 https://github.com/Illyism/seo-skills /tmp/seos && for d in $(find /tmp/seos -name SKILL.md -not -path '*/.git/*' | xargs -n1 dirname); do cp -rn $d ~/.claude/skills/; done
git clone --depth 1 https://github.com/TheCraigHewitt/seomachine ~/seomachine   # workspace; run claude inside it
```
Security-reviewed 2026-11-30 (no exfiltration/obfuscation; API calls only with user keys). Skipped: Ryze open-seo-mcp-skills (third-party MCP connector).
Recommended: topic research `claude-seo:seo-cluster` + `seo-content-brief`; writing `claude-blog:blog-write`; internal links `internal-linking`; humanize `avoid-ai-writing` then `humanizer`.
Optional keys: DataForSEO, GSC/GA4 OAuth, GEMINI_API_KEY (exists in env), Ahrefs/Moz/Firecrawl, Pexels/Unsplash.
