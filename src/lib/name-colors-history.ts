import db from "./db.ts";

/**
 * Fetch the display name color for a given username
 * based on the user's most recent activity record.
 *
 * Calls PostgreSQL function:
 *   get_latest_display_name_color(username CITEXT)
 */
export async function getLatestDisplayNameColor(
  username: string
): Promise<number> {
  const rows = await db`
    SELECT get_latest_display_name_color(${username}) AS color;
  `;

  // If no row returned, fallback to white (#FFFFFF)
  const color = rows[0]?.color ?? 16777215;

  return Number(color);
}
