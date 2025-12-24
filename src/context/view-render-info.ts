import {
  ContextMenuCommandBuilder,
  ApplicationCommandType,
  MessageContextMenuCommandInteraction,
  MessageFlags,
} from "discord.js";

import { getCommandByMessageId } from "../lib/chargen-commands.ts";

/**
 * Right-click → Apps → View Render Info
 */
export const data = new ContextMenuCommandBuilder()
  .setName("View Render Info")
  .setType(ApplicationCommandType.Message);

export async function executeMessage(
  interaction: MessageContextMenuCommandInteraction
) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const target = interaction.targetMessage;
  const command = await getCommandByMessageId(target.id);

  if (!command || !command.payload) {
    return interaction.editReply({
      content: "❌ No render data was found for this message.",
    });
  }

  const payload = command.payload;
  const u = payload.users[0];

  let out = `**🖼️ Render Information**\n`;
  out += `> **Command:** \`${payload.command}\`\n`;
  out += `> **Requested by:** <@${command.userId}>\n`;

  if (u.name) {
    out += `> **Username:** \`${u.name}\`\n`;
  }

  if (u.guild) {
    out += `> **Guild:** \`${u.guild}\`\n`;
  }

  out += `\n`;

  // ---------------------------------------------------------
  // ITEMS (Armor / Weapons / Cape / Pet etc.)
  // ---------------------------------------------------------
  const items: string[] = [];

  if (u.armor) items.push(`• **Armor:** ${u.armor.name}`);
  if (u.helm) items.push(`• **Helm:** ${u.helm.name}`);
  if (u.cape) items.push(`• **Cape:** ${u.cape.name}`);
  if (u.weapon) items.push(`• **Weapon:** ${u.weapon.name}`);
  if (u.weaponoff) items.push(`• **Offhand:** ${u.weaponoff.name}`);
  if (u.pet) items.push(`• **Pet:** ${u.pet.name}`);
  if (u.misc) items.push(`• **Misc:** ${u.misc.name}`);
  if (u.hair) items.push(`• **Hair Style:** ${u.hair.name}`);

  if (items.length > 0) {
    out += `**🧰 Items Used**\n`;
    out += items.join("\n") + "\n\n";
  }

  // ---------------------------------------------------------
  // COLORS — make them easier to read
  // ---------------------------------------------------------
  const colors = [
    `• **Hair:** \`#${u.colorHair.toString(16).padStart(6, "0")}\``,
    `• **Skin:** \`#${u.colorSkin.toString(16).padStart(6, "0")}\``,
    `• **Eyes:** \`#${u.colorEye.toString(16).padStart(6, "0")}\``,
    `• **Trim:** \`#${u.colorTrim.toString(16).padStart(6, "0")}\``,
    `• **Base:** \`#${u.colorBase.toString(16).padStart(6, "0")}\``,
    `• **Accessory:** \`#${u.colorAccessory.toString(16).padStart(6, "0")}\``,
  ];

  out += `**🎨 Colors**\n`;
  out += colors.join("\n") + "\n\n";

  // ---------------------------------------------------------
  // Extra settings (nameplate, cosmetics, transparent)
  // ---------------------------------------------------------
  if (payload.settings) {
    const s = payload.settings;
    out += `**⚙️ Render Settings**\n`;
    out += `• **Format:** \`${s.format}\`\n`;
    out += `• **Transparent:** \`${s.transparent}\`\n`;
    out += `• **Nameplate:** \`${u.showNamePlate}\`\n`;
    out += `• **Cosmetics:** \`${u.showCosmetics}\`\n`;
  }

  return interaction.editReply({ content: out });
}
