export const BOT_TOKEN = Deno.env.get("DISCORD_TOKEN") ?? "";
if (!BOT_TOKEN) throw new Error("Missing DISCORD_TOKEN environment variable");

export const RENDER_CONCURRENCY =
  Number(Deno.env.get("RENDER_CONCURRENCY")) ?? 1;

export const RENDER_URL = Deno.env.get("RENDER_URL") ?? "";
export const API_URL = Deno.env.get("API_URL") ?? "";
export const DISCORD_APP_ID = Deno.env.get("DISCORD_CLIENT_ID") ?? "";

export const LOCAL_GUILD_ID = Deno.env.get("LOCAL_GUILD_ID") ?? "";
export const BOOSTER_GUILD_ID = Deno.env.get("BOOSTER_GUILD_ID") ?? "";
export const LOCAL_ADMIN_ID = Deno.env.get("LOCAL_ADMIN_ID") ?? "";

/* ---------------------------------------------
 * Logging Channels
 * --------------------------------------------- */

export const DEFAULT_CHANNEL_ID = Deno.env.get("DEFAULT_CHANNEL_ID") ?? "";
