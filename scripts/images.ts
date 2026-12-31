import type { RawBroadcast } from '../src/services/feedFormat.ts'
import type { ProgramCategory } from '../src/types/tv.ts'
import { slug } from './text.ts'

const QUALITY: [RegExp, number][] = [
  [/programme-tv\.net|programme\.tv|oqee\.net|telerama\.fr|rts\.ch/, 5],
  [/canalplus\.pro|media-press\.cloud|sudinfo\.be/, 4],
  [/voomotion\.be|tv\.sfr\.net/, 3],
  [/\/\/tv\.cdnartwhere\.eu|france\.tv|kaltura\.com/, 2],
]

const REUSABLE: ReadonlySet<ProgramCategory> = new Set(['film', 'serie', 'divertissement', 'documentaire', 'jeunesse'])
const GOOD_ENOUGH = 4
const WORTH_REUSING = 3

interface Candidate {
  image: string
  quality: number
  year: number | undefined
  count: number
}

const qualityOf = (image: string | undefined) => (image ? (QUALITY.find(([pattern]) => pattern.test(image))?.[1] ?? 1) : 0)

const keyOf = ({ title, category }: RawBroadcast) => `${category}/${slug(title)}`

const isSameWork = (broadcast: RawBroadcast, candidate: Candidate) => {
  if (broadcast.category !== 'film' || !broadcast.year) return true
  return candidate.year !== undefined && Math.abs(candidate.year - broadcast.year) <= 1
}

export const improveImages = (broadcasts: RawBroadcast[]) => {
  const library = new Map<string, Map<string, Candidate>>()
  for (const broadcast of broadcasts) {
    const quality = qualityOf(broadcast.image)
    if (!broadcast.image || quality < WORTH_REUSING || !REUSABLE.has(broadcast.category)) continue
    const key = keyOf(broadcast)
    const images = library.get(key) ?? new Map<string, Candidate>()
    library.set(key, images)
    const known = images.get(broadcast.image)
    if (known) known.count += 1
    else images.set(broadcast.image, { image: broadcast.image, quality, year: broadcast.year, count: 1 })
  }

  let improved = 0
  for (const broadcast of broadcasts) {
    const current = qualityOf(broadcast.image)
    if (current >= GOOD_ENOUGH || broadcast.rating === '-18') continue
    const [best] = [...(library.get(keyOf(broadcast))?.values() ?? [])]
      .filter((candidate) => candidate.quality > current && isSameWork(broadcast, candidate))
      .sort((a, b) => b.quality - a.quality || b.count - a.count)
    if (!best) continue
    broadcast.image = best.image
    improved += 1
  }
  return improved
}
