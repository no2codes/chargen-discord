import { AutocompleteInteraction } from "discord.js";
import { EMOTES } from "../../lib/emotes.ts";

/**
 * Returns filtered emotes for Discord autocomplete.
 */
export async function autocompleteEmotes(
  interaction: AutocompleteInteraction
): Promise<void> {
  const focused = interaction.options.getFocused().toLowerCase();
  const matches = EMOTES.filter((e) => e.toLowerCase().includes(focused)).slice(
    0,
    25
  ); // Discord limit

  await interaction.respond(matches.map((name) => ({ name, value: name })));
}
