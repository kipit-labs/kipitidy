// A demo's server: the app's own, built for WebAssembly (Go's side is ../demo), run in a worker so the page stays smooth.
// The app's worker says what it is made of; the page (demo-page.ts) hands it the requests.

/** A request handed to the demo's server, and its answer. A large body is a Blob. */
export type DemoAsk = { method: string; url: string; headers: [string, string][]; body: ArrayBuffer };
export type DemoAnswer = { status: number; headers: [string, string][]; body: Uint8Array<ArrayBuffer> | Blob };
export type DemoHandle = (method: string, url: string, headers: [string, string][], body: Uint8Array) => Promise<DemoAnswer>;

type Go = { env: Record<string, string>; importObject: WebAssembly.Imports; run(i: WebAssembly.Instance): Promise<void> };
const scope = globalThis as unknown as { fs: unknown; Go: new () => Go; kipitReady: (...given: unknown[]) => void; postMessage(data: unknown): void };

let size = 0;
let read = 0;

/** The file at url as it is. The page is told how far the files asked for are, all together. */
export async function download(url: string): Promise<Response> {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`${url.split("/").pop()}: ${res.status}`);
  size += Number(res.headers.get("Content-Length"));
  const counted = new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
    transform(part, to) {
      read += part.length;
      if (size) scope.postMessage(Math.min(read / size, 1));
      to.enqueue(part);
    },
  });
  return new Response(res.body.pipeThrough(counted));
}

/** The same, of a file the build gzipped: GitHub Pages wouldn't. */
export async function unzip(url: string): Promise<Response> {
  const res = await download(url);
  return new Response(res.body!.pipeThrough(new DecompressionStream("gzip")), { headers: { "Content-Type": "application/wasm" } });
}

/** The program in a gzipped file. */
export const compile = (url: string) => WebAssembly.compileStreaming(unzip(url));

/**
 * Starts the server, and gives what its demo.Serve hands over: what answers requests, then the app's own functions.
 * runtime is the address of Go's wasm_exec.js, files what memoryFiles gives, for a server that writes some.
 */
export async function startServer<Own extends unknown[] = []>({ program, runtime, env, files }: {
  program: WebAssembly.Module | Promise<WebAssembly.Module>;
  runtime: string;
  env: Record<string, string>;
  files?: unknown;
}): Promise<[DemoHandle, ...Own]> {
  if (files) scope.fs = files; // before the runtime, which has one that only fails
  const [code] = await Promise.all([program, import(/* @vite-ignore */ new URL(runtime, location.origin).href)]);
  const go = new scope.Go();
  go.env = env;
  const instance = await WebAssembly.instantiate(code, go.importObject);
  return new Promise((resolve, reject) => {
    scope.kipitReady = (...given) => resolve(given as [DemoHandle, ...Own]);
    go.run(instance).then(() => reject(new Error("the server stopped")), reject);
  });
}

/**
 * Tells the page once the server is started, or why it isn't, then answers what it is handed. A message that isn't a
 * request is the app's own: order answers it (DemoServer.order), or takes its port.
 */
export function answerPage(started: Promise<DemoHandle>, order?: (data: never, port: MessagePort) => unknown) {
  started.then(
    () => scope.postMessage("ready"),
    (err: unknown) => scope.postMessage(String(err)),
  );
  addEventListener("message", async ({ data, ports: [port] }: MessageEvent) => {
    try {
      const handle = await started;
      if (!("method" in Object(data))) return void port.postMessage({ done: await order?.(data as never, port) });
      const { method, url, headers, body } = data as DemoAsk;
      const answer = await handle(method, url, headers, new Uint8Array(body));
      port.postMessage(answer, answer.body instanceof Blob ? [] : [answer.body.buffer]);
    } catch (err) {
      console.error(err);
      port?.postMessage(null);
    }
  });
}
