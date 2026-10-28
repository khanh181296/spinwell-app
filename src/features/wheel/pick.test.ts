import { cleanOptions, MAX_OPTIONS, pickIndex } from './pick'

describe('pickIndex', () => {
  it('maps the random value onto the slices', () => {
    expect(pickIndex(4, [], () => 0)).toBe(0)
    expect(pickIndex(4, [], () => 0.99)).toBe(3)
  })

  it('skips excluded slices', () => {
    expect(pickIndex(3, [0, 1], () => 0)).toBe(2)
  })

  it('returns -1 when everything was drawn', () => {
    expect(pickIndex(2, [0, 1])).toBe(-1)
  })
})

describe('cleanOptions', () => {
  it('trims, removes blanks and caps the list', () => {
    expect(cleanOptions([' a ', '', '  ', 'b'])).toEqual(['a', 'b'])
    expect(cleanOptions(Array.from({ length: 20 }, (_, i) => `${i}`))).toHaveLength(MAX_OPTIONS)
  })
})
