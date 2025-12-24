export interface SearchCache {
  items: SearchItem[];
  hairs: SearchItem[];
}

export type ItemKind = "item" | "hair";

export interface SearchItem {
  id: number; // original DB id
  kind: ItemKind; // "item" or "hair"

  name: string;
  path: string;
  category: string;
  searchCategory: string; // normalized for search
  itemgroup: string;
  link: string | null;
  comments: string | null;
  gender?: string | null; // only for hairs
}
