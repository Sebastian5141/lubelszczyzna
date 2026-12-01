import { describe, expect, it } from 'vitest'
import { sizedThumb, thumbSrcSet } from './photos'

const url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Zamosc.jpg/960px-Zamosc.jpg'

describe('photo helpers', () => {
  it('switches the thumbnail width', () => {
    expect(sizedThumb(url, 330)).toBe(
      'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Zamosc.jpg/330px-Zamosc.jpg',
    )
  })

  it('builds a srcset and leaves originals untouched', () => {
    expect(thumbSrcSet(url, 500)).toBe(`${sizedThumb(url, 330)} 330w, ${sizedThumb(url, 500)} 500w`)
    const original = 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Small.jpg'
    expect(sizedThumb(original, 330)).toBe(original)
    expect(thumbSrcSet(original)).toBeUndefined()
  })
})

describe('tracking parameters', () => {
  it('are removed from thumbnail URLs', () => {
    expect(sizedThumb(`${url}?utm_source=commons.wikimedia.org`, 500)).toBe(
      'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Zamosc.jpg/500px-Zamosc.jpg',
    )
  })
})
