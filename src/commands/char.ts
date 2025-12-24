import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  AutocompleteInteraction,
  AttachmentBuilder,
} from "discord.js";

import {
  renderSemaphore,
  profanity,
  nameValidator,
  colorHandler,
} from "../shared.ts";

import { fetchCharPage } from "../api/aqw-api.ts";
import { renderCharacter } from "../api/render-api.ts";
import { SettingsBuilder } from "../lib/settings-builder.ts";

import type { CharacterDataExtended } from "../types/character.ts";
import { getEmote } from "../lib/emotes.ts";
import { autocompleteEmotes } from "../handlers/autocomplete/index.ts";
import { getLatestDisplayNameColor } from "../lib/name-colors-history.ts";
import { getUserProfile, deleteUserProfile } from "../lib/chargen-user.ts";

import {
  replyMissingUsername,
  replyProfileInvalid,
  replyInvalidUsername,
  replyProfanity,
  replyCharacterInaccessible,
  replyBadApiResponse,
  replyRenderFailed,
} from "../lib/reply-presets.ts";

import { RenderRequest } from "../types/render-request.ts";
import { saveRenderCommand, finalizeCommand } from "../lib/chargen-commands.ts";

// ============================================================================
// SLASH COMMAND DEFINITION
// ============================================================================

export const data = new SlashCommandBuilder()
  .setName("char")
  .setDescription("Generate character from AQW charpage.")

  .addStringOption((opt) =>
    opt.setName("username").setDescription("Username to render.")
  )
  .addBooleanOption((opt) =>
    opt
      .setName("show_nameplate")
      .setDescription("Show username + guild text (default true).")
  )
  .addBooleanOption((opt) =>
    opt
      .setName("show_cosmetics")
      .setDescription("Show cosmetic items (default true).")
  )

  // Name colors
  .addNumberOption((opt) =>
    opt
      .setName("namecolor_choices")
      .setDescription("Preset username color choices.")
      .addChoices(
        { name: "Regular", value: 0xffffff },
        { name: "Member", value: 9229823 },
        { name: "Teal", value: 52881 },
        { name: "Tester", value: 5308200 },
        { name: "Moderator", value: 16698168 },
        { name: "Developer", value: 12283391 },
        { name: "Whitehat", value: 0xb91900 }
      )
  )
  .addStringOption((opt) =>
    opt
      .setName("namecolor_custom")
      .setDescription("Custom username color (#hex).")
  )

  // Emote
  .addStringOption((opt) =>
    opt
      .setName("emote")
      .setDescription("Play any existing animation.")
      .setAutocomplete(true)
  )

  // Render options
  .addStringOption((opt) =>
    opt
      .setName("format")
      .setDescription("Output format.")
      .addChoices({ name: "png", value: "png" }, { name: "gif", value: "gif" })
  )
  .addBooleanOption((opt) =>
    opt.setName("transparent").setDescription("Transparent output.")
  )

  .toJSON();

// ============================================================================
// EXECUTE HANDLER
// ============================================================================

export async function execute(interaction: ChatInputCommandInteraction) {
  console.log("COMMAND CHAR");

  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferReply();
  }

  // ───────────────────────────────────────────────────────────────────────────
  // RESOLVE USERNAME (direct or profile fallback)
  // ───────────────────────────────────────────────────────────────────────────
  const discordId = interaction.user.id;
  const requesterName =
    interaction.user.username ?? interaction.user.globalName ?? "";

  const options = interaction.options;
  let username = options.getString("username");

  let profile = null;

  // if username doesnt exist check profile
  if (!username) {
    profile = await getUserProfile(discordId);
    if (!profile) {
      return replyMissingUsername(interaction);
    }
    username = profile.username;
  }

  const transparent = options.getBoolean("transparent");
  const format = (options.getString("format") ?? "gif") as
    | "png"
    | "gif"
    | "webp";

  // ─── Validate ─────────────────────────────────────────────────────────────
  if (!profile) {
    if (username && !nameValidator.isValid(username)) {
      return replyInvalidUsername(interaction);
    }

    if (username && profanity.hasProfanity(username)) {
      return replyProfanity(interaction);
    }
  }

  // ---------------------------------------------------------------------------
  // LOG COMMAND REQUEST TO DB
  // ---------------------------------------------------------------------------
  const commandId = await saveRenderCommand({
    userId: discordId,
    username: requesterName,
    commandName: data.name,
    options: options.data,
  });

  const showCosmetics = options.getBoolean("show_cosmetics") ?? true;
  const showNamePlate = options.getBoolean("show_nameplate") ?? true;

  const emoteInput = options.getString("emote");
  const emote = getEmote(emoteInput);

  // ---------------------------------------------------------------------------
  // NAME COLOR LOGIC
  // ---------------------------------------------------------------------------
  const preset = options.getNumber("namecolor_choices");
  const custom = options.getString("namecolor_custom");

  const nameColor =
    preset ??
    colorHandler.parseColor(custom) ??
    (await getLatestDisplayNameColor(username));

  // ---------------------------------------------------------------------------
  // FETCH + RENDER
  // ---------------------------------------------------------------------------
  await renderSemaphore.use(async () => {
    const { requestOk, accessible, character } = await fetchCharPage(
      username,
      showCosmetics
    );

    // API-level failure
    if (!requestOk) {
      return replyBadApiResponse(interaction);
    }

    // Missing or private charpage
    if (!accessible || !character) {
      // If username is accessible
      if (profile) {
        // Delete outdated profile
        await deleteUserProfile(discordId);

        return replyProfileInvalid(interaction, username);
      }
      return replyCharacterInaccessible(interaction);
    }

    // -------------------------------------------------------------------------
    // BUILD EXTENDED CHARACTER (typed)
    // -------------------------------------------------------------------------
    const extendedCharacter: CharacterDataExtended = {
      ...character,
      emote,
      showNamePlate,
      showCosmetics,
      nameColor,
    };

    const settings = new SettingsBuilder()
      .set("transparent", transparent)
      .set("format", format)
      .set("commandId", commandId)
      .build();

    // -------------------------------------------------------------------------
    // RENDER RESULT
    // -------------------------------------------------------------------------
    const req: RenderRequest = {
      command: data.name as RenderRequest["command"],
      users: [extendedCharacter],
      settings,
    };

    const [ok, buffer] = await renderCharacter(req);

    if (!ok || !buffer) {
      return replyRenderFailed(interaction);
    }

    const attachment = new AttachmentBuilder(buffer, {
      name: `herochar.${settings.format}`,
    });

    // editReply returns a Message
    const replyMessage = await interaction.editReply({ files: [attachment] });
    if (replyMessage) {
      await finalizeCommand(commandId, replyMessage.id, req);
    }
  });
}

// ============================================================================
// AUTOCOMPLETE HANDLER
// ============================================================================

export async function autocomplete(interaction: AutocompleteInteraction) {
  const focused = interaction.options.getFocused(true);

  if (focused.name === "emote") {
    return await autocompleteEmotes(interaction);
  }
}
