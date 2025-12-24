import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  AutocompleteInteraction,
  AttachmentBuilder,
} from "discord.js";

import {
  profanity,
  nameValidator,
  colorHandler,
  renderSemaphore,
} from "../shared.ts";

import { fetchCharPage } from "../api/aqw-api.ts";
import { renderCharacter } from "../api/render-api.ts";
import { SettingsBuilder } from "../lib/settings-builder.ts";
import { ItemSearch } from "../lib/item-search/itemSearcher.ts";
import { getEmote } from "../lib/emotes.ts";

import type { CharacterDataExtended } from "../types/character.ts";
import {
  autocompleteEmotes,
  autocompleteItems,
} from "../handlers/autocomplete/index.ts";

import { getLatestDisplayNameColor } from "../lib/name-colors-history.ts";
import { getUserProfile, deleteUserProfile } from "../lib/chargen-user.ts";

import { RenderRequest } from "../types/render-request.ts";
import {
  replyMissingUsername,
  replyProfileInvalid,
  replyInvalidUsername,
  replyProfanity,
  replyCharacterInaccessible,
  replyBadApiResponse,
  replyRenderFailed,
} from "../lib/reply-presets.ts";

import { saveRenderCommand, finalizeCommand } from "../lib/chargen-commands.ts";

export const data = new SlashCommandBuilder()
  .setName("char-preview")
  .setDescription("Generate character with item overrides.")

  .addStringOption((opt) =>
    opt.setName("username").setDescription("AQW username to render.")
  )

  // --- Overrides: Gender ---
  .addStringOption((opt) =>
    opt
      .setName("gender_override")
      .setDescription("Override the character gender.")
      .addChoices({ name: "M", value: "M" }, { name: "F", value: "F" })
  )

  // Basic toggles
  .addBooleanOption((opt) =>
    opt
      .setName("show_nameplate")
      .setDescription("Show username/guild text (default true).")
  )

  .addBooleanOption((opt) =>
    opt
      .setName("show_cosmetics")
      .setDescription("Enable cosmetic items from player (default true).")
  )

  // --- Item Visibility Toggles ---
  .addBooleanOption((opt) =>
    opt.setName("show_helm").setDescription("Show helm (default true).")
  )
  .addBooleanOption((opt) =>
    opt.setName("show_cape").setDescription("Show cape (default true).")
  )
  .addBooleanOption((opt) =>
    opt.setName("show_weapon").setDescription("Show weapon (default true).")
  )
  .addBooleanOption((opt) =>
    opt.setName("show_pet").setDescription("Show pet (default true).")
  )
  .addBooleanOption((opt) =>
    opt.setName("show_misc").setDescription("Show misc item (default true).")
  )

  // Item ID Overrides
  .addIntegerOption((opt) =>
    opt
      .setName("helm")
      .setDescription("Override helm by item ID.")
      .setAutocomplete(true)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("hair")
      .setDescription("Override hair by item ID.")
      .setAutocomplete(true)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("cape")
      .setDescription("Override cape by item ID.")
      .setAutocomplete(true)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("weapon")
      .setDescription("Override weapon by item ID.")
      .setAutocomplete(true)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("armor")
      .setDescription("Override armor by item ID.")
      .setAutocomplete(true)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("pet")
      .setDescription("Override pet by item ID.")
      .setAutocomplete(true)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("misc")
      .setDescription("Override misc/ground item by ID.")
      .setAutocomplete(true)
  )

  // Name Colors
  .addNumberOption((opt) =>
    opt
      .setName("namecolor_choices")
      .setDescription("Predefined username colors.")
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
    opt.setName("namecolor_custom").setDescription("Custom username color.")
  )

  // Emote
  .addStringOption((opt) =>
    opt
      .setName("emote")
      .setDescription("Play an animation.")
      .setAutocomplete(true)
  )

  // Render output
  .addBooleanOption((opt) =>
    opt.setName("transparent").setDescription("Transparent output.")
  )
  .addStringOption((opt) =>
    opt
      .setName("format")
      .setDescription("Render format.")
      .addChoices({ name: "png", value: "png" }, { name: "gif", value: "gif" })
  )

  .toJSON();

// ============================================================================
// EXECUTE
// ============================================================================

export async function execute(interaction: ChatInputCommandInteraction) {
  console.log("COMMAND CHAR-PREVIEW");
  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferReply();
  }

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
  const showNamePlate = options.getBoolean("show_nameplate") ?? true;
  const showCosmetics = options.getBoolean("show_cosmetics") ?? true;

  const emoteInput = options.getString("emote");
  const emote = getEmote(emoteInput);

  // Additional visibility toggles
  const showHelm = options.getBoolean("show_helm") ?? true;
  const showCape = options.getBoolean("show_cape") ?? true;
  const showWeapon = options.getBoolean("show_weapon") ?? true;
  const showPet = options.getBoolean("show_pet") ?? true;
  const showMisc = options.getBoolean("show_misc") ?? true;

  // Validate username
  if (!nameValidator.isValid(username)) {
    return replyInvalidUsername(interaction);
  }
  if (profanity.hasProfanity(username)) {
    return replyProfanity(interaction);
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

  const { requestOk, accessible, character } = await fetchCharPage(
    username,
    showCosmetics
  );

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

  // Name color
  const preset = options.getNumber("namecolor_choices");
  const custom = options.getString("namecolor_custom");

  const nameColor =
    preset ??
    colorHandler.parseColor(custom) ??
    (await getLatestDisplayNameColor(username));

  // Create preview object
  const extended: CharacterDataExtended = {
    ...character,
    showNamePlate,
    showCosmetics,
    emote: emote,
    nameColor,
  };

  // Apply gender override
  const genderOverride = options.getString("gender_override");
  if (genderOverride) extended.gender = genderOverride;

  // Apply item overrides
  const overrideItem = (name: string) => {
    const id = options.getInteger(name);
    if (!id || id < 0) return null;
    const item = ItemSearch.getItemById(id);
    return item
      ? {
          name: item.name,
          path: item.path,
          link: item.link,
          category: item.category,
        }
      : null;
  };

  extended.weapon = overrideItem("weapon") ?? extended.weapon;
  extended.armor = overrideItem("armor") ?? extended.armor;
  extended.helm = overrideItem("helm") ?? extended.helm;
  extended.cape = overrideItem("cape") ?? extended.cape;
  extended.pet = overrideItem("pet") ?? extended.pet;
  extended.misc = overrideItem("misc") ?? extended.misc;

  // Apply hair override
  const hairId = options.getInteger("hair");
  if (hairId && hairId > 0) {
    const hair = ItemSearch.getHairById(hairId);
    if (hair) {
      extended.hair = {
        name: hair.name,
        path: hair.path,
        gender: hair.gender,
      };
    }
  }

  // Apply visibility toggles (hide item by nulling)
  if (!showHelm) extended.helm = null;
  if (!showCape) extended.cape = null;
  if (!showWeapon) extended.weapon = null;
  if (!showPet) extended.pet = null;
  if (!showMisc) extended.misc = null;

  // Render
  const format = (options.getString("format") ?? "gif") as
    | "png"
    | "gif"
    | "webp";

  const settings = new SettingsBuilder()
    .set("transparent", transparent)
    .set("format", format)
    .set("commandId", commandId)
    .build();

  await renderSemaphore.use(async () => {
    const req: RenderRequest = {
      command: data.name as RenderRequest["command"],
      users: [extended],
      settings,
    };

    const [ok, buffer] = await renderCharacter(req);

    if (!ok || !buffer) {
      return replyRenderFailed(interaction);
    }

    const attachment = new AttachmentBuilder(buffer, {
      name: `charpreview.${settings.format}`,
    });

    const replyMessage = await interaction.editReply({ files: [attachment] });
    if (replyMessage) {
      await finalizeCommand(commandId, replyMessage.id, req);
  });
}

// ============================================================================
// AUTOCOMPLETE
// ============================================================================

export async function autocomplete(interaction: AutocompleteInteraction) {
  const focused = interaction.options.getFocused(true);

  if (focused.name === "emote") {
    return await autocompleteEmotes(interaction);
  }

  return await autocompleteItems(
    interaction,
    focused.name,
    focused.value ?? ""
  );
}
