import { describe, expect, it } from 'vitest'
import { formatDuration, formatSets, parseDecimal, parseInteger } from './format'

describe('formatSets', () => {
  it('groups weighted sets by load', () => {
    const sets = [
      { weightKg: 40, reps: 12 },
      { weightKg: 40, reps: 11 },
      { weightKg: 42.5, reps: 8 },
    ]
    expect(formatSets('weighted', sets, 'en')).toBe('40 kg × 12 · 11, 42.5 kg × 8')
    expect(formatSets('weighted', sets, 'pt-BR')).toBe('40 kg × 12 · 11, 42,5 kg × 8')
  })

  it('formats bodyweight and timed sets', () => {
    expect(formatSets('bodyweight', [{ reps: 10 }, { reps: 9 }], 'en')).toBe('10 · 9')
    expect(formatSets('timed', [{ durationSec: 30 }, { durationSec: 25 }], 'en')).toBe('30 · 25 s')
    expect(formatSets('timed', [], 'en')).toBe('')
  })
})

describe('parseDecimal', () => {
  it.each([
    ['42.5', 42.5],
    ['42,5', 42.5],
    [' 10 ', 10],
    ['0', 0],
    ['', undefined],
    ['abc', undefined],
    ['-5', undefined],
  ])('parses %j', (input, expected) => {
    expect(parseDecimal(input)).toBe(expected)
  })

  it('rounds integers', () => {
    expect(parseInteger('11,6')).toBe(12)
  })
})

describe('formatDuration', () => {
  it.each([
    [0, '0:00'],
    [65_000, '1:05'],
    [3_725_000, '1:02:05'],
    [-10, '0:00'],
  ])('formats %d ms', (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected)
  })
})
