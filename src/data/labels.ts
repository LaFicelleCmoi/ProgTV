import type { ChannelOffer, ChannelTheme, ProgramCategory } from '../types/tv'

export const CATEGORY_LABELS: Record<ProgramCategory, string> = {
  film: 'Films',
  serie: 'Séries',
  divertissement: 'Divertissement',
  documentaire: 'Documentaires',
  sport: 'Sport',
  info: 'Info et magazines',
  jeunesse: 'Jeunesse',
}

export const OFFER_LABELS: Record<ChannelOffer, string> = {
  tnt: 'TNT nationale',
  thematique: 'Câble, satellite, box',
  local: 'Locales et régionales',
  outremer: 'Outre-mer',
  etranger: 'Belgique, Suisse et ailleurs',
}

export const THEME_LABELS: Record<ChannelTheme, string> = {
  generaliste: 'Généraliste',
  divertissement: 'Divertissement',
  series: 'Séries',
  cinema: 'Cinéma',
  sport: 'Sport',
  musique: 'Musique',
  documentaire: 'Documentaire',
  info: 'Information',
  jeunesse: 'Jeunesse',
  culture: 'Société et culture',
  'jeune-adulte': 'Jeune adulte',
  local: 'Locale',
  outremer: 'Outre-mer',
}
