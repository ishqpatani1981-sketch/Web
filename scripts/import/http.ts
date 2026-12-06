import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { REQUEST_DELAY_MS, USER_AGENT } from "./config";

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function exists(file: string, minBytes = 1): Promise<boolean> {
  try {
    return (await stat(file)).size >= minBytes;
  } catch {
    return false;
  }
}

async function fetchWithRetry(url: string, attempts = 4): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT },
        redirect: "follow",
        signal: AbortSignal.timeout(90_000),
      });
      if (res.ok) return res;
      // 404 / 410 are definitive: do not retry
      if (res.status === 404 || res.status === 410) {
        throw Object.assign(new Error(`HTTP ${res.status} for ${url}`), { definitive: true });
      }
      lastError = new Error(`HTTP ${res.status} for ${url}`);
    } catch (error) {
      if ((error as { definitive?: boolean }).definitive) throw error;
      lastError = error;
    }
    await sleep(2000 * (attempt + 1));
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

export interface CacheOptions {
  /** Use the cached copy if present instead of downloading again. */
  useCache: boolean;
  /** Never touch the network (fails if the file is not cached). */
  offline?: boolean;
}

/** Fetch an HTML page, caching it on disk. */
export async function getPage(url: string, cacheFile: string, opts: CacheOptions): Promise<string> {
  if ((opts.useCache || opts.offline) && (await exists(cacheFile, 1000))) {
    return readFile(cacheFile, "utf8");
  }
  if (opts.offline) throw new Error(`offline and not cached: ${url}`);
  const res = await fetchWithRetry(url);
  const html = await res.text();
  await mkdir(path.dirname(cacheFile), { recursive: true });
  await writeFile(cacheFile, html, "utf8");
  await sleep(REQUEST_DELAY_MS);
  return html;
}

/** Download a binary file (photo, floorplan, EPC) into the cache. */
export async function getFile(url: string, cacheFile: string, opts: CacheOptions): Promise<string> {
  if ((opts.useCache || opts.offline) && (await exists(cacheFile))) return cacheFile;
  if (opts.offline) throw new Error(`offline and not cached: ${url}`);
  const res = await fetchWithRetry(url);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length === 0) throw new Error(`empty body for ${url}`);
  await mkdir(path.dirname(cacheFile), { recursive: true });
  const tmp = `${cacheFile}.part`;
  await writeFile(tmp, buf);
  await rename(tmp, cacheFile);
  return cacheFile;
}

/** Run `worker` over `items` with a fixed concurrency. */
export async function pool<T, R>(items: T[], concurrency: number, worker: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  async function run() {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, run));
  return results;
}
