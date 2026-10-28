import { formatClock, MAX_STUDENTS, parseNames, pickName, shuffle, splitGroups } from './logic'

const sequence = (...values: number[]) => {
  let index = 0
  return () => values[index++ % values.length]!
}

describe('parseNames', () => {
  it('splits lines and commas, trims and drops blanks and duplicates', () => {
    expect(parseNames(' An \nBình, an\n\nChi; Dũng ')).toEqual(['An', 'Bình', 'Chi', 'Dũng'])
  })

  it('caps the class size', () => {
    const text = Array.from({ length: MAX_STUDENTS + 5 }, (_, i) => `S${i}`).join('\n')
    expect(parseNames(text)).toHaveLength(MAX_STUDENTS)
  })
})

describe('pickName', () => {
  it('skips names already called', () => {
    expect(pickName(['An', 'Bình', 'Chi'], ['An'], () => 0)).toBe('Bình')
  })

  it('returns null when everyone was called', () => {
    expect(pickName(['An'], ['An'])).toBeNull()
  })
})

describe('splitGroups', () => {
  it('keeps every name and balances group sizes', () => {
    const names = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
    const groups = splitGroups(names, 3, sequence(0.3, 0.7, 0.1))
    expect(groups.map((group) => group.length)).toEqual([3, 2, 2])
    expect(groups.flat().sort()).toEqual(names)
  })

  it('never makes more groups than people', () => {
    expect(splitGroups(['A', 'B'], 5)).toHaveLength(2)
  })
})

describe('shuffle', () => {
  it('does not mutate the input', () => {
    const input = [1, 2, 3]
    shuffle(input, () => 0)
    expect(input).toEqual([1, 2, 3])
  })
})

describe('formatClock', () => {
  it('rounds up to whole seconds', () => {
    expect(formatClock(61_001)).toBe('01:02')
    expect(formatClock(0)).toBe('00:00')
    expect(formatClock(-5)).toBe('00:00')
  })
})
