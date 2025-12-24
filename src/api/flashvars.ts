import { FlashVarsRaw } from "../types/flashvars.ts";

type FlashVarsKey = keyof FlashVarsRaw;

export function parseFlashVars(params: URLSearchParams): FlashVarsRaw {
  const fv: FlashVarsRaw = {};

  for (const [key, value] of params.entries()) {
    (fv as any)[key] = value;
  }

  return fv;
}
