import MiniSearch from "minisearch";
import { loadItems } from "./itemLoader.ts";
import type { SearchItem } from "../../types/item.ts";

export let miniItems: MiniSearch<SearchItem>;
export let miniHairs: MiniSearch<SearchItem>;
export let byItemId = new Map<number, SearchItem>();
export let byHairId = new Map<number, SearchItem>();

// initial load
let [itemRows, hairRows] = await loadItems();

function buildIndexes() {
  byItemId = new Map();
  byHairId = new Map();

  for (const item of itemRows) byItemId.set(item.id, item);
  for (const hair of hairRows) byHairId.set(hair.id, hair);

  miniItems = new MiniSearch({
    fields: ["name", "searchCategory"],
    storeFields: [
      "id",
      "name",
      "path",
      "category",
      "searchCategory",
      "itemgroup",
      "link",
      "comments",
    ],
    searchOptions: { prefix: true, fuzzy: 0.2 },
  });

  miniHairs = new MiniSearch({
    fields: ["name", "searchCategory"],
    storeFields: [
      "id",
      "name",
      "path",
      "category",
      "searchCategory",
      "itemgroup",
      "link",
      "gender",
    ],
    searchOptions: { prefix: true, fuzzy: 0.2 },
  });

  miniItems.addAll(itemRows);
  miniHairs.addAll(hairRows);
}

buildIndexes();

// ---------------------------------------------------------------------------
// PUBLIC API
// ---------------------------------------------------------------------------
export class ItemSearch {
  // ----- Query -----
  static search(query: string, field: string) {
    if (field === "hair") return miniHairs.search(query);
    return miniItems.search(query).filter((x) => x.searchCategory === field);
  }

  static searchHairs(query: string) {
    return miniHairs.search(query);
  }

  static searchItems(query: string, field: string) {
    return miniItems.search(query).filter((x) => x.searchCategory === field);
  }

  static searchAny(query: string) {
    return miniItems.search(query);
  }

  static getItemById(id: number) {
    return byItemId.get(id);
  }

  static getHairById(id: number) {
    return byHairId.get(id);
  }

  static async reload() {
    console.log("[ItemSearch] Reloading items from DB.");

    const fresh = await loadItems(true);
    itemRows = fresh[0];
    hairRows = fresh[1];

    buildIndexes();

    console.log(
      `[ItemSearch] Reloaded: ${itemRows.length} items, ${hairRows.length} hairs`
    );
  }
}
