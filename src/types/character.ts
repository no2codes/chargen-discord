export interface Equipment {
  name: string | null;
  path: string | null;
  link?: string | null;
  category?: string | null;
}

export interface Hair {
  name: string | null;
  path: string | null;
  gender: string | null | undefined;
}

export interface CharacterData {
  colorHair?: number;
  colorSkin?: number;
  colorEye?: number;
  colorTrim?: number;
  colorBase?: number;
  colorAccessory?: number;
  guild?: string;
  gender?: string;
  hairFile?: string;
  hairName?: string;
  hair?: Hair | null;
  name?: string;
  armor?: Equipment | null;
  weapon?: Equipment | null;
  weaponoff?: Equipment | null; // OffHand Weapon
  helm?: Equipment | null;
  cape?: Equipment | null;
  pet?: Equipment | null;
  misc?: Equipment | null;
}

/**
 * Extended character data used during command execution.
 *
 * This interface adds *temporary or contextual* fields that
 * do not come from the API directly — usually from
 * Discord slash command options, such as:
 * - custom background
 * - emote/pose
 * - requestedBy (user info)
 * - cosmetic overrides, etc.
 *
 * These are not persisted in the database or fetched from any of the API.
 */
export interface CharacterDataExtended extends CharacterData {
  background?: string; // Not supported/added yet
  dual_wield?: boolean;
  emote: string;
  showNamePlate: boolean;
  showCosmetics: boolean;
  nameColor: number;
  [key: string]: unknown; // for flexible future additions
}
