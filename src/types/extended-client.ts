import { Client, Collection } from "discord.js";
import type {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  AutocompleteInteraction,
  MessageContextMenuCommandInteraction,
} from "discord.js";

import { CooldownManager } from "../lib/cooldown-manager.ts";
import { BOOSTER_GUILD_ID } from "../config.ts";

/**
 * The shape of a command module in our bot.
 */
export interface Command {
  data: SlashCommandBuilder;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;

  // Message context menu handler
  executeMessage?: (
    interaction: MessageContextMenuCommandInteraction
  ) => Promise<void>;

  // Optional autocomplete handler
  autocomplete?: (interaction: AutocompleteInteraction) => Promise<void>;
  localOnly?: boolean;
}

/**
 * ExtendedClient adds a `commands` collection that stores
 * our loaded command modules at runtime.
 */
export class ExtendedClient extends Client {
  public commands: Collection<string, Command>;
  public cooldowns: CooldownManager;
  public activeLocks: Set<string>;

  constructor(options: ConstructorParameters<typeof Client>[0]) {
    super(options);
    this.commands = new Collection();
    this.cooldowns = new CooldownManager(
      BOOSTER_GUILD_ID, // guild to check booster status
      10_000, // booster cooldown
      25_000, // base cooldown
      45_000, // 2nd tier
      60_000 // 3rd tier
    );
    this.activeLocks = new Set();
  }
}
