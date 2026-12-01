import { describe, expect, it } from 'vitest'
import { normalizeText } from './text'

describe('normalizeText', () => {
  it('removes Polish diacritics and lowercases', () => {
    expect(normalizeText('Zamość')).toBe('zamosc')
    expect(normalizeText('ŁĘCZNA')).toBe('leczna')
    expect(normalizeText('Kazimierz Dolny nad Wisłą')).toBe('kazimierz dolny nad wisla')
    expect(normalizeText('źdźbło żółć')).toBe('zdzblo zolc')
  })

  it('trims whitespace', () => {
    expect(normalizeText('  Chełm ')).toBe('chelm')
  })
})
