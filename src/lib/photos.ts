/**
 * Wikimedia serves thumbnails only in standard widths. The stored URL is the 960 px version;
 * these helpers derive the other sizes from it.
 */
export const THUMB_WIDTHS = [330, 500, 960] as const

export function sizedThumb(url: string, width: number): string {
  return /\/\d+px-/.test(url) ? url.replace(/\/\d+px-/, `/${width}px-`) : url
}

export function thumbSrcSet(url: string, maxWidth = 960): string | undefined {
  if (!/\/\d+px-/.test(url)) return undefined
  return THUMB_WIDTHS.filter((w) => w <= maxWidth)
    .map((w) => `${sizedThumb(url, w)} ${w}w`)
    .join(', ')
}
