export interface ChargenUserColors {
  discordId: bigint;
  colorHair: number;
  colorSkin: number;
  colorEye: number;
  colorTrim: number;
  colorBase: number;
  colorAccessory: number;
  updatedAt: Date;
}

export interface ChargenUserColorInput {
  discordId: string;
  colorHair: number;
  colorSkin: number;
  colorEye: number;
  colorTrim: number;
  colorBase: number;
  colorAccessory: number;
}
