import { REST, Routes, MessageFlags } from "discord.js";
import { readdirSync } from "node:fs";
import { join, toFileUrl } from "https://deno.land/std@0.224.0/path/mod.ts";
import { BOT_TOKEN } from "../config.ts";
import type { ExtendedClient } from "../types/extended-client.ts";
import { LOCAL_GUILD_ID, LOCAL_ADMIN_ID } from "../config.ts";
import { logCommand } from "../lib/log-command.ts";

/**
 * Loads all slash commands from src/commands (no subfolders)
 * and optionally registers them globally.
 */
export async function loadCommands(
  client: ExtendedClient,
  update: boolean = false
) {
  const commandsPath = join(Deno.cwd(), "src", "commands");
  const localPath = join(Deno.cwd(), "src", "local-commands");
  const contextPath = join(Deno.cwd(), "src", "context");

  const globalCommands = [];
  const localCommands = [];

  // Load regular global commands
  for (const file of readdirSync(commandsPath)) {
    if (!file.endsWith(".ts")) continue;

    const cmd = await import(toFileUrl(join(commandsPath, file)).href);

    client.commands.set(cmd.data.name, cmd);
    globalCommands.push(cmd.data);
  }

  // Load local-only commands (not global)
  for (const file of readdirSync(localPath)) {
    if (!file.endsWith(".ts")) continue;

    const cmd = await import(toFileUrl(join(localPath, file)).href);

    client.commands.set(cmd.data.name, { ...cmd, localOnly: true });
    localCommands.push(cmd.data);
  }

  // Load MESSAGE CONTEXT MENU commands
  for (const file of readdirSync(contextPath)) {
    if (!file.endsWith(".ts")) continue;

    const full = join(contextPath, file);
    const cmd = await import(toFileUrl(full).href);

    client.commands.set(cmd.data.name, cmd);
    globalCommands.push(cmd.data);

    console.log(`Loaded context menu: ${cmd.data.name}`);
  }

  // -----------------------------------------------------------
  // REGISTER GLOBAL + LOCAL COMMANDS IF update = true
  // -----------------------------------------------------------
  if (update) {
    const rest = new REST({ version: "10" }).setToken(BOT_TOKEN);

    console.log("Registering GLOBAL commands...");
    await rest.put(Routes.applicationCommands(client.application!.id), {
      body: globalCommands,
    });
    console.log(`→ Registered ${globalCommands.length} global commands.`);

    console.log(`Registering LOCAL dev commands to guild ${LOCAL_GUILD_ID}...`);
    await rest.put(
      Routes.applicationGuildCommands(client.application!.id, LOCAL_GUILD_ID),
      { body: localCommands }
    );
    console.log(`→ Registered ${localCommands.length} local commands.`);
  }

  client.on("interactionCreate", async (interaction) => {
    if (interaction.isAutocomplete()) {
      const command = client.commands.get(interaction.commandName);
      if (command?.autocomplete) {
        try {
          return await command.autocomplete(interaction);
        } catch (err) {
          console.error("Autocomplete error:", err);
        }
      }
      return;
    }

    // MESSAGE CONTEXT MENU (e.g. right-click Apps → Chargen Info)
    if (interaction.isMessageContextMenuCommand()) {
      const command = client.commands.get(interaction.commandName);

      if (!command || !command.executeMessage) {
        return interaction.reply({
          content: "This message command is not available.",
          flags: MessageFlags.Ephemeral,
        });
      }

      try {
        return await command.executeMessage(interaction);
      } catch (err) {
        console.error("Context Menu Error:", err);
        return interaction.reply({
          content: "An error occurred while processing this message.",
          flags: MessageFlags.Ephemeral,
        });
      }
    }

    if (!interaction.isChatInputCommand()) return;

    if (!interaction.guild) {
      return await interaction.reply({
        content: "This command cannot be used in DMs.",
        flags: MessageFlags.Ephemeral,
      });
    }

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    const userId = interaction.user.id;

    if (command.localOnly && interaction.user.id !== LOCAL_ADMIN_ID) {
      return interaction.reply({
        content: "This command is not available.",
        flags: MessageFlags.Ephemeral,
      });
    }

    // ──────────────────────────────────────────────
    // GLOBAL COMMAND LOCK — prevents overlap
    // ──────────────────────────────────────────────
    if (client.activeLocks.has(userId)) {
      return interaction.reply({
        content: "Your previous request is **still processing**.",
        flags: MessageFlags.Ephemeral,
      });
    }

    // ──────────────────────────────────────────────
    // GLOBAL COOLDOWN CHECK
    // ──────────────────────────────────────────────
    const remaining = client.cooldowns.getRemainingMs(userId);

    if (remaining > 0) {
      return interaction.reply({
        content: `⏱ Wait **${Math.ceil(
          remaining / 1000
        )}s** before running another command.`,
        flags: MessageFlags.Ephemeral,
      });
    }

    // Logs locally to file.
    logCommand(interaction);

    try {
      // Acquire lock
      client.activeLocks.add(userId);
      await command.execute(interaction);
    } catch (err) {
      console.error(`Error executing /${interaction.commandName}:`, err);
    } finally {
      // Apply cooldown depending on status
      const duration = await client.cooldowns.getCooldownDuration(interaction);
      client.cooldowns.applyCooldown(userId, duration);

      client.activeLocks.delete(userId);
    }
  });
}
