// What a demo's service worker does. demo-sw.ts is the usual one; an app with more to answer has its own.
import type { DemoAnswer, DemoAsk } from "./demo-worker.js";

// TypeScript's own service worker types clash with a page's, which the kit is built with.
type Client = { url: string; postMessage(data: unknown, transfer: Transferable[]): void };
type FetchEvent = ExtendableEvent & { request: Request; clientId: string; respondWith(res: Promise<Response>): void };
type ExtendableEvent = Event & { waitUntil(done: Promise<unknown>): void };
type Scope = {
  location: Location;
  clients: { claim(): Promise<void>; get(id: string): Promise<Client | undefined>; matchAll(of: { type: "window" }): Promise<Client[]> };
  skipWaiting(): Promise<void>;
  addEventListener(type: "install" | "activate", listener: (e: ExtendableEvent) => void): void;
  addEventListener(type: "fetch", listener: (e: FetchEvent) => void): void;
};
const scope = globalThis as unknown as Scope;

/** The demos open in the browser, each with a server of its own. */
export const demoClients = () => scope.clients.matchAll({ type: "window" });

/** A page's server's answer to request, null when it failed. */
export function askClient(client: Client, request: Request, url: string, body: ArrayBuffer): Promise<DemoAnswer | null> {
  const { port1, port2 } = new MessageChannel();
  const answered = new Promise<DemoAnswer | null>((resolve) => (port1.onmessage = (m) => resolve(m.data)));
  client.postMessage({ method: request.method, url, headers: [...request.headers], body } satisfies DemoAsk, [port2, body]);
  return answered;
}

export function answerResponse(answer: DemoAnswer | null): Response {
  if (!answer) return Response.error();
  const empty = [204, 304].includes(answer.status);
  return new Response(empty ? null : answer.body, { status: answer.status, headers: answer.headers });
}

async function ask({ request, clientId }: FetchEvent) {
  const client = await scope.clients.get(clientId);
  if (!client) return Response.error();
  return answerResponse(await askClient(client, request, request.url, await request.arrayBuffer()));
}

/**
 * Hands each page's requests to /api, and kipitid's to /oidc, to the server that page runs, images and downloads included, and finds under the
 * demo's folder the files the app asks for at the root. page is the file an address of the app opens, own the app's
 * answer to a request it has another for.
 */
export function serveDemo({ page = (_url, base) => base, own }: {
  page?: (url: URL, base: string) => string;
  own?: (request: Request, url: URL, base: string) => Promise<Response> | undefined;
} = {}) {
  const base = new URL("./", scope.location.href).pathname;
  scope.addEventListener("install", () => void scope.skipWaiting());
  scope.addEventListener("activate", (e) => e.waitUntil(scope.clients.claim()));
  scope.addEventListener("fetch", (e) => {
    const url = new URL(e.request.url);
    if (url.origin !== scope.location.origin) return;
    if (e.request.mode === "navigate") {
      // GitHub Pages has no page at the app's addresses: a reload gets the app.
      if (url.pathname.startsWith(base)) e.respondWith(fetch(page(url, base)));
      return;
    }
    const mine = own?.(e.request, url, base);
    if (mine) e.respondWith(mine);
    else if (/^\/(api|oidc)\//.test(url.pathname)) e.respondWith(ask(e));
    else if (!url.pathname.startsWith(base)) e.respondWith(fetch(base + url.pathname.slice(1)));
  });
}
