import { createReadStream } from 'node:fs'
import { createGunzip } from 'node:zlib'
import { clean } from './text.ts'

export interface XmlChannel {
  id: string
  name: string
}

export interface XmlProgramme {
  channel: string
  start: number
  stop: number
  title: string
  subtitle: string
  description: string
  categories: string[]
  image: string
  year: string
  rating: string
  episode: string
  directors: string[]
  actors: string[]
  hosts: string[]
}

const parseTime = (value: string) => {
  const match = value.match(/^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d) ([+-]\d\d)(\d\d)$/)
  if (!match) return Number.NaN
  const [, year, month, day, hour, minute, second, zoneHour, zoneMinute] = match
  return Date.parse(`${year}-${month}-${day}T${hour}:${minute}:${second}${zoneHour}:${zoneMinute}`)
}

const attribute = (block: string, name: string) => clean(block.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? '')

const all = (block: string, tag: string) =>
  [...block.matchAll(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'g'))].map((match) => clean(match[1])).filter(Boolean)

const first = (block: string, tag: string) => all(block, tag)[0] ?? ''

const formatEpisode = (block: string) => {
  const match = block.match(/<episode-num system="xmltv_ns">\s*(\d*)\s*\.\s*(\d*)/)
  if (!match) return ''
  const season = match[1] ? `Saison ${Number(match[1]) + 1}` : ''
  const episode = match[2] ? `épisode ${Number(match[2]) + 1}` : ''
  const label = [season, episode].filter(Boolean).join(', ')
  return label.charAt(0).toUpperCase() + label.slice(1)
}

const parseProgramme = (block: string): XmlProgramme => ({
  channel: attribute(block, 'channel'),
  start: parseTime(attribute(block, 'start')),
  stop: parseTime(attribute(block, 'stop')),
  title: first(block, 'title'),
  subtitle: first(block, 'sub-title'),
  description: first(block, 'desc'),
  categories: all(block, 'category'),
  image: attribute(block.match(/<icon[^>]*>/)?.[0] ?? '', 'src'),
  year: first(block, 'date').slice(0, 4),
  rating: first(block.match(/<rating[\s\S]*?<\/rating>/)?.[0] ?? '', 'value'),
  episode: formatEpisode(block),
  directors: all(block, 'director'),
  actors: all(block, 'actor'),
  hosts: all(block, 'presenter'),
})

export const readXmltv = async (
  file: string,
  onChannel: (channel: XmlChannel) => void,
  onProgramme: (programme: XmlProgramme) => void,
) => {
  const stream = createReadStream(file).pipe(createGunzip()).setEncoding('utf8')
  const block = /<(channel|programme)\s[\s\S]*?<\/\1>/g
  let buffer = ''
  for await (const chunk of stream) {
    buffer += chunk
    let consumed = 0
    for (const match of buffer.matchAll(block)) {
      if (match[1] === 'channel') onChannel({ id: attribute(match[0], 'id'), name: first(match[0], 'display-name') })
      else onProgramme(parseProgramme(match[0]))
      consumed = match.index + match[0].length
    }
    buffer = buffer.slice(consumed)
  }
}
