import type { Equipment, Hair } from "./character.ts";
export interface ChargenCommandInput {
  userId: string;
  username: string;
  commandName: string;
  options: any; // raw interaction.options.data
}

export interface ChargenCommand {
  id: number;
  messageId: bigint | null;
  userId: bigint;
  username: string;
  commandName: string;
  options: any;
  payload: any | null;
  createdAt: Date;
}

export interface ParsedChargen {
  weapon: Equipment | null;
  weaponoff: Equipment | null;
  armor: Equipment | null;
  helm: Equipment | null;
  cape: Equipment | null;
  pet: Equipment | null;
  misc: Equipment | null;
  hair: Hair | null;

  colorHair: number | null;
  colorSkin: number | null;
  colorEye: number | null;
  colorTrim: number | null;
  colorBase: number | null;
  colorAccessory: number | null;
}
