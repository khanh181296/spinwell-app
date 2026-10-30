export const COLOR_TOKENS = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'muted',
  'muted-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'destructive',
  'destructive-foreground',
  'success',
  'warning',
  'border',
  'input',
  'ring',
  'overlay',
  'board',
  'chalk',
  'wood',
  'crayon-red',
  'crayon-blue',
  'crayon-yellow',
  'crayon-purple',
] as const

export type ColorToken = (typeof COLOR_TOKENS)[number]
export type ColorSchemeName = 'light' | 'dark'

/** RGB channels, mirrored as CSS variables in src/global.css */
export const palette: Record<ColorSchemeName, Record<ColorToken, string>> = {
  light: {
    background: '246 243 234',
    foreground: '34 44 40',
    card: '255 254 250',
    'card-foreground': '34 44 40',
    muted: '236 231 218',
    'muted-foreground': '108 112 104',
    primary: '44 92 76',
    'primary-foreground': '250 248 240',
    secondary: '222 236 226',
    'secondary-foreground': '30 72 58',
    destructive: '214 70 70',
    'destructive-foreground': '255 255 255',
    success: '60 160 90',
    warning: '236 160 40',
    border: '226 220 204',
    input: '210 202 184',
    ring: '44 92 76',
    overlay: '30 40 36',
    board: '38 70 58',
    chalk: '248 246 238',
    wood: '176 120 72',
    'crayon-red': '230 84 84',
    'crayon-blue': '70 140 220',
    'crayon-yellow': '245 196 60',
    'crayon-purple': '150 100 200',
  },
  dark: {
    background: '18 26 23',
    foreground: '236 236 228',
    card: '28 38 34',
    'card-foreground': '236 236 228',
    muted: '36 48 43',
    'muted-foreground': '160 170 162',
    primary: '120 200 160',
    'primary-foreground': '14 30 24',
    secondary: '30 60 50',
    'secondary-foreground': '200 236 220',
    destructive: '255 120 120',
    'destructive-foreground': '40 10 10',
    success: '120 210 140',
    warning: '250 190 80',
    border: '46 60 54',
    input: '58 74 66',
    ring: '120 200 160',
    overlay: '0 0 0',
    board: '24 50 42',
    chalk: '236 236 226',
    wood: '130 86 52',
    'crayon-red': '255 120 120',
    'crayon-blue': '110 170 240',
    'crayon-yellow': '250 210 90',
    'crayon-purple': '190 140 240',
  },
}

export function toRgb(channels: string, alpha = 1) {
  const [r, g, b] = channels.split(' ')
  return alpha === 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function getColors(scheme: ColorSchemeName) {
  return Object.fromEntries(
    COLOR_TOKENS.map((token) => [token, toRgb(palette[scheme][token])]),
  ) as Record<ColorToken, string>
}
