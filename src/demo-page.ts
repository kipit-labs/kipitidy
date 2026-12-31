// An app's demo on its website: the app and its server (demo-worker.ts), both in the visitor's tab. A service worker
// (demo-sw.ts) hands the server the app's requests to /api. Reloading starts it over.
import type { DemoAnswer, DemoAsk } from "./demo-worker.js";

export type DemoServer = {
  worker: Worker;
  /** Has the server answer a request that isn't the app's: a made-up person's, or one to look into. */
  ask(ask: DemoAsk): Promise<DemoAnswer>;
  /** Hands the app's worker a message of its own, and gives its answer. */
  order<T = void>(data: object | string, transfer?: Transferable[]): Promise<T>;
};

export type DemoOptions = {
  /** The app's worker, `new Worker(new URL("./server.ts", import.meta.url), { type: "module" })`. */
  worker: () => Worker;
  /** The demo's folder, `import.meta.env.BASE_URL`. */
  base: string;
  texts: { starting: string; unsupported: string; stuck: string; failed: (error: string) => string };
  /** How much of the bar is the download: the rest is the server's start and its made-up data. */
  downloaded?: number;
  /** Once the server answers, before the app opens: enters the made-up data, and says how far it is, 0 to 1. */
  prepare: (server: DemoServer, progress: (done: number) => void) => unknown;
  /** Opens the app, `() => import("../main")`. */
  open: () => unknown;
};

/** The language the website's page asks for, `?lang=`, taken off the address. */
export function takeLanguage(): string | null {
  const url = new URL(location.href);
  const lang = url.searchParams.get("lang");
  if (lang) history.replaceState(null, "", url.pathname);
  return lang;
}

/** Waits for the service worker to take this page's requests. */
async function control(base: string) {
  const sw = navigator.serviceWorker;
  await sw.register(`${base}demo-sw.js`, { scope: base });
  if (sw.controller) return;
  const taken = new Promise((resolve) => sw.addEventListener("controllerchange", resolve, { once: true }));
  await sw.ready;
  // A page reloaded past its cache is never taken: reloaded once more, it is.
  await Promise.race([taken, new Promise((resolve) => setTimeout(resolve, 1000))]);
  if (!sw.controller) {
    location.reload();
    await new Promise(() => {});
  }
}

/** The server's answer to data, on a port of its own. */
function send<T>(worker: Worker, data: unknown, transfer: Transferable[]): Promise<T> {
  const { port1, port2 } = new MessageChannel();
  return new Promise((resolve, reject) => {
    port1.onmessage = ({ data }) => {
      port1.close();
      if (data === null) reject(new Error("the demo's server failed"));
      else resolve(data);
    };
    worker.postMessage(data, [port2, ...transfer]);
  });
}

async function start({ worker: make, base, texts, downloaded = 0.85, prepare }: DemoOptions, bar: HTMLProgressElement) {
  if (!("serviceWorker" in navigator)) throw new Error(texts.unsupported);
  const show = (value: number) => (bar.value = Math.max(bar.value, value));
  const worker = make();
  await new Promise<void>((resolve, reject) => {
    worker.addEventListener("message", ({ data }: MessageEvent<unknown>) => {
      if (typeof data === "number") show(data * downloaded);
      else if (data === "ready") resolve();
      else if (typeof data === "string") reject(new Error(data));
    });
    worker.addEventListener("error", (e) => reject(new Error(e.message)));
  });
  // Only now: a page left while it registers its service worker can leave WebKit installing it until the browser is quit.
  await Promise.race([control(base), new Promise((_, reject) => setTimeout(() => reject(new Error(texts.stuck)), 10_000))]);
  navigator.serviceWorker.addEventListener("message", (e: MessageEvent<DemoAsk>) => worker.postMessage(e.data, [e.ports[0], e.data.body]));
  navigator.serviceWorker.startMessages();
  // No passkeys: one would stay on the visitor's device once its account is gone. The app says so where it offers them.
  Reflect.deleteProperty(window, "PublicKeyCredential");
  localStorage.setItem("kipitidy.install-dismissed", "1"); // the demo isn't to install
  const server: DemoServer = {
    worker,
    ask: (ask) => send(worker, ask, [ask.body]),
    order: async <T>(data: object | string, transfer: Transferable[] = []) => (await send<{ done: T }>(worker, data, transfer)).done,
  };
  await prepare(server, (done) => show(downloaded + (1 - downloaded) * Math.min(done, 1)));
}

/** Starts the demo, on the loading screen demo-vite.ts puts in the page, which says so when it can't. */
export async function startDemo(options: DemoOptions) {
  const { texts, open } = options;
  const status = document.querySelector<HTMLElement>(".demo-start p")!;
  const bar = document.querySelector<HTMLProgressElement>(".demo-start progress")!;
  status.textContent = texts.starting;
  bar.setAttribute("aria-label", texts.starting);
  try {
    await start(options, bar);
    bar.value = 1;
    await open();
  } catch (err) {
    console.error(err);
    bar.remove();
    status.textContent = texts.failed(err instanceof Error ? err.message : String(err));
  }
}

/**
 * Gives the files that links to /api download, or open in a tab: the browser's own request for one goes past the
 * service worker, so the page asks for it.
 */
export function giveFiles() {
  document.addEventListener("click", (e) => void give(e), true);
}

async function give(e: MouseEvent) {
  const link = (e.target as Element).closest?.<HTMLAnchorElement>('a[download][href^="/api/"], a[target="_blank"][href^="/api/"]');
  if (!link) return;
  e.preventDefault();
  const tab = link.hasAttribute("download") ? null : window.open(""); // now: later isn't the click any more
  const res = await fetch(link.href);
  if (!res.ok) return tab?.close();
  const file = document.createElement("a");
  file.href = URL.createObjectURL(await res.blob());
  if (tab) {
    tab.location.replace(file.href); // kept as long as this page: the tab may be reloaded
    return;
  }
  file.download = link.download || (res.headers.get("Content-Disposition")?.match(/filename="?([^";]+)/)?.[1] ?? link.href.split("/").pop()!);
  file.click();
  setTimeout(() => URL.revokeObjectURL(file.href), 60_000);
}
