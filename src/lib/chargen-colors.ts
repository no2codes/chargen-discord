import db from "./db.ts";
import {
  ChargenUserColors,
  ChargenUserColorInput,
} from "../types/chargenColors.ts";

/**
 * Saves or updates the user's color configuration.
 * Uses UPSERT on discord_id.
 */
export async function saveUserColors(
  input: ChargenUserColorInput
): Promise<void> {
  const {
    discordId,
    colorHair,
    colorSkin,
    colorEye,
    colorTrim,
    colorBase,
    colorAccessory,
  } = input;

  await db`
    INSERT INTO chargen_user_colors (
      discord_id,
      color_hair,
      color_skin,
      color_eye,
      color_trim,
      color_base,
      color_accessory
    ) VALUES (
     ${discordId}::bigint,
      ${colorHair},
      ${colorSkin},
      ${colorEye},
      ${colorTrim},
      ${colorBase},
      ${colorAccessory}
    )
    ON CONFLICT (discord_id)
    DO UPDATE SET
      color_hair = EXCLUDED.color_hair,
      color_skin = EXCLUDED.color_skin,
      color_eye = EXCLUDED.color_eye,
      color_trim = EXCLUDED.color_trim,
      color_base = EXCLUDED.color_base,
      color_accessory = EXCLUDED.color_accessory,
      updated_at = CURRENT_TIMESTAMP;
  `;
}

/**
 * Fetches a user's saved colors.
 */
export async function getUserColors(
  discordId: string
): Promise<ChargenUserColors | null> {
  const rows = await db`
    SELECT
      discord_id,
      color_hair,
      color_skin,
      color_eye,
      color_trim,
      color_base,
      color_accessory,
      updated_at
    FROM chargen_user_colors
    WHERE discord_id = ${discordId}::bigint
    LIMIT 1;
  `;

  if (!rows.length) return null;

  const row = rows[0];

  return {
    discordId: row.discord_id,
    colorHair: row.color_hair,
    colorSkin: row.color_skin,
    colorEye: row.color_eye,
    colorTrim: row.color_trim,
    colorBase: row.color_base,
    colorAccessory: row.color_accessory,
    updatedAt: row.updated_at,
  };
}
