import fetch from "node-fetch";
import * as cheerio from "cheerio";
import { API_URL } from "../config.ts";
import { parseFlashVars } from "./flashvars.ts";
import { flashVarsToCharacter } from "./flashVarsToCharacter.ts";
import { CharPageResult } from "../types/charPage.ts";

const headers = {
  "User-Agent": "Hi",
  foo: "bar",
};

function extractFlashVars(html: string): string | null {
  const $ = cheerio.load(html);

  const param = $("param")
    .filter((_, el) => ($(el).attr("name") || "").toLowerCase() === "flashvars")
    .first();

  if (param.length) return param.attr("value") ?? null;

  const embed = $("embed[flashvars]").first();
  if (embed.length) return embed.attr("flashvars") ?? null;

  return null;
}

function extractCCID(html: string): number | null {
  const match = html.match(/var\s+ccid\s*=\s*(\d+)\s*;/);
  if (!match) return null;
  return Number(match[1]);
}

export async function fetchCharPage(
  username: string,
  showCosmetics = true
): Promise<CharPageResult> {
  try {
    const url = `${API_URL}${encodeURIComponent(username)}`;
    const resp = await fetch(url, { headers });

    if (!resp.ok) {
      return {
        requestOk: false,
        accessible: false,
        character: null,
        flashVars: null,
        ccid: null,
      };
    }

    const html = await resp.text();

    // Character ID
    const ccid = extractCCID(html);

    const flashvars = extractFlashVars(html);

    if (!flashvars || !ccid) {
      return {
        requestOk: true,
        accessible: false,
        character: null,
        flashVars: null,
        ccid: null,
      };
    }

    const params = new URLSearchParams(flashvars);
    const flashVarsRaw = parseFlashVars(params);
    const character = flashVarsToCharacter(flashVarsRaw, showCosmetics);

    return {
      requestOk: true,
      accessible: true,
      character: character,
      flashVars: flashVarsRaw,
      ccid,
    };
  } catch {
    return {
      requestOk: false,
      accessible: false,
      character: null,
      flashVars: null,
      ccid: null,
    };
  }
}
