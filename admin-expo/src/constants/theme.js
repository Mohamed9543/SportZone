// Palette Tailwind (v3) utilisée par l'Admin d'origine — mêmes valeurs hexadécimales.
export const C = {
  white: '#ffffff',
  black: '#000000',
  gray300: '#d1d5db',
  gray400: '#9ca3af',
  gray500: '#6b7280',
  gray600: '#4b5563',
  gray700: '#374151',
  gray800: '#1f2937',
  gray900: '#111827',
  gray950: '#030712',
  slate900: '#0f172a',
  red300: '#fca5a5',
  red400: '#f87171',
  red500: '#ef4444',
  red600: '#dc2626',
  orange300: '#fdba74',
  orange400: '#fb923c',
  orange500: '#f97316',
  yellow300: '#fde047',
  yellow400: '#facc15',
  yellow500: '#eab308',
  yellow600: '#ca8a04',
  green300: '#86efac',
  green400: '#4ade80',
  green500: '#22c55e',
  green600: '#16a34a',
  green700: '#15803d',
  emerald600: '#059669',
  cyan300: '#67e8f9',
  cyan500: '#06b6d4',
  cyan600: '#0891b2',
  blue300: '#93c5fd',
  blue400: '#60a5fa',
  blue500: '#3b82f6',
  blue600: '#2563eb',
  blue700: '#1d4ed8',
  purple300: '#d8b4fe',
  purple400: '#c084fc',
  purple500: '#a855f7',
  purple600: '#9333ea',
  purple700: '#7e22ce',
  pink500: '#ec4899',
  pink600: '#db2777',
  // Fonds
  adminBg: ['#0f0f1e', '#1a1a2e', '#16213e'],
  ordersBg: ['#111827', '#030712'], // from-gray-900 to-gray-950
  loginBg: ['#0f172a', '#111827', '#000000'], // from-slate-900 via-gray-900 to-black
  sidebarBg: ['#0f0f1e', '#16213e', '#1a1a2e'],
  purpleBlue: ['#9333ea', '#2563eb'], // from-purple-600 to-blue-600
  blueGradient: ['#2563eb', '#9333ea'], // from-blue-600 to-purple-600
};

// rgba(255,255,255,a) — équivalent de bg-white/N, border-white/N, text-white/N
export const W = (a) => `rgba(255,255,255,${a})`;
// Couleur Tailwind avec opacité : rgba(r,g,b,a)
export const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export const BREAKPOINT_SIDEBAR = 768; // sidebar fixe visible à partir de 768 px, menu tiroir en dessous
export const SIDEBAR_WIDTH = 288; // w-72
