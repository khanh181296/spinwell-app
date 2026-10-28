export const MIN_OPTIONS = 2
export const MAX_OPTIONS = 12

export const SLICE_COLORS = [
  '#C9B6FF',
  '#FFD6A5',
  '#A8E6CF',
  '#FFB3C6',
  '#A0D8F1',
  '#FDFFB6',
  '#D7C5FF',
  '#FFCFB3',
  '#B9F3E4',
  '#FFC8DD',
  '#BDE0FE',
  '#FFF1A8',
]

/** Picks a slice index; `exclude` skips indexes already drawn (elimination mode) */
export function pickIndex(count: number, exclude: number[] = [], random = Math.random) {
  const pool = Array.from({ length: count }, (_, i) => i).filter((i) => !exclude.includes(i))
  if (!pool.length) return -1
  return pool[Math.floor(random() * pool.length)]!
}

/** Trims, drops blanks and caps the option list */
export function cleanOptions(options: string[]) {
  return options
    .map((option) => option.trim())
    .filter(Boolean)
    .slice(0, MAX_OPTIONS)
}
