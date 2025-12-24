import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  MessageFlags,
} from "discord.js";

import { profanity, nameValidator } from "../shared.ts";
import { fetchCharPage } from "../api/aqw-api.ts";
import { saveUserProfile } from "../lib/chargen-user.ts";

import {
  replyInvalidUsername,
  replyProfanity,
  replyCharacterInaccessible,
  replyBadApiResponse,
} from "../lib/reply-presets.ts";

export const data = new SlashCommandBuilder()
  .setName("set-username")
  .setDescription(
    "Register your AQW username for automatic use in /char and /char-preview."
  )
  .addStringOption((opt) =>
    opt
      .setName("username")
      .setDescription("Your AQW username.")
      .setRequired(true)
  )
  .toJSON();

/**
 * /set-username execution
 */
export async function execute(interaction: ChatInputCommandInteraction) {
  console.log("COMMAND SET-USERNAME");

  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferReply({
      flags: MessageFlags.Ephemeral,
    });
  }

  const discordId = interaction.user.id;
  const options = interaction.options;
  const username = options.getString("username", true).trim();

  // ─── Validate ─────────────────────────────────────────────────────────────
  if (!nameValidator.isValid(username)) {
    return replyInvalidUsername(interaction);
  }

  if (profanity.hasProfanity(username)) {
    return replyProfanity(interaction);
  }

  // --- Fetch CharPage ------------------------------------------------------
  const { requestOk, accessible, flashVars } = await fetchCharPage(username);

  if (!requestOk) {
    return replyBadApiResponse(interaction);
  }

  if (!accessible || !flashVars) {
    return replyCharacterInaccessible(interaction);
  }

  // --- Save to DB ----------------------------------------------------------
  await saveUserProfile({
    discordId: discordId,
    username: username,
  });

  // --- Response ------------------------------------------------------------
  return interaction.editReply(
    `• **Username:** \`${username}\` has been saved!  
    
You can now run **/char** or **/char-preview** without typing username each time.`
  );
}
