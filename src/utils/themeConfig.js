// Unified theme palettes derived from each official Porsche paint finish.
// Keeps the studio canvas subtly tinted so the car always pops with crisp contrast
// while harmonizing accents, glows, calipers, and 3D lighting across the entire page.
export const PAINT_THEMES = {
  '#F2F4F5': {
    name: 'Carrera White',
    pageBg: '#FDFDFD',
    glow: 'rgba(112, 184, 45, 0.08)',
    accent: '#70B82D',
    accentText: '#5C9B22',
    accentSoft: 'rgba(112, 184, 45, 0.12)',
    accentFg: '#FFFFFF',
    sceneFog: '#FDFDFD',
    caliper: '#70B82D',
    usePackageAccent: true,
  },
  '#D5001C': {
    name: 'Guards Red',
    pageBg: '#FDF6F6',
    glow: 'rgba(213, 0, 28, 0.11)',
    accent: '#D5001C',
    accentText: '#C20019',
    accentSoft: 'rgba(213, 0, 28, 0.10)',
    accentFg: '#FFFFFF',
    sceneFog: '#FDF6F6',
    caliper: '#D5001C',
    usePackageAccent: false,
  },
  '#0055A5': {
    name: 'Shark Blue',
    pageBg: '#F3F8FD',
    glow: 'rgba(0, 85, 165, 0.12)',
    accent: '#0055A5',
    accentText: '#004A90',
    accentSoft: 'rgba(0, 85, 165, 0.10)',
    accentFg: '#FFFFFF',
    sceneFog: '#F3F8FD',
    caliper: '#0055A5',
    usePackageAccent: false,
  },
  '#FFCC00': {
    name: 'Racing Yellow',
    pageBg: '#FDFBF1',
    glow: 'rgba(234, 179, 8, 0.15)',
    accent: '#E0A800',
    accentText: '#9E6F00',
    accentSoft: 'rgba(234, 179, 8, 0.16)',
    accentFg: '#191919',
    sceneFog: '#FDFBF1',
    caliper: '#EAB308',
    usePackageAccent: false,
  },
  '#B2B7BB': {
    name: 'GT Silver',
    pageBg: '#F4F6F8',
    glow: 'rgba(100, 116, 139, 0.12)',
    accent: '#475569',
    accentText: '#334155',
    accentSoft: 'rgba(71, 85, 105, 0.11)',
    accentFg: '#FFFFFF',
    sceneFog: '#F4F6F8',
    caliper: '#D5001C',
    usePackageAccent: true,
  },
  '#00853D': {
    name: 'Python Green',
    pageBg: '#F2FAF5',
    glow: 'rgba(0, 133, 61, 0.12)',
    accent: '#00853D',
    accentText: '#006E32',
    accentSoft: 'rgba(0, 133, 61, 0.10)',
    accentFg: '#FFFFFF',
    sceneFog: '#F2FAF5',
    caliper: '#00853D',
    usePackageAccent: false,
  },
  '#1C1E20': {
    name: 'Satin Black',
    pageBg: '#ECEEF1',
    glow: 'rgba(28, 30, 32, 0.14)',
    accent: '#1C1E20',
    accentText: '#191919',
    accentSoft: 'rgba(28, 30, 32, 0.12)',
    accentFg: '#FFFFFF',
    sceneFog: '#ECEEF1',
    caliper: '#D5001C',
    usePackageAccent: false,
  },
};

export function getResolvedTheme(activeColor, activeTheme) {
  const key = Object.keys(PAINT_THEMES).find(
    (k) => k.toLowerCase() === (activeColor || '').toLowerCase()
  );
  const base = PAINT_THEMES[key] || PAINT_THEMES['#F2F4F5'];
  const pkgHex = activeTheme === 'green' ? '#70B82D' : '#D5001C';
  const pkgText = activeTheme === 'green' ? '#589620' : '#C20019';
  const pkgSoft = activeTheme === 'green' ? 'rgba(112, 184, 45, 0.12)' : 'rgba(213, 0, 28, 0.10)';
  const pkgGlow = activeTheme === 'green' ? 'rgba(112, 184, 45, 0.09)' : 'rgba(213, 0, 28, 0.09)';

  if (base.usePackageAccent) {
    return {
      ...base,
      accent: pkgHex,
      accentText: pkgText,
      accentSoft: pkgSoft,
      accentFg: '#FFFFFF',
      caliper: pkgHex,
      glow: pkgGlow,
    };
  }

  return base;
}
