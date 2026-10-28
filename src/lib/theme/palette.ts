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
] as const

export type ColorToken = (typeof COLOR_TOKENS)[number]
export type ColorSchemeName = 'light' | 'dark'

/** RGB channels, mirrored as CSS variables in src/global.css */
export const palette: Record<ColorSchemeName, Record<ColorToken, string>> = {
  light: {
    background: '245 243 252',
    foreground: '33 24 57',
    card: '255 255 255',
    'card-foreground': '33 24 57',
    muted: '233 227 247',
    'muted-foreground': '103 92 132',
    primary: '155 123 240',
    'primary-foreground': '255 255 255',
    secondary: '225 216 248',
    'secondary-foreground': '57 34 119',
    destructive: '226 72 72',
    'destructive-foreground': '255 255 255',
    success: '48 168 112',
    warning: '236 156 40',
    border: '221 214 240',
    input: '207 198 231',
    ring: '155 123 240',
    overlay: '33 24 57',
  },
  dark: {
    background: '19 15 31',
    foreground: '240 237 247',
    card: '31 25 46',
    'card-foreground': '240 237 247',
    muted: '41 34 57',
    'muted-foreground': '172 163 194',
    primary: '170 143 242',
    'primary-foreground': '22 12 49',
    secondary: '48 39 73',
    'secondary-foreground': '208 194 244',
    destructive: '255 110 110',
    'destructive-foreground': '45 10 10',
    success: '88 204 146',
    warning: '250 186 80',
    border: '51 44 68',
    input: '63 55 83',
    ring: '170 143 242',
    overlay: '0 0 0',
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
