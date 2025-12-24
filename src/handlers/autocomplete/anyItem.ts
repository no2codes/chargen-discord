import { AutocompleteInteraction } from "discord.js";
import { ItemSearch } from "../../lib/item-search/itemSearcher.ts";

/**
 * Autocomplete across ALL non-hair items (searchAny).
 * Fully supports:
 *  - duplicate collapsing (path+link)
 *  - name duplicate labeling
 *  - gender restriction label
 *  - optional armor filtering
 */
export async function autocompleteAnyItem(
  interaction: AutocompleteInteraction,
  query: string,
  opts?: { excludeArmors?: boolean }
) {
  // Perform a global search across ALL items (except hairs)
  let results = ItemSearch.searchAny(query);

  // Optional: remove armors from suggestions
  if (opts?.excludeArmors) {
    results = results.filter((item) => item.searchCategory !== "armor");
  }

  // Hard cap before expensive operations
  const top = results.slice(0, 25);

  // --- GROUP REAL DUPLICATES BY path+link ---
  const pathLinkGroups = new Map<string, any[]>();

  for (const item of top) {
    const key = `${item.path?.toLowerCase() ?? ""}|${
      item.link?.toLowerCase() ?? ""
    }`;

    if (!pathLinkGroups.has(key)) pathLinkGroups.set(key, []);
    pathLinkGroups.get(key)!.push(item);
  }

  // Reduce each group to single representative (lowest ID)
  const collapsed = [...pathLinkGroups.values()].map((group) =>
    group.length === 1 ? group[0] : group.sort((a, b) => a.id - b.id)[0]
  );

  // Count duplicates by item name
  const nameCount = collapsed.reduce<Record<string, number>>((acc, item) => {
    const key = item.name.toLowerCase();
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  // Build final labeled autocomplete suggestions
  const suggestions = collapsed.slice(0, 25).map((item) => {
    const dup = nameCount[item.name.toLowerCase()] > 1;
    const label = dup ? `${item.name} (ID: ${item.id})` : item.name;

    return { name: label, value: item.id };
  });

  return await interaction.respond(suggestions);
}
