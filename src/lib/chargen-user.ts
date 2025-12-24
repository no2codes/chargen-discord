import db from "./db.ts";
import type { UserProfile, UserProfileInput } from "../types/chargenUser.ts";

/**
 * Saves or updates the AQW username for a Discord user.
 * Uses UPSERT on discord_id.
 */
export async function saveUserProfile(input: UserProfileInput): Promise<void> {
  const { discordId, username } = input;

  await db`
    INSERT INTO chargen_user_profiles (
      discord_id,
      username
    ) VALUES (
      ${discordId}::bigint,
      ${username}
    )
    ON CONFLICT (discord_id)
    DO UPDATE SET
      username = EXCLUDED.username,
      updated_at = CURRENT_TIMESTAMP;
  `;
}

/**
 * Fetch the user profile (via Discord ID)
 */
export async function getUserProfile(
  discordId: string
): Promise<UserProfile | null> {
  const rows = await db`
    SELECT
      discord_id,
      username,
      updated_at
    FROM chargen_user_profiles
    WHERE discord_id = ${discordId}::bigint
    LIMIT 1;
  `;

  if (!rows.length) return null;

  const r = rows[0];

  return {
    discordId: r.discord_id,
    username: r.username,
    updatedAt: r.updated_at,
  };
}

/** Delete user profile */
export async function deleteUserProfile(discordId: string): Promise<void> {
  await db`
    DELETE FROM chargen_user_profiles
    WHERE discord_id = ${discordId}::bigint;
  `;
}
