// parsed-payload.ts
import type { CharacterData } from "./character.ts";
import type { RenderSettings } from "./render-settings.ts";

export interface ParsedPayload {
  command: string;
  users: CharacterData[];
  settings: RenderSettings;
}
