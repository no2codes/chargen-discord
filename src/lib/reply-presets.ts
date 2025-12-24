// src/lib/reply-presets.ts
import type { ChatInputCommandInteraction } from "discord.js";
import { expireReply } from "./expireReply.ts";

/**
 * Sends an ephemeral auto-expiring "missing username" message.
 */
export async function replyMissingUsername(
  interaction: ChatInputCommandInteraction
) {
  return interaction
    .editReply({
      content:
        "You must provide a username.\n" +
        "Either:\n" +
        "• Use `/char username:<yourname>`\n" +
        "• Or register once using `/set-username`",
    })
    .then(expireReply(interaction));
}

/**
 * Sends a standardized "character inaccessible" message when profile entry is outdated.
 */
export async function replyProfileInvalid(
  interaction: ChatInputCommandInteraction,
  username: string
) {
  return interaction
    .editReply({
      content:
        `Your saved AQW username **${username}** is no longer accessible.\n` +
        `This usually means:\n` +
        `• The player changed their AQW name,\n` +
        `• Or the page is private/banned.\n\n` +
        `Please re-register using **/set-username**.`,
    })
    .then(expireReply(interaction));
}

/**
 * Generic ephemeral auto-expiring error message.
 */
export async function replyError(
  interaction: ChatInputCommandInteraction,
  message: string
) {
  return interaction
    .editReply({ content: message })
    .then(expireReply(interaction));
}

/**
 * Username format is invalid (fails nameValidator).
 */
export async function replyInvalidUsername(
  interaction: ChatInputCommandInteraction
) {
  return interaction
    .editReply({
      content: "The **username format is invalid**.",
    })
    .then(expireReply(interaction));
}

/**
 * Username format is invalid (fails nameValidator).
 */
export async function replyInvalidGuild(
  interaction: ChatInputCommandInteraction
) {
  return interaction
    .editReply({
      content: "The **guild format is invalid**.",
    })
    .then(expireReply(interaction));
}

/**
 * Username contains profanity (fails profanity filter).
 */
export async function replyProfanity(interaction: ChatInputCommandInteraction) {
  return interaction
    .editReply({
      content: "The text field contains invalid words.",
    })
    .then(expireReply(interaction));
}

/**
 * Standard response for when a character page cannot be loaded.
 */
export async function replyCharacterInaccessible(
  interaction: ChatInputCommandInteraction
) {
  return interaction
    .editReply({
      content:
        "The character is currently **inaccessible**.\n" +
        "This could mean the account is private, banned, renamed.",
    })
    .then(expireReply(interaction));
}

/**
 * Standard response for when AQW api fails.
 */
export async function replyBadApiResponse(
  interaction: ChatInputCommandInteraction
) {
  return interaction
    .editReply({
      content: "Failed to get character data from api.",
    })
    .then(expireReply(interaction));
}

/**
 * Standard response for when rendering fails.
 */
export async function replyRenderFailed(
  interaction: ChatInputCommandInteraction
) {
  return interaction
    .editReply({
      content: "Failed to **render** the character.",
    })
    .then(expireReply(interaction));
}
