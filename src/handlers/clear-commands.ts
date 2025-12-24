import { REST, Routes } from "discord.js";
import { BOT_TOKEN } from "../config.ts";
import { DISCORD_APP_ID } from "../config.ts";
/**
 * Deletes all global application commands for your bot.
 * This is useful during development when you switch to guild commands.
 */
export async function clearGlobalCommands() {
  const rest = new REST({ version: "10" }).setToken(BOT_TOKEN);

  try {
    console.log("Clearing all global commands...");
    await rest.put(
      Routes.applicationCommands(DISCORD_APP_ID),
      { body: [] } // empty body removes all global commands
    );
    console.log("All global commands deleted.");
  } catch (error) {
    console.error("Failed to clear global commands:", error);
  }
}

/**
 * Deletes all guild (local) application commands for a specific guild.
 */
export async function clearGuildCommands(guildId: string) {
  const rest = new REST({ version: "10" }).setToken(BOT_TOKEN);

  try {
    console.log(`Clearing all commands for guild ${guildId}...`);
    await rest.put(Routes.applicationGuildCommands(DISCORD_APP_ID, guildId), {
      body: [],
    });
    console.log(`All guild commands deleted for guild ${guildId}.`);
  } catch (error) {
    console.error(`Failed to clear commands for guild ${guildId}:`, error);
  }
}
