import { ItemSearch } from "./item-search/itemSearcher.ts";
import type { ParsedChargen } from "../types/chargenCommand.ts";
import { Equipment } from "../types/character.ts";
import { Hair } from "../types/character.ts";

// helper to safely convert item to Equipment shape
function toEquipment(item: any): Equipment {
  return {
    name: item?.name ?? null,
    path: item?.path ?? null,
    link: item?.link ?? null,
    category: item?.category ?? null,
  };
}

function toHair(item: any, gender: string | null): Hair {
  return {
    name: item?.name ?? null,
    path: item?.path ?? null,
    gender: item?.gender ?? gender ?? null,
  };
}

export function parseChargenOptions(options: any[]): ParsedChargen {
  const getNum = (name: string): number | null => {
    const opt = options.find((o) => o.name === name);
    return opt && typeof opt.value === "number" ? opt.value : null;
  };

  const getColor = (name: string): number | null => {
    const raw = options.find((o) => o.name === name)?.value;
    if (!raw) return null;

    const numeric = parseInt(raw.toString().replace("#", ""), 16);
    return Number.isNaN(numeric) ? null : numeric;
  };

  // Raw IDs
  const hairId = getNum("hair");
  const genderOpt = options.find((x) => x.name === "gender")?.value as
    | "M"
    | "F"
    | null;

  // Look up items using ItemSearch
  const lookupEquip = (id: number | null) =>
    id ? ItemSearch.getItemById(id) : null;

  return {
    weapon: lookupEquip(getNum("weapon"))
      ? toEquipment(lookupEquip(getNum("weapon")))
      : null,
    weaponoff: lookupEquip(getNum("weaponoff"))
      ? toEquipment(lookupEquip(getNum("weaponoff")))
      : null,
    armor: lookupEquip(getNum("armor"))
      ? toEquipment(lookupEquip(getNum("armor")))
      : null,
    helm: lookupEquip(getNum("helm"))
      ? toEquipment(lookupEquip(getNum("helm")))
      : null,
    cape: lookupEquip(getNum("cape"))
      ? toEquipment(lookupEquip(getNum("cape")))
      : null,
    pet: lookupEquip(getNum("pet"))
      ? toEquipment(lookupEquip(getNum("pet")))
      : null,
    misc: lookupEquip(getNum("misc"))
      ? toEquipment(lookupEquip(getNum("misc")))
      : null,

    hair:
      hairId && ItemSearch.getHairById(hairId)
        ? toHair(ItemSearch.getHairById(hairId), genderOpt)
        : null,

    // Colors
    colorHair: getColor("haircolor"),
    colorSkin: getColor("skincolor"),
    colorEye: getColor("eyecolor"),
    colorTrim: getColor("trimcolor"),
    colorBase: getColor("basecolor"),
    colorAccessory: getColor("accessorycolor"),
  };
}
