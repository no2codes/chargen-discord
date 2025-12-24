import db from "./db.ts";
import type {
  ChargenCommandInput,
  ChargenCommand,
} from "../types/chargenCommand.ts";

import { RenderRequest } from "../types/render-request.ts";
import { ParsedPayload } from "../types/parsed-payload.ts";

/**
 * Insert a new command log BEFORE rendering.
 * Returns the generated command ID.
 */
export async function saveRenderCommand(
  input: ChargenCommandInput
): Promise<number> {
  const { userId, username, commandName, options } = input;

  const rows = await db`
    INSERT INTO chargen_commands (
      user_id,
      username,
      command_name,
      options
    ) VALUES (
      ${userId},
      ${username},
      ${commandName},
      ${options}::jsonb
    )
    RETURNING id::integer;
  `;

  return rows[0].id;
}

/**
 * After the image has been rendered and message sent,
 * update BOTH message_id and payload in one atomic query.
 */
export async function finalizeCommand(
  commandId: number,
  messageId: string,
  payload: RenderRequest
): Promise<void> {
  await db`
  UPDATE chargen_commands
  SET 
    message_id = ${messageId},
    payload    = ${db.json(payload as any)}
  WHERE id = ${commandId}
`;
}

/**
 * Lookup by message ID (for context menu)
 */
export async function getCommandByMessageId(
  messageId: string
): Promise<ChargenCommand | null> {
  const rows = await db`
    SELECT
      id,
      message_id,
      user_id,
      username,
      command_name,
      options,
      payload,
      created_at
    FROM chargen_commands
    WHERE message_id = ${messageId}
    LIMIT 1;
  `;

  if (!rows.length) return null;

  const r = rows[0];

  return {
    id: r.id,
    messageId: r.message_id ? r.message_id : null,
    userId: r.user_id,
    username: r.username,
    commandName: r.command_name,

    options: r.options, // JSONB → already JSON object
    payload: r.payload as ParsedPayload | null,

    createdAt: r.created_at,
  };
}
