export interface RenderSettings {
  frames: number;
  scale: number;
  transparent: boolean;
  resolution: number;
  timeout: number;
  fps: number;
  logo: boolean;
  theme: string | null;
  format: "gif" | "png" | "webp";
  commandId: number;
}

export const defaultSettings: RenderSettings = {
  frames: 80,
  scale: 7,
  transparent: false,
  resolution: 720,
  timeout: 120,
  fps: 24,
  logo: false,
  theme: null,
  format: "gif",
  commandId: 0,
};
