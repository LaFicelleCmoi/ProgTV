import type { ChannelTheme, ProgramCategory } from '../src/types/tv.ts'
import { plain } from './text.ts'

export interface Clues {
  categories: string[]
  hasEpisode: boolean
  minutes: number
}

const ADULT = /porno|eroti|\bcharme\b|pour adultes|^xy$/
const EMPTY = /pas de diffusion|indetermine|programme non communique|^inconnu$|^fin$|fin des programmes/
const FILM = /^(telefilm|films?\b|cinema$|court.?metrage|courts metrages)/
const SERIE = /^(series?\b|feuilletons?|new series|drama program)/
const KIDS = /dessins?.anim|^animation$|animation|jeunesse|enfants|manga|marionnettes/
const DOCUMENTARY = /^doc|documenta|decouverte|^nature|animalier|^histoire$|^sciences|^justice$|civilisations|^voyage/
const SPORT =
  /sport|football|rugby|tennis|basket|hand|volley|cyclis|athle|biathlon|\bski\b|saut a|natation|boxe|combat|judo|golf|equit|hippi|automobilisme|rallye|formule|moto|voile|nauti|snooker|billard|flechettes|poker|sumo|mma|fight|martiaux|hockey|patinage|gym|petanque|precision|evenement/
const INFO =
  /journal|inform|^infos?$|news|meteo|politique|debat|actualit|magazine|^mag |culture infos|^societe|interview|services|economi|emploi|religi|sante|regional|medias|talk/
const STORY = /comedie|drame|policier|action|thriller|western|science.?fiction|fantastique|aventure|horreur|suspense|guerre|biographie|espionnage|fiction|romance/

export const isAdult = (categories: string[]) => categories.some((name) => ADULT.test(plain(name)))

export const isEmpty = (title: string, categories: string[]) =>
  EMPTY.test(plain(title)) || categories.some((name) => EMPTY.test(plain(name)))

export const categoryOf = ({ categories, hasEpisode, minutes }: Clues): ProgramCategory => {
  const names = categories.map(plain)
  const has = (pattern: RegExp) => names.some((name) => pattern.test(name))
  if (has(FILM) && !has(/magazine|emission/)) return 'film'
  if (has(SERIE)) return has(KIDS) ? 'jeunesse' : 'serie'
  if (has(KIDS)) return !hasEpisode && minutes >= 70 && has(/^animation$|film/) ? 'film' : 'jeunesse'
  if (has(DOCUMENTARY)) return 'documentaire'
  if (has(SPORT)) return 'sport'
  if (has(STORY)) return !hasEpisode && minutes >= 75 ? 'film' : 'serie'
  if (has(INFO)) return 'info'
  return 'divertissement'
}

const THEME_OF_CATEGORY: Record<ProgramCategory, ChannelTheme> = {
  film: 'cinema',
  serie: 'series',
  jeunesse: 'jeunesse',
  documentaire: 'documentaire',
  sport: 'sport',
  info: 'info',
  divertissement: 'divertissement',
}

export const themeFrom = (counts: Map<ProgramCategory, number>): ChannelTheme => {
  const [top] = [...counts].sort((a, b) => b[1] - a[1])
  return top ? THEME_OF_CATEGORY[top[0]] : 'generaliste'
}

const GENERIC = new Set(['autre', 'divers', 'programme', 'other', 'inedit', 'magazines', 'documentaires'])

const GENRE_LABELS: Record<string, string> = {
  'serie tv': 'Série',
  serie: 'Série',
  'dessin-anime': 'Dessin animé',
  'culture infos': 'Culture et info',
  infos: 'Information',
  'doc societe': 'Documentaire de société',
  'mag societe': 'Magazine de société',
  'mag sport': 'Magazine sportif',
  'doc animalier': 'Documentaire animalier',
  'mag culture': 'Magazine culturel',
  'mag sciences': 'Magazine scientifique',
  'doc histoire': 'Documentaire histoire',
  'tele-realite': 'Téléréalité',
  meteo: 'Météo',
}

const FALLBACK: Record<ProgramCategory, string> = {
  film: 'Film',
  serie: 'Série',
  jeunesse: 'Jeunesse',
  documentaire: 'Documentaire',
  sport: 'Sport',
  info: 'Magazine',
  divertissement: 'Divertissement',
}

export const genreOf = (categories: string[], category: ProgramCategory) => {
  const known = categories.filter((name) => !GENERIC.has(plain(name)))
  const precise = known.find((name) => plain(name) !== plain(FALLBACK[category])) ?? known[0]
  if (!precise) return FALLBACK[category]
  return GENRE_LABELS[plain(precise)] ?? precise.charAt(0).toUpperCase() + precise.slice(1)
}
