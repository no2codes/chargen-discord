// src/lib/item-search/itemLoader.ts
import db from "../../lib/db.ts";
import type { SearchItem } from "../../types/item.ts";
import { loadCache, saveCache } from "./itemCache.ts";

/** Load regular game items */
async function loadGameItems(): Promise<SearchItem[]> {
  const rows = await db<any[]>`
    SELECT
      id, name, path, category, itemgroup, link, comments
    FROM items_chargen c
    WHERE NOT EXISTS (
      SELECT 1 FROM items_ignored i WHERE i.id = c.id
    )
    ORDER BY id ASC
  `;

  return rows.map((row) => {
    let searchCategory = row.category.toLowerCase();
    if (row.itemgroup === "Weapon") {
      searchCategory = "weapon";
    }

    if (row.category === "Class") {
      searchCategory = "armor";
    }

    //Class
    return {
      id: row.id,
      name: row.name,
      path: row.path,
      category: row.category,
      searchCategory,
      itemgroup: row.itemgroup,
      link: row.link ?? null,
      gender: null,
      comments: row.comments?.toLowerCase() ?? null,
      kind: "item" as const,
    };
  });
}

/** Load hairs */
async function loadHairs(): Promise<SearchItem[]> {
  const rows = await db<any[]>`
    SELECT id::int, sname, sfile, sgen
    FROM hairs
    ORDER BY id ASC
  `;

  return rows.map((row) => ({
    id: row.id,
    name: row.sname,
    path: row.sfile,
    category: "Hair",
    searchCategory: "hair",
    itemgroup: "hair",
    link: null,
    gender: row.sgen,
    comments: null,
    kind: "hair" as const,
  }));
}

/** Combined loader with optional refresh */
export async function loadItems(
  refresh: boolean = false
): Promise<[SearchItem[], SearchItem[]]> {
  // If not refreshing, try to load from cache
  if (!refresh) {
    const cached = await loadCache();
    if (cached) return [cached.items, cached.hairs];
  }

  // Load fresh data from DB
  const items = await loadGameItems();
  const hairs = await loadHairs();

  // Update disk cache so next restart is fresh
  await saveCache({ items, hairs });

  return [items, hairs];
}
