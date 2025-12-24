import { AutocompleteInteraction } from "discord.js";
import { ItemSearch } from "../../lib/item-search/itemSearcher.ts";

export async function autocompleteItems(
  interaction: AutocompleteInteraction,
  field: string,
  query: string
) {
  const results = ItemSearch.search(query, field);
  const top = results.slice(0, 25);

  // Group real duplicates (path+link)
  const pathLinkGroups = new Map<string, any[]>();
  for (const item of top) {
    const key = `${item.path?.toLowerCase() ?? ""}|${
      item.link?.toLowerCase() ?? ""
    }`;
    if (!pathLinkGroups.has(key)) pathLinkGroups.set(key, []);
    pathLinkGroups.get(key)!.push(item);
  }

  // collapse real dupes
  const collapsed = [...pathLinkGroups.values()].map((group) =>
    group.length === 1 ? group[0] : group.sort((a, b) => a.id - b.id)[0]
  );

  // name duplicates
  const nameCount = collapsed.reduce<Record<string, number>>((acc, item) => {
    const key = item.name.toLowerCase();
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  // Build labels
  const suggestions = collapsed.slice(0, 25).map((item) => {
    const dup = nameCount[item.name.toLowerCase()] > 1;

    let label = dup ? `${item.name} (ID: ${item.id})` : item.name;

    // Add gender restrictions
    if (item.comments) {
      const c = item.comments; // lowercased in preload

      if (c.includes("female only")) {
        label += " (Female Only)";
      } else if (c.includes("male only")) {
        label += " (Male Only)";
      }
    }

    return {
      name: label,
      value: item.id,
    };
  });

  //console.log(`Suggestions ${suggestions.length} ID? ${interaction.id}`);
  return await interaction.respond(suggestions);
}
