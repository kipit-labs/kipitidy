# kipitidy

`@kipit-labs/kipitidy` on npm: the kipit-labs UI kit (shadcn-based React components + Tailwind v4 theme). Every
kipit-labs app uses it: kipitchat, kipitdocs, kipitfit, kipitiny, kipitrek, kipitshare and kipitspend in `web/`, kipitid
in `web/app`, `web/accounts` and `web/social`. So do apps outside the org.

## Rules
- One flat `src/`: one file per component, exported from `src/index.ts` (and reachable as `@kipit-labs/kipitidy/<file>`).
- Relative imports with `.js` (`"./button.js"`): tsc doesn't rewrite `@/` aliases in `dist/`. After `shadcn add`,
  turn its `@/x` imports into `./x.js`.
- No product code or branding: no app's logo, API, routes or wording. Kit-level only.
- Tokens, fonts and kit CSS live in `theme.css`; `@source "./dist"` there makes the consumer's Tailwind scan the
  components. Consumers do `@import "tailwindcss"; @import "@kipit-labs/kipitidy/theme.css";`.
- `react`, `react-dom`, `sonner`, `next-themes` and `tailwindcss` are peers: they hold app-wide state (contexts, the
  toast store) and must be the app's single copy. Everything else the kit imports is a dependency.
- `recharts` is an optional peer: the app passes its own charts into `ChartContainer`, so both must share one copy;
  apps without charts don't install it. Same for CodeMirror (`@codemirror/*`, `@lezer/highlight`) and `HtmlEditor`:
  two copies of `@codemirror/state` break its extensions.
- The apps' demos: `src/demo-*.ts` (reached by file, not in `src/index.ts`) and the Go module in `demo/`, released
  together under one version. A change to what crosses between the two (`kipitReady`, the answers) is breaking.
- A renamed or removed export, prop or token is breaking: `feat!:` / `fix!:`, and the PR says what each app that uses it must
  change (grep them all, not only kipitiny). `@kipit-labs/accounts` and `@kipit-labs/social` accept any version below
  1.0.0, so nothing warns their users about a breaking minor: check those two first.
- The Claude Design sync lives in `.design-sync/` (read its `NOTES.md` before touching it).

## Commands
`pnpm build` / `pnpm test` (runs on `dist/`) / `pnpm test:go` (`demo/`) / `pnpm typecheck` / `pnpm design:build`. Workflows for features, fixes and releases: `.agents/skills/{feature,fix,release}/SKILL.md` (plain markdown, any agent can follow them).
