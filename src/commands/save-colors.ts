import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  MessageFlags,
} from "discord.js";

import { fetchCharPage } from "../api/aqw-api.ts";
import { saveUserColors } from "../lib/chargen-colors.ts";
import { nameValidator } from "../shared.ts";
import { colorToName, toHex } from "../lib/color-name.ts";

import {
  replyInvalidUsername,
  replyProfanity,
  replyCharacterInaccessible,
  replyBadApiResponse,
} from "../lib/reply-presets.ts";

import { profanity } from "../shared.ts";

export const data = new SlashCommandBuilder()
  .setName("savecolors")
  .setDescription("Save your AQW character colors for future renders.")
  .addStringOption((opt) =>
    opt
      .setName("username")
      .setDescription("The AQW username to fetch colors from.")
      .setRequired(true)
  )
  .toJSON();

export async function execute(interaction: ChatInputCommandInteraction) {
  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferReply({
      flags: MessageFlags.Ephemeral,
    });
  }

  const discordId = interaction.user.id;
  const options = interaction.options;
  const username = options.getString("username", true);

  // Input validation
  if (!nameValidator.isValid(username)) {
    return replyInvalidUsername(interaction);
  }

  if (profanity.hasProfanity(username)) {
    return replyProfanity(interaction);
  }

  const { requestOk, accessible, character } = await fetchCharPage(
    username,
    true
  );

  if (!requestOk) {
    return replyBadApiResponse(interaction);
  }

  if (!accessible || !character) {
    return replyCharacterInaccessible(interaction);
  }

  // Ensure all color fields exist
  const requiredColors = [
    character.colorHair,
    character.colorSkin,
    character.colorEye,
    character.colorTrim,
    character.colorBase,
    character.colorAccessory,
  ];

  if (requiredColors.some((v) => typeof v !== "number")) {
    return interaction.editReply({
      content:
        "Unable to save colors because one or more color fields are missing.",
    });
  }

  // Save (upsert)
  await saveUserColors({
    discordId: discordId,
    colorHair: character.colorHair!,
    colorSkin: character.colorSkin!,
    colorEye: character.colorEye!,
    colorTrim: character.colorTrim!,
    colorBase: character.colorBase!,
    colorAccessory: character.colorAccessory!,
  });

  return interaction.editReply({
    content:
      `🎨 Colors saved from charpage **${username}**!\n\n` +
      `Here are your saved colors:\n` +
      "```ansi\n" +
      `Hair:        ${toHex(character.colorHair!)}   (${colorToName(
        character.colorHair!
      )})\n` +
      `Skin:        ${toHex(character.colorSkin!)}   (${colorToName(
        character.colorSkin!
      )})\n` +
      `Eyes:        ${toHex(character.colorEye!)}    (${colorToName(
        character.colorEye!
      )})\n` +
      `Trim:        ${toHex(character.colorTrim!)}   (${colorToName(
        character.colorTrim!
      )})\n` +
      `Base:        ${toHex(character.colorBase!)}   (${colorToName(
        character.colorBase!
      )})\n` +
      `Accessory:   ${toHex(character.colorAccessory!)}   (${colorToName(
        character.colorAccessory!
      )})\n` +
      "```\n" +
      `These colors will now automatically be used in future /chargen renders and other overrides.`,
  });
}
