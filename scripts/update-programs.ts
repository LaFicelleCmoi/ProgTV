import { createWriteStream } from 'node:fs'
import { cp, mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import type { ReadableStream } from 'node:stream/web'
import type { Manifest, ListingEntry, RawBroadcast } from '../src/services/feedFormat.ts'
import type { Channel, ChannelOffer, ChannelTheme, ProgramCategory } from '../src/types/tv.ts'
import { categoryOf, genreOf, isAdult, isEmpty, themeFrom } from './classify.ts'
import { improveImages } from './images.ts'
import { plain, slug } from './text.ts'
import { readXmltv, type XmlProgramme } from './xmltv.ts'

const FEED_URL = 'https://xmltvfr.fr/xmltv/xmltv_fr.xml.gz'
const OUTPUT = join(import.meta.dirname, '../public/programmes')
const STALE_AFTER = 12 * 3_600_000
const MINUTE = 60_000
const MAX_CAST = 6
const MAX_LISTED = 4

type Reference = Omit<Channel, 'color' | 'group'> & { color?: string }

const COLORS: Record<ChannelTheme, string> = {
  generaliste: '#8FA6FF',
  divertissement: '#FF9A76',
  series: '#9D8CFF',
  cinema: '#F2B95E',
  sport: '#6FD67F',
  musique: '#FF84B7',
  documentaire: '#5CC8C0',
  info: '#7DB5FF',
  jeunesse: '#FFCF5A',
  culture: '#D3A4FF',
  'jeune-adulte': '#FF7F7F',
  local: '#9FC3D9',
  outremer: '#5FD6C6',
}

const ALIASES: Record<string, string> = {
  'LEquipe21.fr': 'l-equipe',
  'LaChaineParlementaire.fr': 'lcp-public-senat',
  'Histoire.fr': 'histoire-tv',
  'CanalPlusCinema.fr': 'canal-plus-cinema-s',
  'ScienceEtVieTV.fr': 'science-vie-tv',
  'PLANETEJustice.fr': 'planete-plus-crime',
  'viaMaTele.fr': 'matele',
  'France3CorseViaStella.fr': 'via-stella',
  'ViaGrandParis.fr': 'le-figaro-tv',
  'Melody.fr': 'melody',
  'NovelasTV.fr': 'novelas-tv',
  'DiscoveryInvestigation.fr': 'id',
  'TeleTOONplus1.fr': 'teletoon-plus1',
  'OLTV.fr': 'ol-play',
  'StingrayClassica.fr': 'stingray-classica',
  'StingrayFestival.fr': 'stingray-festival-4k',
  'RMCSport2.fr': 'rmc-sport-2',
  'TraceUrban.fr': 'trace-urban-trace-hip-hop',
  'Toonami.fr': 'warner-tv-next-adult-swim',
  'ATVMartinique.fr': 'viaatv',
  'TV5MondeFBS.fr': 'tv5-monde',
  'TV5Monde.fr': 'tv5-monde',
  '13eRue.fr': '13e-rue',
  'ChasseEtPeche.fr': 'chasse-peche',
  'MaisonEtTravaux.fr': 'maison-travaux-tv',
  'MezzoLive.fr': 'mezzo-live',
  'DiscoveryScience.fr': 'tlc',
}

const NAMES: Record<string, string> = {
  tv7bordeaux: 'TV7',
  tvrennes35: 'TVR',
  canalplusseries: 'Canal+ Séries',
  rtltvi: 'RTL TVI',
  carac1hd: 'Carac 1',
  dazn1: 'DAZN 1',
  rmcsport4: 'RMC Sport Live 4',
  rmcsportlive3: 'RMC Sport Live 3',
  disneychannelplus1: 'Disney Channel +1',
  canalplusligue1ubereats: 'Canal+ Ligue 1',
  natgeowild: 'Nat Geo Wild',
  tvsudnimes: 'TV Sud Nîmes',
  tvrenneslocale: 'TVR',
}

const ADULT_CHANNELS = /brazzers|dorcel|pink ?tv|playboy|man-?x|xxl|private|hustler|penthouse|vixen|redlight/i

const compact = (text: string) => plain(text).replaceAll('+', 'plus').replace(/[^a-z0-9]/g, '')

const parisDay = new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' })
const dayOf = (time: number) => parisDay.format(time - 6 * 60 * MINUTE)

const isFresh = async () => {
  try {
    return Date.now() - (await stat(join(OUTPUT, 'index.json'))).mtimeMs < STALE_AFTER
  } catch {
    return false
  }
}

const download = async (target: string) => {
  const response = await fetch(FEED_URL, { signal: AbortSignal.timeout(120_000) })
  if (!response.ok || !response.body) throw new Error(`Flux indisponible (${response.status})`)
  await pipeline(Readable.fromWeb(response.body as ReadableStream), createWriteStream(target))
}

const tidyName = (name: string, id: string) => {
  const base = name === id || /^[A-Za-z0-9]+\.\w{2}$/.test(name) ? id.replace(/\.\w+$/, '').replace(/([a-z])([A-Z])/g, '$1 $2') : name.replace(/:$/, '')
  return base === base.toUpperCase() && base.length > 5
    ? base.toLowerCase().replace(/(^|[\s'-])\p{L}/gu, (letter) => letter.toUpperCase()).replace(/\bTv\b/g, 'TV')
    : base
}

const regionOffer = (id: string, name: string): ChannelOffer | null => {
  if (/\.(be|ch|ca|ne|af)$/.test(id)) return 'etranger'
  if (/^France3\w/.test(id)) return 'local'
  if (/guadeloupe|guyane|martinique|reunion|mayotte|caledonie|polynesie|wallis|miquelon|zouk/.test(plain(`${id} ${name}`))) return 'outremer'
  if (/limoges|montblanc|angers|lyon|weo|mosaik|maurienne|maritima|natv|iltv|canal21|partage|provence|grandparis|alsace/i.test(id)) return 'local'
  return null
}

const safeImage = (url: string) => {
  if (!url || /nealis\.fr|imgur|Logo|linternaute|logopeu/i.test(url)) return undefined
  return url.replace(/^http:/, 'https:')
}

const toRating = (rating: string) => {
  const age = rating.match(/^-?(10|12|16|18)$/)?.[1]
  if (age) return `-${age}`
  return /tout public|^-0$/i.test(rating) ? 'Tous publics' : undefined
}

const toBroadcast = (item: XmlProgramme): RawBroadcast => {
  const minutes = (item.stop - item.start) / MINUTE
  const category = categoryOf({ categories: item.categories, hasEpisode: Boolean(item.episode || item.subtitle), minutes })
  const rating = toRating(item.rating)
  const people = category === 'film' || category === 'serie' ? item.actors : [...item.hosts, ...item.actors]
  return {
    start: item.start / MINUTE,
    end: item.stop / MINUTE,
    title: item.title,
    category,
    genre: genreOf(item.categories, category),
    description: item.description || undefined,
    subtitle: item.subtitle && item.subtitle !== item.title ? item.subtitle : undefined,
    episode: item.episode || undefined,
    image: rating === '-18' ? undefined : safeImage(item.image),
    year: Number(item.year) || undefined,
    rating,
    director: item.directors.slice(0, 2).join(', ') || undefined,
    cast: people.length > 0 ? [...new Set(people)].slice(0, MAX_CAST) : undefined,
  }
}

const withoutOverlaps = (broadcasts: RawBroadcast[]) => {
  const sorted = broadcasts.toSorted((a, b) => a.start - b.start || b.end - a.end)
  return sorted.flatMap((broadcast, index) => {
    const next = sorted[index + 1]
    const end = next ? Math.min(broadcast.end, next.start) : broadcast.end
    return end > broadcast.start ? [{ ...broadcast, end }] : []
  })
}

const groupOf = ({ offer, theme }: Pick<Channel, 'offer' | 'theme'>) => (offer === 'thematique' ? theme : offer)

const main = async () => {
  if (process.argv.includes('--if-stale') && (await isFresh())) return

  const references = JSON.parse(await readFile(join(import.meta.dirname, 'channels.json'), 'utf8')) as Reference[]
  const referenceById = new Map(references.map((channel) => [channel.id, channel]))
  const referenceByName = new Map(references.map((channel) => [compact(channel.name), channel]))
  const workspace = await mkdtemp(join(tmpdir(), 'tvora-'))

  try {
    const archive = join(workspace, 'feed.xml.gz')
    await download(archive)

    const names = new Map<string, string>()
    const schedule = new Map<string, RawBroadcast[]>()
    await readXmltv(
      archive,
      ({ id, name }) => names.set(id, name),
      (item) => {
        if (!item.title || !(item.stop > item.start) || isEmpty(item.title, item.categories) || isAdult(item.categories)) return
        const list = schedule.get(item.channel)
        if (list) list.push(toBroadcast(item))
        else schedule.set(item.channel, [toBroadcast(item)])
      },
    )

    const improved = improveImages([...schedule.values()].flat())

    const channels: Channel[] = []
    const broadcastsOf = new Map<string, RawBroadcast[]>()
    const unmatched: string[] = []

    for (const [feedId, feedName] of names) {
      const broadcasts = withoutOverlaps(schedule.get(feedId) ?? [])
      if (broadcasts.length === 0 || ADULT_CHANNELS.test(`${feedId} ${feedName}`)) continue
      const tidied = tidyName(feedName, feedId)
      const name = NAMES[compact(tidied)] ?? tidied
      const reference = referenceById.get(ALIASES[feedId] ?? '') ?? referenceByName.get(compact(name))
      const id = reference?.id ?? slug(name)
      if (broadcastsOf.has(id)) continue
      const counts = new Map<ProgramCategory, number>()
      for (const { category } of broadcasts) counts.set(category, (counts.get(category) ?? 0) + 1)
      const offer = reference?.offer ?? regionOffer(feedId, feedName) ?? 'thematique'
      const theme = reference?.theme ?? (offer === 'local' ? 'local' : offer === 'outremer' ? 'outremer' : themeFrom(counts))
      if (!reference) unmatched.push(name)
      channels.push({ ...(reference ?? { id, name }), offer, theme, group: groupOf({ offer, theme }), color: reference?.color ?? COLORS[theme] })
      broadcastsOf.set(id, broadcasts)
    }

    const silent = references.filter(({ id }) => !broadcastsOf.has(id))
    for (const reference of silent) channels.push({ ...reference, group: groupOf(reference), color: reference.color ?? COLORS[reference.theme], isSilent: true })

    const offers: ChannelOffer[] = ['tnt', 'thematique', 'local', 'outremer', 'etranger']
    const collator = new Intl.Collator('fr', { numeric: true })
    channels.sort(
      (a, b) =>
        offers.indexOf(a.offer) - offers.indexOf(b.offer) ||
        Number(a.isSilent ?? false) - Number(b.isSilent ?? false) ||
        (a.offer === 'tnt' ? (a.number ?? 0) - (b.number ?? 0) : 0) ||
        Number(b.name.startsWith('Canal+')) - Number(a.name.startsWith('Canal+')) ||
        collator.compare(a.name, b.name),
    )

    const generatedAt = Date.now() / MINUTE
    const chunks = new Map<string, Record<string, RawBroadcast[]>>()
    const listing = new Map<string, ListingEntry>()
    const days = new Set<string>()
    channels.forEach((channel, position) => {
      for (const broadcast of broadcastsOf.get(channel.id) ?? []) {
        const spans = new Set([dayOf(broadcast.start * MINUTE), dayOf(broadcast.end * MINUTE - 1)])
        for (const day of spans) {
          days.add(day)
          const key = `${day}/${channel.group}`
          const chunk = chunks.get(key) ?? {}
          chunks.set(key, chunk)
          ;(chunk[channel.id] ??= []).push(broadcast)
        }
        if (broadcast.end <= generatedAt) continue
        const programId = slug(broadcast.title)
        const entry = listing.get(programId) ?? [broadcast.title, broadcast.category, broadcast.genre, []]
        listing.set(programId, entry)
        const airings = entry[3]
        const isRecent = airings.some(([known, start]) => known === position && broadcast.start - start < 24 * 60)
        if (!isRecent && airings.length < MAX_LISTED) airings.push([position, broadcast.start])
      }
    })

    const today = dayOf(Date.now())
    const orderedDays = [...days].sort().filter((day) => day >= dayOf(Date.now() - 24 * 60 * MINUTE))
    if (!chunks.has(`${today}/tnt`)) throw new Error("Le flux ne contient pas la journée d'aujourd'hui")

    const staging = join(workspace, 'programmes')
    await Promise.all(orderedDays.map((day) => mkdir(join(staging, day), { recursive: true })))
    const manifest: Manifest = {
      generatedAt: Date.now(),
      source: 'XML TV Fr',
      days: orderedDays,
      groupsByDay: Object.fromEntries(
        orderedDays.map((day) => [day, [...chunks.keys()].filter((key) => key.startsWith(day)).map((key) => key.slice(day.length + 1))]),
      ),
      channels,
    }
    await Promise.all([
      writeFile(join(staging, 'index.json'), JSON.stringify(manifest)),
      writeFile(join(staging, 'titres.json'), JSON.stringify([...listing.values()])),
      ...[...chunks].filter(([key]) => orderedDays.includes(key.slice(0, 10))).map(([key, chunk]) => writeFile(join(staging, `${key}.json`), JSON.stringify(chunk))),
    ])

    await cp(staging, OUTPUT, { recursive: true, force: true })
    const outdated = (await readdir(OUTPUT, { withFileTypes: true })).filter((entry) => entry.isDirectory() && !orderedDays.includes(entry.name))
    await Promise.all(outdated.map(({ name }) => rm(join(OUTPUT, name), { recursive: true })))

    const total = [...broadcastsOf.values()].reduce((sum, list) => sum + list.length, 0)
    console.log(`${channels.length} chaînes (${silent.length} sans horaires), ${total} diffusions, du ${orderedDays[0]} au ${orderedDays.at(-1)}`)
    console.log(`${improved} images remplacées par une meilleure version`)
    if (process.argv.includes('--verbose')) {
      console.log('Hors référentiel :', unmatched.join(' | '))
      console.log('Sans horaires :', silent.map(({ name }) => name).join(' | '))
    }
  } finally {
    await rm(workspace, { recursive: true, force: true })
  }
}

await main().catch(async (error: unknown) => {
  const hasPrevious = await stat(join(OUTPUT, 'index.json')).then(() => true, () => false)
  console.error('Mise à jour des programmes impossible :', error instanceof Error ? error.message : error)
  if (!hasPrevious || !process.argv.includes('--if-stale')) process.exitCode = 1
})
