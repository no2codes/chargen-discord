import {
  ContextMenuCommandBuilder,
  ApplicationCommandType,
  MessageContextMenuCommandInteraction,
  MessageFlags,
} from "discord.js";

import { getCommandByMessageId } from "../lib/chargen-commands.ts";

/**
 * Right-click → Apps → Delete My Render
 */
export const data = new ContextMenuCommandBuilder()
  .setName("Delete My Render")
  .setType(ApplicationCommandType.Message);

export async function executeMessage(
  interaction: MessageContextMenuCommandInteraction
) {
  // Always ephemeral to avoid drama if user can't delete
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const targetMessage = interaction.targetMessage;

  // 1) Fetch DB entry associated with this message ID
  const command = await getCommandByMessageId(targetMessage.id);

  if (!command) {
    return interaction.editReply({
      content: "his message is not associated with a render or is a outdated.",
    });
  }

  // 2) Check ownership — only original user may delete
  const invokingUserId = interaction.user.id;
  const ownerId = command.userId.toString(); // bigint → string

  if (invokingUserId !== ownerId) {
    return interaction.editReply({
      content: "⛔ You can only delete renders that **you** requested.",
    });
  }

  // 3) Verify the message **belongs to the bot**
  // Discord only allows a bot to delete *its own* messages
  if (targetMessage.author.id !== interaction.client.user.id) {
    return interaction.editReply({
      content: "Can only delete messages that were sent by this bot.",
    });
  }

  // 4) Delete the bot's message
  try {
    await targetMessage.delete();

    return interaction.editReply({
      content: "🗑️ Your render has been deleted successfully.",
    });
  } catch (err) {
    console.error("Failed to delete render:", err);

    return interaction.editReply({
      content: "Couldn't delete that message possibly missing permissions.",
    });
  }
}
