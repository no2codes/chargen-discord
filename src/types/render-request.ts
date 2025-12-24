import type { CharacterData } from "./character.ts";
import type { RenderSettings } from "./render-settings.ts";

export interface RenderRequest {
  command: "char" | "chargen" | "display-item" | "char-preview";
  users: CharacterData[];
  settings: RenderSettings;
}
//renderCommand?: string
