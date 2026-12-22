import type { CSSProperties } from 'react';
import type { Center } from '../context/HnodosContext';

export interface CenterColorToken {
  main: string;
  soft: string;
  ink: string;
  border: string;
  onMain: string;
  city: string;
}

export const OFFICIAL_CENTER_COLORS: Record<Center, string> = {
  Agrotech: '#42B066',
  Logística: '#00AADD',
  Videojuegos: '#F2C035',
  Movilidad: '#B557B5',
};

const OFFICIAL_PRESETS: Record<string, { soft: string; ink: string; border: string; onMain: string }> = {
  '#42B066': { soft: '#EAF7EE', ink: '#1F6E3A', border: '#A7DDB8', onMain: '#FFFFFF' },
  '#00AADD': { soft: '#E6F6FC', ink: '#006B8F', border: '#99DDF2', onMain: '#FFFFFF' },
  '#F2C035': { soft: '#FEF8E6', ink: '#8A6400', border: '#F6DF99', onMain: '#1C1C1C' },
  '#B557B5': { soft: '#F8EBF8', ink: '#7A2E7A', border: '#DEB3DE', onMain: '#FFFFFF' },
};

function normalizeHex(hex: string): string {
  const clean = hex.trim().toUpperCase();
  return /^#[0-9A-F]{6}$/.test(clean) ? clean : '#42B066';
}

function hexToRgb(hex: string): [number, number, number] {
  const h = normalizeHex(hex).slice(1);
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number): string {
  const cl = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${cl(r)}${cl(g)}${cl(b)}`.toUpperCase();
}

function mixWithWhite(hex: string, whiteRatio: number): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r + (255 - r) * whiteRatio, g + (255 - g) * whiteRatio, b + (255 - b) * whiteRatio);
}

function darken(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * factor, g * factor, b * factor);
}

function isLight(hex: string): boolean {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) > 175;
}

export function buildCenterToken(hex: string, city: string): CenterColorToken {
  const main = normalizeHex(hex);
  const preset = OFFICIAL_PRESETS[main];
  if (preset) {
    return { main, ...preset, city };
  }
  return {
    main,
    soft: mixWithWhite(main, 0.88),
    ink: darken(main, 0.58),
    border: mixWithWhite(main, 0.55),
    onMain: isLight(main) ? '#1C1C1C' : '#FFFFFF',
    city,
  };
}

/**
 * Paleta oficial del Manual de Identidad de Misión Andalucía
 * (actualizable en vivo desde el panel de Configuración).
 */
export const CENTER_PALETTE: Record<Center, CenterColorToken> = {
  Agrotech: buildCenterToken(OFFICIAL_CENTER_COLORS.Agrotech, 'El Ejido · Almería'),
  Logística: buildCenterToken(OFFICIAL_CENTER_COLORS.Logística, 'Algeciras · Cádiz'),
  Videojuegos: buildCenterToken(OFFICIAL_CENTER_COLORS.Videojuegos, 'Jaén Capital'),
  Movilidad: buildCenterToken(OFFICIAL_CENTER_COLORS.Movilidad, 'Alhaurín · Málaga'),
};

export let MISION_STRIPE =
  'linear-gradient(90deg, #42B066 0 25%, #00AADD 25% 50%, #F2C035 50% 75%, #B557B5 75% 100%)';

export function syncCenterColors(configs: Record<Center, { city: string; color: string }>): void {
  const order: Center[] = ['Agrotech', 'Logística', 'Videojuegos', 'Movilidad'];
  for (const c of order) {
    CENTER_PALETTE[c] = buildCenterToken(configs[c].color, configs[c].city);
  }
  MISION_STRIPE = `linear-gradient(90deg, ${CENTER_PALETTE.Agrotech.main} 0 25%, ${CENTER_PALETTE.Logística.main} 25% 50%, ${CENTER_PALETTE.Videojuegos.main} 50% 75%, ${CENTER_PALETTE.Movilidad.main} 75% 100%)`;

  if (typeof document !== 'undefined') {
    const root = document.documentElement.style;
    root.setProperty('--agro', CENTER_PALETTE.Agrotech.main);
    root.setProperty('--agro-soft', CENTER_PALETTE.Agrotech.soft);
    root.setProperty('--logistica', CENTER_PALETTE.Logística.main);
    root.setProperty('--logistica-soft', CENTER_PALETTE.Logística.soft);
    root.setProperty('--gaming', CENTER_PALETTE.Videojuegos.main);
    root.setProperty('--gaming-soft', CENTER_PALETTE.Videojuegos.soft);
    root.setProperty('--movilidad', CENTER_PALETTE.Movilidad.main);
    root.setProperty('--movilidad-soft', CENTER_PALETTE.Movilidad.soft);
  }
}

export function centerPillStyle(center: Center): CSSProperties {
  const c = CENTER_PALETTE[center];
  return {
    background: c.soft,
    color: c.ink,
    border: `1px solid ${c.border}`,
  };
}

export function centerDotStyle(center: Center, size = 8): CSSProperties {
  return {
    width: size,
    height: size,
    borderRadius: 999,
    background: CENTER_PALETTE[center].main,
    display: 'inline-block',
    flexShrink: 0,
  };
}
