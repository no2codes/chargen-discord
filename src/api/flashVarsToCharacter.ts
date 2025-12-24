import { FlashVarsRaw } from "../types/flashvars.ts";
import { CharacterData, Hair, Equipment } from "../types/character.ts";

function getAchievement(ia: number, ia1: number): boolean {
  if (ia < 0 || ia > 31) return false;
  return (ia1 & Math.pow(2, ia)) === 0;
}

function buildEquipment(
  name?: string,
  path?: string,
  link?: string,
  category?: string
): Equipment | null {
  if (!path || path === "none") return null;

  return {
    name: name ?? null,
    path,
    link: link ?? null,
    category: category ?? null,
  };
}

function buildHair(name?: string, path?: string): Hair | null {
  if (!path) return null;

  return {
    name: name ?? null,
    path,
    gender: path.split("/")?.[1] ?? null,
  };
}

export function flashVarsToCharacter(
  fv: FlashVarsRaw,
  showCosmetics = true
): CharacterData {
  const ia1 = fv.ia1 ? parseInt(fv.ia1, 10) : 0;

  const showHelm = getAchievement(1, ia1);
  const showCape = getAchievement(0, ia1);
  const showPet = getAchievement(2, ia1);

  const character: CharacterData = {
    colorHair: fv.intColorHair ? +fv.intColorHair : undefined,
    colorSkin: fv.intColorSkin ? +fv.intColorSkin : undefined,
    colorEye: fv.intColorEye ? +fv.intColorEye : undefined,
    colorTrim: fv.intColorTrim ? +fv.intColorTrim : undefined,
    colorBase: fv.intColorBase ? +fv.intColorBase : undefined,
    colorAccessory: fv.intColorAccessory ? +fv.intColorAccessory : undefined,

    guild: fv.guild,
    gender: fv.strGender,
    name: fv.strName,

    hairFile: fv.strHairFile,
    hairName: fv.strHairName,

    hair: buildHair(fv.strHairName, fv.strHairFile),
  };

  // --- BASE EQUIPMENT ---
  character.armor = buildEquipment(
    fv.strArmorName ?? fv.strClassName,
    fv.strClassFile,
    fv.strClassLink
  );

  character.weapon = buildEquipment(
    fv.strWeaponName,
    fv.strWeaponFile,
    fv.strWeaponLink,
    fv.strWeaponType
  );

  character.misc = buildEquipment(
    fv.strMiscName,
    fv.strMiscFile,
    fv.strMiscLink
  );

  // Helm
  if (showHelm) {
    character.helm = buildEquipment(
      fv.strHelmName,
      fv.strHelmFile,
      fv.strHelmLink
    );
  }

  // Cape
  if (showCape) {
    character.cape = buildEquipment(
      fv.strCapeName,
      fv.strCapeFile,
      fv.strCapeLink
    );
  }

  // Pet
  if (showPet) {
    character.pet = buildEquipment(fv.strPetName, fv.strPetFile, fv.strPetLink);
  }

  // --- COSMETICS OVERRIDE ---
  if (showCosmetics) {
    // Armor cosmetic override
    if (fv.strCustArmorFile && fv.strCustArmorFile !== "none") {
      character.armor = buildEquipment(
        fv.strCustArmorName,
        fv.strCustArmorFile,
        fv.strCustArmorLink
      );
    }

    // Weapon cosmetic override
    if (fv.strCustWeaponFile && fv.strCustWeaponFile !== "none") {
      character.weapon = buildEquipment(
        fv.strCustWeaponName,
        fv.strCustWeaponFile,
        fv.strCustWeaponLink,
        fv.strCustWeaponType
      );
    }

    // Cape cosmetic override
    if (showCape && fv.strCustCapeFile && fv.strCustCapeFile !== "none") {
      character.cape = buildEquipment(
        fv.strCustCapeName,
        fv.strCustCapeFile,
        fv.strCustCapeLink
      );
    }

    // Helm cosmetic override
    if (showHelm && fv.strCustHelmFile && fv.strCustHelmFile !== "none") {
      character.helm = buildEquipment(
        fv.strCustHelmName,
        fv.strCustHelmFile,
        fv.strCustHelmLink
      );
    }
  }

  return character;
}
