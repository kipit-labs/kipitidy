// Builds an app's demo for its website: a Vite plugin for the app's vite.demo.config.ts.
import type { Plugin } from "vite";

/** The loading screen's colours: text, the bar, what it fills and the page. */
type Colours = { ink: string; bar: string; track?: string; ground?: string };

export type DemoBuild = {
  /** The app's name and its folder on the website, `kipitrek`. */
  id: string;
  /** Its logo, a file at the app's root. */
  icon: string;
  light: Colours;
  /** `when`: the selector of an app that sets its theme before it loads, else the system's. */
  dark: Colours & { when?: string };
  /** The app's own service worker, else demo-sw.ts. */
  serviceWorker?: string;
};

/** What shows while the server downloads: in the page itself, before any script. */
function screen({ id, icon, light, dark }: DemoBuild) {
  const set = ({ ink, bar, track, ground }: Colours, [aTrack, aGround]: string[]) => `--ink: ${ink}; --bar: ${bar}; --track: ${track ?? aTrack}; --ground: ${ground ?? aGround};`;
  const night = `.demo-start { ${set(dark, ["#262626", "#0a0a0a"])} }`;
  return `<style>
  body { margin: 0; }
  .demo-start {
    ${set(light, ["#e5e5e5", "#fff"])}
    display: grid;
    min-height: 100svh;
    place-content: center;
    justify-items: center;
    padding: 1rem;
    background: var(--ground);
    color: var(--ink);
    font: 1rem/1.5 system-ui, sans-serif;
    text-align: center;
  }
  .demo-start img { width: 4rem; height: 4rem; border-radius: 27%; }
  .demo-start b { margin-top: 1rem; font-size: 1.5rem; letter-spacing: -0.02em; }
  .demo-start p { min-height: 1.5em; max-width: 26rem; margin: 0.25rem 0 0; opacity: 0.7; }
  .demo-start progress { width: min(16rem, 70vw); height: 6px; margin-top: 1.5rem; overflow: hidden; appearance: none; border: 0; border-radius: 3px; background: var(--track); }
  .demo-start progress::-webkit-progress-bar { background: var(--track); }
  .demo-start progress::-webkit-progress-value { border-radius: 3px; background: var(--bar); transition: width 0.3s; }
  .demo-start progress::-moz-progress-bar { border-radius: 3px; background: var(--bar); }
  ${dark.when ? `${dark.when} ${night}` : `@media (prefers-color-scheme: dark) { ${night} }`}
</style>
<div class="demo-start">
  <img src="${icon}" alt="" />
  <b>${id}</b>
  <p role="status"></p>
  <progress max="1" value="0"></progress>
</div>`;
}

/** The app's page, started by its src/demo/main.ts, in pages/demo, and the demo's service worker beside it. */
export function demo(build: DemoBuild): Plugin {
  return {
    name: "kipit-demo",
    config(app) {
      // index.html alone, not the app's other pages.
      for (const options of [app.build?.rolldownOptions, app.build?.rollupOptions]) if (options) delete options.input;
      return { base: `/${build.id}/demo/`, build: { target: "es2022", outDir: "pages/demo" } };
    },
    buildStart() {
      this.emitFile({ type: "chunk", id: build.serviceWorker ?? "@kipit-labs/kipitidy/demo-sw", fileName: "demo-sw.js" });
    },
    generateBundle(_, bundle) {
      const sw = bundle["demo-sw.js"];
      if (sw?.type !== "chunk" || sw.imports.length || sw.dynamicImports.length) throw new Error("demo-sw.js isn't whole: it shares code with the page");
    },
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        const swap = (from: string | RegExp, to: string) => {
          if (html.search(from) < 0) throw new Error(`index.html isn't as the demo expects: no ${from}`);
          html = html.replace(from, () => to);
        };
        swap('<div id="root"></div>', `<div id="root">${screen(build)}</div>`);
        swap(/\/src\/main\.tsx?/, "/src/demo/main.ts");
        swap("<title>", '<meta name="robots" content="noindex" />\n    <title>');
        return html.replace(/\s*<link rel="manifest"[^>]*>/, ""); // not to install
      },
    },
  };
}
