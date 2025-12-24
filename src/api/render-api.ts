import fetch from "node-fetch";
import { Buffer } from "node:buffer";
import type { RenderRequest } from "../types/render-request.ts";
import { RENDER_URL } from "../config.ts";

/**
 * Sends a render request to the Chargen server and returns the image buffer.
 *
 * @returns [requestOk, buffer]
 * - requestOk → false if the request failed or timed out
 * - buffer → Node.js Buffer if successful, else null
 */
export async function renderCharacter(
  request: RenderRequest
): Promise<[requestOk: boolean, buffer: Buffer | null]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120_000); // 60s

  try {
    const response = await fetch(RENDER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    if (!response.ok || !response.body) {
      return [false, null];
    }

    const blob = await response.blob();
    const arrayBuffer = await blob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return [true, buffer];
  } catch {
    // Includes AbortError or any fetch failure
    return [false, null];
  } finally {
    clearTimeout(timeout);
  }
}
