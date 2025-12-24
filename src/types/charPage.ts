import { CharacterData } from "./character.ts";
import { FlashVarsRaw } from "../types/flashvars.ts";

export interface CharPageResult {
  requestOk: boolean; // Was the HTTP request itself successful?
  accessible: boolean; // Was the character page readable / not private?
  character: CharacterData | null;
  flashVars: FlashVarsRaw | null;
  ccid: number | null;
}
