import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  AutocompleteInteraction,
  AttachmentBuilder,
} from "discord.js";

import { renderSemaphore, colorHandler } from "../shared.ts";
import { ItemSearch } from "../lib/item-search/itemSearcher.ts";
import { renderCharacter } from "../api/render-api.ts";
import { SettingsBuilder } from "../lib/settings-builder.ts";
import type { CharacterDataExtended } from "../types/character.ts";
import { autocompleteAnyItem } from "../handlers/autocomplete/index.ts";
import { DEFAULT_EMOTE } from "../lib/emotes.ts";
import { getUserColors } from "../lib/chargen-colors.ts";
import { RenderRequest } from "../types/render-request.ts";
import { expireReply } from "../lib/expireReply.ts";
import { replyRenderFailed } from "../lib/reply-presets.ts";
import { saveRenderCommand, finalizeCommand } from "../lib/chargen-commands.ts";

export const data = new SlashCommandBuilder()
  .setName("display-item")
  .setDescription("Render and display a single item.")

  // Item selector
  .addIntegerOption((opt) =>
    opt
      .setName("item")
      .setDescription("Item to display.")
      .setRequired(true)
      .setAutocomplete(true)
  )

  // Output format
  .addStringOption((opt) =>
    opt
      .setName("format")
      .setDescription("Output file format.")
      .addChoices({ name: "png", value: "png" }, { name: "gif", value: "gif" })
  )

  // Transparent toggle
  .addBooleanOption((opt) =>
    opt.setName("transparent").setDescription("Transparent output.")
  )

  // COLOR OVERRIDES (optional)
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

  .toJSON();

/**
 * Handle /display-item
 */
export async function execute(interaction: ChatInputCommandInteraction) {
  console.log("COMMAND DISPLAY-ITEM");

  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferReply();
  }

  const discordId = interaction.user.id;
  const requesterName =
    interaction.user.username ?? interaction.user.globalName ?? "";

  const options = interaction.options;
  const transparent = options.getBoolean("transparent") ?? false;

  // ---------------------------------------------------------------------------
  // BASIC OPTIONS
  // ---------------------------------------------------------------------------
  const format = (options.getString("format") ?? "gif") as
    | "png"
    | "gif"
    | "webp";

  // ---------------------------------------------------------------------------
  // LOAD USER COLORS FROM DATABASE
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

  // Final chosen colors (override → saved → default)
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
  // FIND ITEM BY ID
  // ---------------------------------------------------------------------------
  const item = ItemSearch.getItemById(options.getInteger("item") ?? -1);

  if (!item) {
    return interaction.editReply("Item not found.");
  }

  const category = item.searchCategory;

  // ---------------------------------------------------------------------------
  // VALIDATE ITEM TYPE
  // ---------------------------------------------------------------------------
  if (category === "armor") {
    return interaction
      .editReply(
        "Armors cannot be displayed using `/display-item`. Use `/chargen` instead."
      )
      .then(expireReply(interaction));
  }

  if (category === "hair") {
    return interaction
      .editReply(
        "Hair cannot be displayed using `/display-item`. Use `/chargen` instead."
      )
      .then(expireReply(interaction));
  }

  // ---------------------------------------------------------------------------
  // BUILD TEMP CHARACTER FOR SINGLE ITEM RENDER
  // ---------------------------------------------------------------------------
  const character: CharacterDataExtended = {
    name: "",
    guild: "",
    gender: "M",
    emote: DEFAULT_EMOTE,
    showNamePlate: false,
    showCosmetics: false,
    nameColor: 0xffffff,

    // one slot only (others null)
    weapon: null,
    helm: null,
    cape: null,
    pet: null,
    misc: null,

    // apply colors
    colorHair: hairColor,
    colorSkin: skinColor,
    colorEye: eyeColor,
    colorTrim: trimColor,
    colorBase: baseColor,
    colorAccessory: accessoryColor,
  };

  // Assign item into the correct slot
  switch (category) {
    case "weapon":
      character.weapon = {
        name: item.name,
        path: item.path,
        link: item.link,
        category: item.category,
      };
      break;

    case "helm":
      character.helm = {
        name: item.name,
        path: item.path,
        link: item.link,
        category: item.category,
      };
      break;

    case "cape":
      character.cape = {
        name: item.name,
        path: item.path,
        link: item.link,
        category: item.category,
      };
      break;

    case "pet":
      character.pet = {
        name: item.name,
        path: item.path,
        link: item.link,
        category: item.category,
      };
      break;

    case "misc":
      character.misc = {
        name: item.name,
        path: item.path,
        link: item.link,
        category: item.category,
      };
      break;

    default:
      return interaction
        .editReply(
          "Unsupported item type. Only weapon / helm / cape / pet / misc."
        )
        .then(expireReply(interaction));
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
  // RENDERING
  // ---------------------------------------------------------------------------
  const settings = new SettingsBuilder()
    .set("transparent", transparent)
    .set("frames", 100)
    .set("scale", 8)
    .set("format", format)
    .set("commandId", commandId)
    .build();

  const req: RenderRequest = {
    command: data.name as RenderRequest["command"],
    users: [character],
    settings,
  };

  await renderSemaphore.use(async () => {
    const [ok, buffer] = await renderCharacter(req);

    if (!ok || !buffer) {
      return replyRenderFailed(interaction);
    }

    const attachment = new AttachmentBuilder(buffer, {
      name: `displayitem.${settings.format}`,
    });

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

  if (focused.name === "item") {
    return await autocompleteAnyItem(interaction, focused.value ?? "", {
      excludeArmors: true,
    });
  }
}
