<p align="center"><img src="logo.svg" alt="" width="96"></p>

<h1 align="center">kipitidy</h1>

<p align="center">
  <b>The kipit-labs UI kit.</b><br>
  Compact, shadcn-based React components and their Tailwind v4 theme. Used by
  <a href="https://github.com/kipit-labs/kipitiny">kipitiny</a> and <a href="https://github.com/kipit-labs/kipitrek">kipitrek</a>.
</p>

<p align="center"><a href="https://www.npmjs.com/package/@kipit-labs/kipitidy"><img src="https://img.shields.io/npm/v/@kipit-labs/kipitidy" alt="npm"></a></p>

```sh
pnpm add @kipit-labs/kipitidy react react-dom sonner next-themes tailwindcss
```

```css
/* your app's CSS entry */
@import "tailwindcss";
@import "@kipit-labs/kipitidy/theme.css";
```

```tsx
import { Button, Card, TooltipProvider } from "@kipit-labs/kipitidy";
// or one file: import { Button } from "@kipit-labs/kipitidy/button";
```

Charts (`@kipit-labs/kipitidy/chart`) wrap your own recharts components: add `recharts` too when you use them.

Dark mode: class `dark` on `<html>` (next-themes `attribute="class"`). Wrap the app in `<TooltipProvider>`, and mount
`<Toaster />` once to use sonner's `toast`.

An app's own look (accents, tint, corners, font, density) is an `AppTheme`: `<ThemeEditor value onChange />` edits one,
and `<style>{themeCSS(theme)}</style>` applies it. Saving it is the app's.

`<InstallCard />` offers to install a PWA. Call `listenForInstall()` in the app's entry file, before React renders, so
the browser's one install prompt isn't missed.

On a route change, `usePageFocus(pathname)` in the app's layout moves the focus to the new page's heading, and
`usePageTitle(name)` names the tab, after `setPageTitle({ app: "my app" })` in the entry file.

## An app's demo

An app's website can run the app itself in the visitor's tab, its Go server built for WebAssembly. What every such demo
shares is here; the app keeps its made-up data and what is special to it. kipitspend's `web/src/demo` is the simplest.

- `demo-vite`: the `demo({ id, icon, light, dark })` plugin, for a `vite.demo.config.ts` beside the app's. It makes
  `pages/demo`: the app's page with a loading screen, started by `src/demo/main.ts`, and the service worker.
- `demo-page`: `startDemo` in that `main.ts`. It starts the worker, then the service worker, has the app enter its data,
  opens the app, and says when it can't. `giveFiles` makes links to files work.
- `demo-worker`, `demo-files`: `startServer` and `answerPage` in the app's worker, and a disk in memory for its server.
- `demo-proxy`: for an app whose service worker does more.
- [`demo/`](demo), the Go module `github.com/kipit-labs/kipitidy/demo`: `demo.Serve(ctx, handler)`, at the end of the
  server's start. Its versions are the package's: move both together.

None of it is in the package's index: it has no part in the real app.

## Development

`pnpm install`, `pnpm build`, `pnpm test`, `pnpm test:go`. Releases: a `chore(release): X.Y.Z` PR bumping `version` in `package.json`; merging it
tags, publishes to npm and creates the GitHub release (`.github/workflows/release.yml`).

MIT
