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

import { SettingsBuilder } from "../lib/settings-builder.ts";
import { renderCharacter } from "../api/render-api.ts";

import type { CharacterDataExtended } from "../types/character.ts";

import { ItemSearch } from "../lib/item-search/itemSearcher.ts";
import { getEmote } from "../lib/emotes.ts";
import { getUserColors } from "../lib/chargen-colors.ts";

import {
  replyInvalidUsername,
  replyProfanity,
  replyInvalidGuild,
  replyRenderFailed,
} from "../lib/reply-presets.ts";

import {
  autocompleteItems,
  autocompleteEmotes,
} from "../handlers/autocomplete/index.ts";
import { RenderRequest } from "../types/render-request.ts";
import { saveRenderCommand, finalizeCommand } from "../lib/chargen-commands.ts";

// ============================================================================
// SLASH COMMAND DEFINITION
// ============================================================================

export const data = new SlashCommandBuilder()
  .setName("chargen")
  .setDescription("Generate a custom character.")

  // Basic user-set properties
  .addStringOption((opt) =>
    opt.setName("username").setDescription("Username to apply on character.")
  )
  .addStringOption((opt) =>
    opt
      .setName("gender")
      .setDescription("Select gender for character.")
      .addChoices({ name: "M", value: "M" }, { name: "F", value: "F" })
  )
  .addStringOption((opt) =>
    opt.setName("guild").setDescription("Guild to apply on character.")
  )

  // Item overrides
  .addIntegerOption((opt) =>
    opt
      .setName("helm")
      .setDescription("Specify helm by ID.")
      .setAutocomplete(true)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("hair")
      .setDescription("Specify hair by ID.")
      .setAutocomplete(true)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("misc")
      .setDescription("Specify misc item by ID.")
      .setAutocomplete(true)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("cape")
      .setDescription("Specify cape by ID.")
      .setAutocomplete(true)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("weapon")
      .setDescription("Specify weapon by ID.")
      .setAutocomplete(true)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("weaponoff")
      .setDescription("Specify weapon by ID for off hand.")
      .setAutocomplete(true)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("armor")
      .setDescription("Specify armor by ID.")
      .setAutocomplete(true)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("pet")
      .setDescription("Specify pet by ID.")
      .setAutocomplete(true)
  )

  // Color overrides
  .addStringOption((opt) =>
    opt.setName("haircolor").setDescription("Specify hair color.")
  )
  .addStringOption((opt) =>
    opt.setName("skincolor").setDescription("Specify skin color.")
  )
  .addStringOption((opt) =>
    opt.setName("eyecolor").setDescription("Specify eye color.")
  )
  .addStringOption((opt) =>
    opt.setName("trimcolor").setDescription("Specify trim color.")
  )
  .addStringOption((opt) =>
    opt.setName("basecolor").setDescription("Specify base color.")
  )
  .addStringOption((opt) =>
    opt.setName("accessorycolor").setDescription("Specify accessory color.")
  )

  // Nameplate color
  .addNumberOption((opt) =>
    opt
      .setName("namecolor_choices")
      .setDescription("Select username color from predefined choices.")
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
      .setDescription("Enter a custom username color.")
  )

  // Emote
  .addStringOption((opt) =>
    opt
      .setName("emote")
      .setDescription("Play any animation.")
      .setAutocomplete(true)
  )

  // Render properties
  .addBooleanOption((opt) =>
    opt
      .setName("dual_wield")
      .setDescription("Enable dual wielding (of the same weapon).")
  )
  .addStringOption((opt) =>
    opt
      .setName("format")
      .setDescription("Image format.")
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
  console.log("COMMAND CHARGEN");

  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferReply();
  }

  // ---------------------------------------------------------------------------
  // BASIC INPUTS
  // ---------------------------------------------------------------------------
  const discordId = interaction.user.id;
  const requesterName =
    interaction.user.username ?? interaction.user.globalName ?? "";

  const options = interaction.options;
  const username = options.getString("username") ?? "";
  const guild = options.getString("guild") ?? "";
  const gender = options.getString("gender") ?? "M";

  const showNamePlate = username.length > 0;

  // ---------------------------------------------------------------------------
  // VALIDATION
  // ---------------------------------------------------------------------------
  if (showNamePlate && !nameValidator.isValid(username)) {
    return replyInvalidUsername(interaction);
  }
  if (profanity.hasProfanity(username)) {
    return replyProfanity(interaction);
  }
  if (guild && !nameValidator.isValid(guild)) {
    return replyInvalidGuild(interaction);
  }
  if (guild && profanity.hasProfanity(guild)) {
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

  // ---------------------------------------------------------------------------
  // EMOTE
  // ---------------------------------------------------------------------------
  const emoteInput = options.getString("emote");
  const emote = getEmote(emoteInput);

  // ---------------------------------------------------------------------------
  // NAME COLOR LOGIC
  // ---------------------------------------------------------------------------
  const roleColor = options.getNumber("namecolor_choices");
  const customColor = options.getString("namecolor_custom");

  const nameColor =
    roleColor ??
    colorHandler.parseColor(customColor) ??
    colorHandler.getDefaultColor();

  // ---------------------------------------------------------------------------
  // RENDER SETTINGS
  // ---------------------------------------------------------------------------
  const transparent = options.getBoolean("transparent");
  const format = (options.getString("format") ?? "gif") as
    | "png"
    | "gif"
    | "webp";

  // ---------------------------------------------------------------------------
  // LOAD SAVED COLORS (DB)
  // ---------------------------------------------------------------------------
  const savedColors = await getUserColors(discordId);

  // ---------------------------------------------------------------------------
  // COLOR OVERRIDES
  // ---------------------------------------------------------------------------
  const overrideHairColor = colorHandler.parseColor(
    options.getString("haircolor")
  );
  const overrideSkinColor = colorHandler.parseColor(
    options.getString("skincolor")
  );
  const overrideEyeColor = colorHandler.parseColor(
    options.getString("eyecolor")
  );
  const overrideTrimColor = colorHandler.parseColor(
    options.getString("trimcolor")
  );
  const overrideBaseColor = colorHandler.parseColor(
    options.getString("basecolor")
  );
  const overrideAccessoryColor = colorHandler.parseColor(
    options.getString("accessorycolor")
  );

  const hairColor =
    overrideHairColor ??
    savedColors?.colorHair ??
    colorHandler.getDefaultColor();
  const skinColor =
    overrideSkinColor ??
    savedColors?.colorSkin ??
    colorHandler.getDefaultColor();
  const eyeColor =
    overrideEyeColor ?? savedColors?.colorEye ?? colorHandler.getDefaultColor();
  const trimColor =
    overrideTrimColor ??
    savedColors?.colorTrim ??
    colorHandler.getDefaultColor();
  const baseColor =
    overrideBaseColor ??
    savedColors?.colorBase ??
    colorHandler.getDefaultColor();
  const accessoryColor =
    overrideAccessoryColor ??
    savedColors?.colorAccessory ??
    colorHandler.getDefaultColor();

  // ---------------------------------------------------------------------------
  // EQUIPMENT OVERRIDES
  // ---------------------------------------------------------------------------
  const weaponItem = ItemSearch.getItemById(options.getInteger("weapon") ?? -1);
  const weaponOffItem = ItemSearch.getItemById(
    options.getInteger("weaponoff") ?? -1
  );
  const armorItem = ItemSearch.getItemById(options.getInteger("armor") ?? -1);
  const helmItem = ItemSearch.getItemById(options.getInteger("helm") ?? -1);
  const capeItem = ItemSearch.getItemById(options.getInteger("cape") ?? -1);
  const petItem = ItemSearch.getItemById(options.getInteger("pet") ?? -1);
  const miscItem = ItemSearch.getItemById(options.getInteger("misc") ?? -1);
  const hairItem = ItemSearch.getHairById(options.getInteger("hair") ?? -1);

  // ---------------------------------------------------------------------------
  // BUILD TYPED CHARACTER OBJECT
  // ---------------------------------------------------------------------------
  const character: CharacterDataExtended = {
    name: username || undefined,
    guild: guild || undefined,

    emote,
    showNamePlate,
    showCosmetics: true,
    nameColor,
    gender,

    // Items
    weapon: weaponItem
      ? {
          name: weaponItem.name,
          path: weaponItem.path,
          link: weaponItem.link,
          category: weaponItem.category,
        }
      : null,

    weaponoff: weaponOffItem
      ? {
          name: weaponOffItem.name,
          path: weaponOffItem.path,
          link: weaponOffItem.link,
          category: weaponOffItem.category,
        }
      : null,

    armor: armorItem
      ? {
          name: armorItem.name,
          path: armorItem.path,
          link: armorItem.link,
          category: armorItem.category,
        }
      : null,

    helm: helmItem
      ? {
          name: helmItem.name,
          path: helmItem.path,
          link: helmItem.link,
          category: helmItem.category,
        }
      : null,

    cape: capeItem
      ? {
          name: capeItem.name,
          path: capeItem.path,
          link: capeItem.link,
          category: capeItem.category,
        }
      : null,

    pet: petItem
      ? {
          name: petItem.name,
          path: petItem.path,
          link: petItem.link,
          category: petItem.category,
        }
      : null,

    misc: miscItem
      ? {
          name: miscItem.name,
          path: miscItem.path,
          link: miscItem.link,
          category: miscItem.category,
        }
      : null,

    hair: hairItem
      ? {
          name: hairItem.name,
          path: hairItem.path,
          gender: hairItem.gender ?? gender,
        }
      : null,

    // Colors
    colorHair: hairColor,
    colorSkin: skinColor,
    colorEye: eyeColor,
    colorTrim: trimColor,
    colorBase: baseColor,
    colorAccessory: accessoryColor,
  };

  // ---------------------------------------------------------------------------
  // EXTENDED CHARACTER (for renderer API)
  // ---------------------------------------------------------------------------
  const extendedCharacter: CharacterDataExtended = {
    ...character,
    emote,
    showNamePlate,
    showCosmetics: false,
    nameColor,
    dualWield: options.getBoolean("dual_wield") ?? false,
  };

  const settings = new SettingsBuilder()
    .set("transparent", transparent)
    .set("format", format)
    .set("commandId", commandId)
    .build();

  // ---------------------------------------------------------------------------
  // RENDER CHARACTER
  // ---------------------------------------------------------------------------
  const req: RenderRequest = {
    command: data.name as RenderRequest["command"],
    users: [extendedCharacter],
    settings,
  };

  await renderSemaphore.use(async () => {
    const [ok, buffer] = await renderCharacter(req);

    if (!ok || !buffer) {
      return replyRenderFailed(interaction);
    }

    const attachment = new AttachmentBuilder(buffer, {
      name: `herochargen.${settings.format}`,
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

  // Normalize special field names
  const field = focused.name === "weaponoff" ? "weapon" : focused.name;

  return await autocompleteItems(interaction, field, focused.value ?? "");
}
