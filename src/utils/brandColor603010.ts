/**
 * Brand Identity 60-30-10 Color Engine
 * - 60% Cor Principal (Dominante / Fundo / Respiro visual)
 * - 30% Cor Secundária (Superfícies / Cards / Navegação / Estrutura)
 * - 10% Cor de Impacto (Acento / CTAs / Foco / Energia)
 */

export type Brand603010Mood = 'dark_pro' | 'editorial_deep' | 'graphite_clean';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return [0, 0, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const [r255, g255, b255] = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToHex603010(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const lNorm = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lNorm - c / 2;
  let r = 0,
    g = 0,
    b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

/**
 * Generates a cohesive 60-30-10 multimark palette starting from any 10% Impact color.
 */
export function generate603010FromImpact(
  impactHex: string,
  mood: Brand603010Mood = 'dark_pro'
): { backgroundColor: string; surfaceColor: string; accentColor: string } {
  const { h, s } = hexToHsl(impactHex);
  const accentColor = impactHex.toUpperCase();

  if (mood === 'editorial_deep') {
    // Rich branded undertone on 60% base and 30% elevated surface
    return {
      backgroundColor: hslToHex603010(h, Math.min(34, Math.max(14, s * 0.35)), 5),
      surfaceColor: hslToHex603010(h, Math.min(30, Math.max(14, s * 0.32)), 11),
      accentColor,
    };
  }

  if (mood === 'graphite_clean') {
    // Ultra-clean neutral titanium 60% / 30% so 10% impact pops with zero visual noise
    return {
      backgroundColor: '#09090B',
      surfaceColor: '#141418',
      accentColor,
    };
  }

  // 'dark_pro' — subtle athletic undertone (5% tint in 60%, 10% elevation in 30%)
  return {
    backgroundColor: hslToHex603010(h, Math.min(20, Math.max(6, s * 0.2)), 3),
    surfaceColor: hslToHex603010(h, Math.min(22, Math.max(8, s * 0.22)), 8),
    accentColor,
  };
}

export function evaluate603010Contrast(bg60: string, surface30: string, accent10: string): {
  impactRatio: number;
  grade: 'AAA' | 'AA' | 'Ajustar';
  surfaceSeparation: number;
} {
  const impactRatio = getContrastRatio(bg60, accent10);
  const surfaceSeparation = getContrastRatio(bg60, surface30);
  const grade: 'AAA' | 'AA' | 'Ajustar' =
    impactRatio >= 7 ? 'AAA' : impactRatio >= 4.5 ? 'AA' : 'Ajustar';
  return { impactRatio, grade, surfaceSeparation };
}
