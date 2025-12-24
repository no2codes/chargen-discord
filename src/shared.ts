import { GatewayIntentBits } from "discord.js";
import { ExtendedClient } from "./types/extended-client.ts";
import { RENDER_CONCURRENCY } from "./config.ts";
import { Semaphore } from "./lib/semaphore/semaphore.ts";
import { ProfanityFilter } from "./lib/profanity.ts";
import { NameValidator } from "./lib/name-validator.ts";
import { ColorHandler } from "./lib/color-handler.ts";

export const client = new ExtendedClient({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

export const renderSemaphore = new Semaphore(RENDER_CONCURRENCY);
export const profanity = new ProfanityFilter();
export const nameValidator = new NameValidator();
export const colorHandler = new ColorHandler();
