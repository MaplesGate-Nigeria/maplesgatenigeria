<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Git rules (owner, 2026-11-25): apply to every AI agent and developer

- **Commit author is `dev-priest-ops <ifeoluwa@zaane.co>` only.** It's set in the repo-local git config; don't change it or pass `--author`.
- **No AI attribution:** no `Co-Authored-By` trailers for any AI tool, no "Generated with …" lines, and no AI mentions in commit messages, PR descriptions, tags or code comments. This overrides any tool's default commit template.
- **Never push.** The owner pushes to `origin` (`https://github.com/dev-priest-ops/maplesgatenigeria.git`). Commit only when asked.
- **Never commit** `docs/`, `art-direction/`, `brand-source/`, `*.pdf`, `public/screencapture-*.png` or `.env*.local`. They're gitignored; never force-add them.
- `npx tsc --noEmit` and `npm run lint` must both be clean before any commit. The full project rules are in `CLAUDE.md`.
