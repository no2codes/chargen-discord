import { ensureDir } from "@std/fs/ensure-dir";
import type { SearchCache } from "../../types/item.ts";

// ----- Paths -----
const CACHE_DIR = "./cache";
const CACHE_PATH = `${CACHE_DIR}/items.json`;

// SAVE CACHE -----------------------------------------
export async function saveCache(cache: SearchCache) {
  await ensureDir(CACHE_DIR);
  await Deno.writeTextFile(CACHE_PATH, JSON.stringify(cache, null, 2));
}

// LOAD CACHE -----------------------------------------
export async function loadCache(): Promise<SearchCache | null> {
  try {
    const text = await Deno.readTextFile(CACHE_PATH);
    return JSON.parse(text) as SearchCache;
  } catch {
    return null;
  }
}
