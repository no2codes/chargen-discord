import type { AutocompleteInteraction } from "discord.js";

/** Full list of valid AQW emotes (case-sensitive originals preserved). */
export const EMOTES = [
  "Ready",
  "Idle",
  "mountWalk",
  "horseWalk",
  "throneWalk",
  "Walk",
  "Dance",
  "Laugh",
  "Point",
  "Use",
  "Stern",
  "SternLoop",
  "Salute",
  "Cheer",
  "Facepalm",
  "Airguitar",
  "Backflip",
  "Sleep",
  "Jump",
  "Punt",
  "Dance2",
  "Swordplay",
  "Feign",
  "Dead",
  "Wave",
  "Bow",
  "Rest",
  "Cry",
  "Unsheath",
  "Fight",
  "WhipAttack",
  "GunAttack",
  "RifleAttack",
  "Attack1",
  "Attack2",
  "Attack3",
  "Attack4",
  "Hit",
  "Knockout",
  "Getup",
  "Stab",
  "Thrash",
  "Castgood",
  "Cast1",
  "Cast2",
  "Cast3",
  "Sword/ShieldFight",
  "Sword/ShieldAttack1",
  "Sword/ShieldAttack2",
  "ShieldBlock",
  "DuelWield/DaggerFight",
  "DuelWield/DaggerAttack1",
  "DuelWield/DaggerAttack2",
  "FistweaponFight",
  "FistweaponAttack1",
  "FistweaponAttack2",
  "PolearmFight",
  "PolearmAttack1",
  "PolearmAttack2",
  "RangedFight",
  "RangedAttack1",
  "RangedAttack2",
  "UnarmedFight",
  "UnarmedAttack1",
  "UnarmedAttack2",
  "KickAttack",
  "FlipAttack",
  "Dodge",
  "Powerup",
  "Kneel",
  "Jumpcheer",
  "Salute2",
  "Cry2",
  "Spar",
  "Samba",
  "Stepdance",
  "Headbang",
  "Dazed",
  "Psychic1",
  "Psychic2",
  "Danceweapon",
  "Useweapon",
  "Throw",
  "FireBreath",
  "RifleAttack2",
  "RifleFight",
  "GunAttack2",
  "RangedAttack3",
] as const;

/** A strict TypeScript type for valid emote strings. */
export type EmoteName = (typeof EMOTES)[number];
export const DEFAULT_EMOTE: EmoteName = "Idle";

/**
 * Normalize an emote string (case-insensitive lookup).
 * Returns the canonical emote name or a default ("Idle") if invalid.
 */
export function getEmote(input: string | null): EmoteName {
  if (!input) return DEFAULT_EMOTE;
  const found = EMOTES.find(
    (emote) => emote.toLowerCase() === input.toLowerCase()
  );
  return found ?? DEFAULT_EMOTE;
}
