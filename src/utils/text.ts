const DIACRITICS = /[\u0300-\u036f]/g

export const normalize = (text: string) =>
  text.normalize('NFD').replace(DIACRITICS, '').replaceAll('œ', 'oe').toLowerCase().trim()

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')

export const slugify = (text: string) =>
  normalize(text)
    .replaceAll('+', '-plus')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
