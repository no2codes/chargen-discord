import { ChatInputCommandInteraction } from "discord.js";

export async function logCommand(interaction: ChatInputCommandInteraction) {
  const now = new Date().toISOString();
  const user = `${interaction.user.username} (${interaction.user.id})`;
  const guild = interaction.guild?.name ?? "DM";

  const line = `${now} | ${user} | guild: ${guild} | command: /${interaction.commandName}`;

  await Deno.writeTextFile("./debug.log", line + "\n", {
    append: true,
    create: true,
  });
}
