import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  MessageFlags,
} from "discord.js";
import { ItemSearch } from "../lib/item-search/itemSearcher.ts";

export const data = new SlashCommandBuilder()
  .setName("reload-items")
  .setDescription("Reload item database (local only).");

export async function execute(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  await ItemSearch.reload();

  return interaction.editReply({
    content: "Item database reloaded!",
  });
}
