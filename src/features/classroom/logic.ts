export const MAX_STUDENTS = 80
export const MIN_GROUPS = 2
export const MAX_GROUPS = 12

export const TEAM_EMOJIS = ['🦊', '🐼', '🐯', '🐸', '🦄', '🐙', '🐝', '🐧', '🦁', '🐳', '🐨', '🦉']

/** Names pasted one per line or separated by commas, trimmed and de-duplicated */
export function parseNames(text: string) {
  const seen = new Set<string>()
  const names: string[] = []
  for (const raw of text.split(/[\n,;]+/)) {
    const name = raw.trim()
    const key = name.toLocaleLowerCase()
    if (!name || seen.has(key)) continue
    seen.add(key)
    names.push(name)
    if (names.length >= MAX_STUDENTS) break
  }
  return names
}

export function shuffle<T>(items: readonly T[], random = Math.random) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}

/** Random name among those not yet called, or null when everyone has had a turn */
export function pickName(
  names: readonly string[],
  called: readonly string[],
  random = Math.random,
) {
  const pool = names.filter((name) => !called.includes(name))
  if (!pool.length) return null
  return pool[Math.floor(random() * pool.length)]!
}

/** Deal shuffled names into `count` groups whose sizes differ by at most one */
export function splitGroups(names: readonly string[], count: number, random = Math.random) {
  const size = Math.max(1, Math.min(count, names.length))
  const groups: string[][] = Array.from({ length: size }, () => [])
  shuffle(names, random).forEach((name, index) => groups[index % size]!.push(name))
  return groups
}

/** "mm:ss" for a countdown in milliseconds */
export function formatClock(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
