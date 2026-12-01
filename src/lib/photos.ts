/**
 * Wikimedia serves thumbnails only in standard widths. The stored URL is the 960 px version;
 * these helpers derive the other sizes from it. Tracking parameters (utm_…) are removed so the
 * URL matches the one preloaded by index.html exactly.
 */
export const THUMB_WIDTHS = [330, 500, 960] as const

function clean(url: string): string {
  return url.split('?')[0] ?? url
}

export function sizedThumb(url: string, width: number): string {
  const base = clean(url)
  return /\/\d+px-/.test(base) ? base.replace(/\/\d+px-/, `/${width}px-`) : base
}

export function thumbSrcSet(url: string, maxWidth = 960): string | undefined {
  if (!/\/\d+px-/.test(url)) return undefined
  return THUMB_WIDTHS.filter((w) => w <= maxWidth)
    .map((w) => `${sizedThumb(url, w)} ${w}w`)
    .join(', ')
}
