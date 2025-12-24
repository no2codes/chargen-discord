export interface FlashVarsRaw {
  // Colors
  intColorHair?: string;
  intColorSkin?: string;
  intColorEye?: string;
  intColorTrim?: string;
  intColorBase?: string;
  intColorAccessory?: string;

  // Character basics
  CharID?: string;
  strName?: string;
  level?: string;
  intLevel?: string;
  guild?: string;
  strGender?: string;
  strFaction?: string;
  stamp?: string;
  bgindex?: string;

  // Achievement bitmask
  ia1?: string;

  // Hair
  strHairFile?: string;
  strHairName?: string;

  // Armor / Class
  strClassName?: string;
  strClassFile?: string;
  strClassLink?: string;
  strArmorName?: string;

  // Weapon
  strWeaponFile?: string;
  strWeaponLink?: string;
  strWeaponType?: string;
  strWeaponName?: string;

  // Cape
  strCapeFile?: string;
  strCapeLink?: string;
  strCapeName?: string;

  // Helm
  strHelmFile?: string;
  strHelmLink?: string;
  strHelmName?: string;

  // Pet
  strPetFile?: string;
  strPetLink?: string;
  strPetName?: string;

  // Misc
  strMiscFile?: string;
  strMiscLink?: string;
  strMiscName?: string;

  // Cosmetics override
  strCustArmorFile?: string;
  strCustArmorLink?: string;
  strCustArmorName?: string;

  strCustHelmFile?: string;
  strCustHelmLink?: string;
  strCustHelmName?: string;

  strCustCapeFile?: string;
  strCustCapeLink?: string;
  strCustCapeName?: string;

  strCustWeaponFile?: string;
  strCustWeaponLink?: string;
  strCustWeaponType?: string;
  strCustWeaponName?: string;
}
