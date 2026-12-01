/**
 * Normalises text for searching: lower case, no Polish diacritics, trimmed.
 * Thanks to this "zamosc" finds "Zamość" and "LODZ" finds "Łódź".
 */
export function normalizeText(input: string): string {
  return input.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '').trim()
}
