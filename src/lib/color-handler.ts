/**
 * ColorHandler — provides utilities for resolving
 * user-defined custom colors from text or numeric input.
 */
export class ColorHandler {
  /** Named colors usable for custom color input. */
  private readonly namedColors = new Map<string, number>([
    ["red", 0x942222],
    ["pink", 0xdca1a1],
    ["burgundy", 0x660033],
    ["rose", 0x990e53],
    ["beige", 0xede8d0],
    ["cream", 0xfdfbd4],
    ["gold", 0xc2b067],
    ["lion", 0xdecc9c],
    ["vanilla", 0xf3e5ab],
    ["orange", 0xffa500],
    ["peach", 0xffd3ac],
    ["tan", 0xd6b588],
    ["almond", 0xeed9c4],
    ["teal", 0x008080],
    ["emerald", 0x40826d],
    ["sky", 0x82c8e5],
    ["misty", 0xb5c7eb],
    ["gray", 0xd3d3d3],
    ["platinum", 0xd9d9d9],
    ["black", 0x252525],
    ["sand", 0xcbbd93],
    ["lavender", 0xd3d3ff],
    ["magenta", 0xfd3db5],
    ["indigo", 0x7000bf],
  ]);

  /**
   * Attempts to parse a user-provided color (hex, name, or number).
   * Returns the parsed numeric color, or `null` if invalid.
   */
  parseColor(input: string | number | null | undefined): number | null {
    if (input == null) return null;

    if (typeof input === "number") {
      return input >= 0x000000 && input <= 0xffffff ? input : null;
    }

    const trimmed = input.trim();
    if (!trimmed) return null;

    const color = trimmed.toLowerCase();

    // Named color match
    const named = this.namedColors.get(color);
    if (named !== undefined) return named;

    // Hex formats (#fff, 0xabc123, abc123)
    const hex = color.replace(/^#|0x/, "");
    if (/^[0-9a-f]{3,8}$/i.test(hex)) {
      const parsed = parseInt(hex, 16);
      return Number.isNaN(parsed) ? null : parsed;
    }

    return null;
  }

  /**
   * Returns the default color (black).
   */
  getDefaultColor(): number {
    return 9229823;
  }
}
