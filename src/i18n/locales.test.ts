import { describe, expect, it } from 'vitest'
import { EXERCISE_IDS, EXERCISES } from '@/data/exercises'
import { PROGRAMS } from '@/data/programs'
import en from './locales/en.json'
import ptBR from './locales/pt-BR.json'

type Tree = { [key: string]: string | Tree }

const LOCALES: Record<string, Tree> = { en, 'pt-BR': ptBR }

function flatten(tree: Tree, prefix = ''): Map<string, string> {
  const result = new Map<string, string>()
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'string') result.set(path, value)
    else for (const [k, v] of flatten(value, path)) result.set(k, v)
  }
  return result
}

function placeholders(text: string): string[] {
  return [...text.matchAll(/{{\s*(\w+)\s*}}/g)].map((match) => match[1] ?? '').sort()
}

const reference = flatten(en)

describe.each(Object.entries(LOCALES))('locale %s', (_, tree) => {
  const flat = flatten(tree)

  it('has exactly the same keys as English', () => {
    expect([...flat.keys()].sort()).toEqual([...reference.keys()].sort())
  })

  it('has no empty strings', () => {
    for (const [key, value] of flat) expect(value.trim(), key).not.toBe('')
  })

  it('uses the same {{placeholders}} as English', () => {
    for (const [key, value] of flat) {
      expect(placeholders(value), key).toEqual(placeholders(reference.get(key) ?? ''))
    }
  })

  it('names every exercise, muscle and equipment', () => {
    for (const id of EXERCISE_IDS) {
      expect(flat.has(`exercises.${id}.name`), id).toBe(true)
      expect(flat.has(`exercises.${id}.cues`), id).toBe(true)
      expect(flat.has(`equipment.${EXERCISES[id].equipment}`)).toBe(true)
      for (const muscle of EXERCISES[id].muscles) expect(flat.has(`muscles.${muscle}`), muscle).toBe(true)
    }
  })

  it('names every program and workout', () => {
    for (const program of PROGRAMS) {
      const base = `programs.${program.id}`
      for (const field of ['name', 'description', 'warmup']) {
        expect(flat.has(`${base}.${field}`), `${base}.${field}`).toBe(true)
      }
      for (const workout of program.workouts) {
        expect(flat.has(`${base}.workouts.${workout.id}.name`)).toBe(true)
        expect(flat.has(`${base}.workouts.${workout.id}.focus`)).toBe(true)
      }
    }
  })
})
