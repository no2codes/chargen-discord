import { ChatInputCommandInteraction } from "discord.js";

/**
 * expireReply(interaction, seconds)
 *
 * Returns a callback suitable for .then()
 * that deletes the reply after the given delay.
 */
export function expireReply(
  interaction: ChatInputCommandInteraction,
  seconds: number = 15
) {
  return () => {
    setTimeout(() => {
      interaction.deleteReply().catch(() => {
        // ignore silently if already deleted or ephemeral ended
      });
    }, seconds * 1000);
  };
}
