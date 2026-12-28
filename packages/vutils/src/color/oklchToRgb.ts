import { clamp } from '../common';

function linearToSrgbChannel(value: number): number {
  if (value <= 0) {
    return 0;
  }
  if (value >= 1) {
    return 1;
  }
  return value <= 0.0031308 ? 12.92 * value : 1.055 * Math.pow(value, 1 / 2.4) - 0.055;
}

/**
 * Convert OKLCH color (L in [0, 1], C >= 0, H in degrees) to gamma-encoded sRGB [0, 255].
 */
export default function oklchToRgb(l: number, c: number, h: number) {
  const lightness = clamp(l, 0, 1);
  const chroma = Math.max(0, c);
  const hRad = ((((h % 360) + 360) % 360) * Math.PI) / 180;
  const a = chroma * Math.cos(hRad);
  const b = chroma * Math.sin(hRad);

  const l_ = lightness + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = lightness - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = lightness - 0.0894841775 * a - 1.291485548 * b;

  const lCubed = l_ * l_ * l_;
  const mCubed = m_ * m_ * m_;
  const sCubed = s_ * s_ * s_;

  const rLin = 4.0767416621 * lCubed - 3.3077115913 * mCubed + 0.2309699292 * sCubed;
  const gLin = -1.2684380046 * lCubed + 2.6097574011 * mCubed - 0.3413193965 * sCubed;
  const bLin = -0.0041960863 * lCubed - 0.7034186147 * mCubed + 1.707614701 * sCubed;

  return {
    r: Math.round(linearToSrgbChannel(rLin) * 255),
    g: Math.round(linearToSrgbChannel(gLin) * 255),
    b: Math.round(linearToSrgbChannel(bLin) * 255)
  };
}
