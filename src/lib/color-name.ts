// -------------------------------------------
// sRGB → XYZ → Lab conversions
// -------------------------------------------
function pivotRgb(n: number) {
  n /= 255;
  return n > 0.04045 ? Math.pow((n + 0.055) / 1.055, 2.4) : n / 12.92;
}

function rgbToXyz(r: number, g: number, b: number) {
  r = pivotRgb(r);
  g = pivotRgb(g);
  b = pivotRgb(b);

  return {
    x: r * 0.4124 + g * 0.3576 + b * 0.1805,
    y: r * 0.2126 + g * 0.7152 + b * 0.0722,
    z: r * 0.0193 + g * 0.1192 + b * 0.9505,
  };
}

function pivotXyz(n: number) {
  return n > 0.008856 ? Math.pow(n, 1 / 3) : 7.787 * n + 16 / 116;
}

function xyzToLab(x: number, y: number, z: number) {
  // Normalize by D65 white point
  const refX = 0.95047;
  const refY = 1.0;
  const refZ = 1.08883;

  x = pivotXyz(x / refX);
  y = pivotXyz(y / refY);
  z = pivotXyz(z / refZ);

  return {
    L: 116 * y - 16,
    a: 500 * (x - y),
    b: 200 * (y - z),
  };
}

function rgbToLab(r: number, g: number, b: number) {
  const xyz = rgbToXyz(r, g, b);
  return xyzToLab(xyz.x, xyz.y, xyz.z);
}

// -------------------------------------------
// CIEDE2000 ΔE formula
// -------------------------------------------
function degToRad(d: number) {
  return d * (Math.PI / 180);
}
function radToDeg(r: number) {
  return r * (180 / Math.PI);
}

function ciede2000(lab1: any, lab2: any): number {
  // Full ΔE00 implementation (accurate, standard)
  const { L: L1, a: a1, b: b1 } = lab1;
  const { L: L2, a: a2, b: b2 } = lab2;

  const avgLp = (L1 + L2) / 2;
  const C1 = Math.sqrt(a1 * a1 + b1 * b1);
  const C2 = Math.sqrt(a2 * a2 + b2 * b2);
  const avgC = (C1 + C2) / 2;

  const G =
    0.5 *
    (1 - Math.sqrt(Math.pow(avgC, 7) / (Math.pow(avgC, 7) + Math.pow(25, 7))));
  const a1p = a1 * (1 + G);
  const a2p = a2 * (1 + G);
  const C1p = Math.sqrt(a1p * a1p + b1 * b1);
  const C2p = Math.sqrt(a2p * a2p + b2 * b2);
  const avgCp = (C1p + C2p) / 2;

  const h1p = Math.atan2(b1, a1p);
  const h2p = Math.atan2(b2, a2p);

  let H1p = h1p >= 0 ? radToDeg(h1p) : radToDeg(h1p) + 360;
  let H2p = h2p >= 0 ? radToDeg(h2p) : radToDeg(h2p) + 360;

  let deltahp = 0;
  if (Math.abs(H1p - H2p) <= 180) deltahp = H2p - H1p;
  else deltahp = H2p <= H1p ? H2p - H1p + 360 : H2p - H1p - 360;

  const deltaLp = L2 - L1;
  const deltaCp = C2p - C1p;
  const deltaHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(degToRad(deltahp) / 2);

  const avgHp = (() => {
    if (Math.abs(H1p - H2p) <= 180) return (H1p + H2p) / 2;
    return (H1p + H2p + 360) / 2;
  })();

  const T =
    1 -
    0.17 * Math.cos(degToRad(avgHp - 30)) +
    0.24 * Math.cos(degToRad(2 * avgHp)) +
    0.32 * Math.cos(degToRad(3 * avgHp + 6)) -
    0.2 * Math.cos(degToRad(4 * avgHp - 63));

  const sl =
    1 +
    (0.015 * Math.pow(avgLp - 50, 2)) / Math.sqrt(20 + Math.pow(avgLp - 50, 2));
  const sc = 1 + 0.045 * avgCp;
  const sh = 1 + 0.015 * avgCp * T;

  const deltaTheta = 30 * Math.exp(-Math.pow((avgHp - 275) / 25, 2));
  const rc =
    2 * Math.sqrt(Math.pow(avgCp, 7) / (Math.pow(avgCp, 7) + Math.pow(25, 7)));
  const rt = -rc * Math.sin(degToRad(2 * deltaTheta));

  return Math.sqrt(
    Math.pow(deltaLp / sl, 2) +
      Math.pow(deltaCp / sc, 2) +
      Math.pow(deltaHp / sh, 2) +
      rt * (deltaCp / sc) * (deltaHp / sh)
  );
}

// -------------------------------------------
// Color dictionary (expanded, AQW-friendly)
// -------------------------------------------
const NAMED_COLORS = [
  // --- GRAYSCALE ---
  { name: "Black", r: 0, g: 0, b: 0 },
  { name: "Very Dark Gray", r: 32, g: 32, b: 32 },
  { name: "Dark Gray", r: 64, g: 64, b: 64 },
  { name: "Gray", r: 96, g: 96, b: 96 },
  { name: "Medium Gray", r: 128, g: 128, b: 128 },
  { name: "Light Gray", r: 160, g: 160, b: 160 },
  { name: "Soft Gray", r: 192, g: 192, b: 192 },
  { name: "Very Light Gray", r: 224, g: 224, b: 224 },
  { name: "White", r: 255, g: 255, b: 255 },

  // --- PURE REDS ---
  { name: "Dark Red", r: 139, g: 0, b: 0 },
  { name: "Red", r: 255, g: 0, b: 0 },
  { name: "Bright Red", r: 255, g: 50, b: 50 },
  { name: "Soft Red", r: 255, g: 80, b: 80 },
  { name: "Light Red", r: 255, g: 120, b: 120 },
  { name: "Rose", r: 255, g: 80, b: 128 },

  // --- ORANGES ---
  { name: "Dark Orange", r: 200, g: 80, b: 0 },
  { name: "Orange", r: 255, g: 128, b: 0 },
  { name: "Bright Orange", r: 255, g: 165, b: 0 },
  { name: "Soft Orange", r: 255, g: 180, b: 80 },
  { name: "Light Orange", r: 255, g: 200, b: 120 },

  // --- YELLOWS ---
  { name: "Dark Yellow", r: 200, g: 200, b: 0 },
  { name: "Yellow", r: 255, g: 255, b: 0 },
  { name: "Bright Yellow", r: 255, g: 255, b: 80 },
  { name: "Soft Yellow", r: 255, g: 255, b: 150 },
  { name: "Light Yellow", r: 255, g: 255, b: 200 },
  { name: "Gold", r: 255, g: 215, b: 0 },

  // --- BROWNS ---
  { name: "Dark Brown", r: 101, g: 67, b: 33 },
  { name: "Brown", r: 139, g: 69, b: 19 },
  { name: "Chestnut", r: 150, g: 75, b: 0 },
  { name: "Soft Brown", r: 181, g: 101, b: 29 },
  { name: "Light Brown", r: 205, g: 133, b: 63 },
  { name: "Beige", r: 245, g: 245, b: 220 },

  // --- GREENS ---
  { name: "Dark Green", r: 0, g: 100, b: 0 },
  { name: "Forest Green", r: 34, g: 139, b: 34 },
  { name: "Green", r: 0, g: 255, b: 0 },
  { name: "Bright Green", r: 80, g: 255, b: 80 },
  { name: "Soft Green", r: 120, g: 255, b: 120 },
  { name: "Lime", r: 128, g: 255, b: 128 },
  { name: "Pale Green", r: 200, g: 255, b: 200 },

  // --- CYANS / TEALS ---
  { name: "Dark Cyan", r: 0, g: 128, b: 128 },
  { name: "Teal", r: 0, g: 150, b: 150 },
  { name: "Cyan", r: 0, g: 255, b: 255 },
  { name: "Bright Cyan", r: 80, g: 255, b: 255 },
  { name: "Soft Cyan", r: 150, g: 255, b: 255 },
  { name: "Pale Cyan", r: 200, g: 255, b: 255 },

  // --- BLUES ---
  { name: "Dark Blue", r: 0, g: 0, b: 139 },
  { name: "Blue", r: 0, g: 0, b: 255 },
  { name: "Strong Blue", r: 40, g: 40, b: 255 },
  { name: "Royal Blue", r: 65, g: 105, b: 225 },
  { name: "Bright Blue", r: 80, g: 80, b: 255 },
  { name: "Soft Blue", r: 120, g: 120, b: 255 },
  { name: "Pale Blue", r: 180, g: 180, b: 255 },

  { name: "Indigo", r: 75, g: 0, b: 130 },

  // --- PURPLES / VIOLETS ---
  { name: "Dark Purple", r: 64, g: 0, b: 64 },
  { name: "Purple", r: 128, g: 0, b: 128 },
  { name: "Plum", r: 142, g: 69, b: 133 },
  { name: "Violet", r: 153, g: 51, b: 255 },
  { name: "Bright Violet", r: 180, g: 80, b: 255 },
  { name: "Lavender", r: 200, g: 160, b: 255 },
  { name: "Soft Purple", r: 210, g: 170, b: 255 },
  { name: "Pale Purple", r: 230, g: 200, b: 255 },

  // --- MAGENTAS / PINKS ---
  { name: "Dark Magenta", r: 139, g: 0, b: 139 },
  { name: "Magenta", r: 255, g: 0, b: 255 },
  { name: "Bright Magenta", r: 255, g: 80, b: 255 },
  { name: "Light Magenta", r: 255, g: 150, b: 255 },

  { name: "Dark Pink", r: 200, g: 80, b: 150 },
  { name: "Pink", r: 255, g: 105, b: 180 },
  { name: "Soft Pink", r: 255, g: 160, b: 200 },
  { name: "Light Pink", r: 255, g: 200, b: 220 },
  { name: "Pale Pink", r: 255, g: 230, b: 240 },
];

// -------------------------------------------
// FINAL: Best color name via CIEDE2000
// -------------------------------------------
export function colorToName(hexValue: number): string {
  const r = (hexValue >> 16) & 0xff;
  const g = (hexValue >> 8) & 0xff;
  const b = hexValue & 0xff;

  const targetLab = rgbToLab(r, g, b);
  let best = "Unknown";
  let bestDistance = Infinity;

  for (const c of NAMED_COLORS) {
    const lab = rgbToLab(c.r, c.g, c.b);
    const d = ciede2000(targetLab, lab);
    if (d < bestDistance) {
      bestDistance = d;
      best = c.name;
    }
  }

  return best;
}

export function toHex(value: number): string {
  return "0x" + value.toString(16).toUpperCase().padStart(6, "0");
}
