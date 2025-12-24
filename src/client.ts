import { client } from "./shared.ts";
import { loadCommands } from "./handlers/commandHandler.ts";
import { BOT_TOKEN } from "./config.ts";

client.once("ready", async () => {
  console.log(`Logged in as ${client.user?.tag}`);

  // Load commands and events
  await loadCommands(client, false);
});

await client.login(BOT_TOKEN);
