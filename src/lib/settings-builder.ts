import { RenderSettings, defaultSettings } from "../types/render-settings.ts";

export class SettingsBuilder {
  private settings: RenderSettings;

  constructor(initial?: Partial<RenderSettings> | null) {
    this.settings = { ...defaultSettings };
    if (initial) this.apply(initial);
  }

  /**
   * Applies multiple settings at once, skipping null or undefined.
   */
  apply(values: Partial<RenderSettings>): this {
    if (!values) return this;

    (Object.keys(values) as (keyof RenderSettings)[]).forEach((key) => {
      const val = values[key];
      if (val !== null && val !== undefined) {
        // Explicitly assert both key and value to satisfy TS strict inference
        (this.settings as Record<keyof RenderSettings, unknown>)[key] = val;
      }
    });

    return this;
  }

  /**
   * Sets one setting, skipping null or undefined.
   */
  set<K extends keyof RenderSettings>(
    key: K,
    value: RenderSettings[K] | null | undefined
  ): this {
    if (value !== null && value !== undefined) {
      (this.settings as Record<K, unknown>)[key] = value;
    }
    return this;
  }

  get<K extends keyof RenderSettings>(key: K): RenderSettings[K] {
    return this.settings[key];
  }

  build(): RenderSettings {
    const final = { ...this.settings };

    // If PNG force frames = 1
    if (final.format === "png") {
      final.frames = 1;
    }

    // If transparent and not png, force webp
    if (final.transparent && final.format === "gif") {
      final.format = "webp";
    }

    return final;
  }
}
