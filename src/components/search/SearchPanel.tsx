import { useDeferredValue, useEffect, useId, useMemo, useState, type KeyboardEvent } from 'react'
import { Search, X } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useGuide } from '../../context/guide'
import { CATEGORY_LABELS, THEME_LABELS } from '../../data/labels'
import { useNow } from '../../hooks/useNow'
import { useProgramSheet } from '../../hooks/useProgramSheet'
import { loadListing } from '../../services/programmeFeed'
import type { ListingEntry } from '../../services/feedFormat'
import { createSearch, type ListedProgram } from '../../services/search'
import type { Channel, ProgramCategory } from '../../types/tv'
import { formatStart, HOUR } from '../../utils/time'
import { ProgramImage } from '../ui/ProgramImage'
import { Segment } from '../ui/Segment'

type Scope = 'tout' | 'film' | 'serie' | 'emission' | 'documentaire' | 'chaine'
type Result = { kind: 'program'; program: ListedProgram } | { kind: 'channel'; channel: Channel }

const SCOPES: { value: Scope; label: string }[] = [
  { value: 'tout', label: 'Tout' },
  { value: 'film', label: 'Films' },
  { value: 'serie', label: 'Séries' },
  { value: 'emission', label: 'Émissions' },
  { value: 'documentaire', label: 'Documentaires' },
  { value: 'chaine', label: 'Chaînes' },
]

const SHOW_CATEGORIES: ReadonlySet<ProgramCategory> = new Set(['divertissement', 'info', 'jeunesse', 'sport'])
const SUGGESTIONS = ['Thriller', 'Football', 'Cuisine', 'Arte', 'Western', 'Concert']
const MAX_CHANNELS = 5
const MAX_RESULTS = 40
const STILL_RUNNING = 1.5 * HOUR
const EMPTY_LISTING: ListingEntry[] = []

const matchesScope = ({ category }: ListedProgram, scope: Scope) =>
  scope === 'tout' || (scope === 'emission' ? SHOW_CATEGORIES.has(category) : category === scope)

const nextAiring = ({ airings }: ListedProgram, now: number) =>
  airings.find(({ start }) => start > now) ?? airings.find(({ start }) => start > now - STILL_RUNNING)

export const SearchPanel = ({ onClose }: { onClose: () => void }) => {
  const index = useGuide()
  const now = useNow()
  const navigate = useNavigate()
  const { open } = useProgramSheet()
  const listId = useId()
  const [listing, setListing] = useState<ListingEntry[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState<Scope>('tout')
  const [active, setActive] = useState(0)
  const deferredQuery = useDeferredValue(query)
  const { channels } = index
  const search = useMemo(() => createSearch(listing ?? EMPTY_LISTING, channels), [listing, channels])

  useEffect(() => {
    let isCurrent = true
    loadListing().then(
      (entries) => isCurrent && setListing(entries),
      () => isCurrent && setFailed(true),
    )
    return () => {
      isCurrent = false
    }
  }, [])

  const results = useMemo<Result[]>(() => {
    const found = search(deferredQuery)
    const matchingChannels = scope === 'tout' ? found.channels.slice(0, MAX_CHANNELS) : scope === 'chaine' ? found.channels : []
    const programs = scope === 'chaine' ? [] : found.programs.filter((program) => matchesScope(program, scope) && nextAiring(program, now))
    return [
      ...matchingChannels.map((channel): Result => ({ kind: 'channel', channel })),
      ...programs.slice(0, MAX_RESULTS).map((program): Result => ({ kind: 'program', program })),
    ]
  }, [search, deferredQuery, scope, now])

  const update = (value: string) => {
    setQuery(value)
    setActive(0)
  }

  const choose = (result: Result) => {
    onClose()
    if (result.kind === 'channel') {
      navigate(`/chaine/${result.channel.id}`)
      return
    }
    const airing = nextAiring(result.program, now)
    if (airing) open(airing.id)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      const next = results.length ? (active + step + results.length) % results.length : 0
      setActive(next)
      document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: 'nearest' })
    }
    if (event.key === 'Enter' && results[active]) {
      event.preventDefault()
      choose(results[active])
    }
  }

  const hasQuery = deferredQuery.trim().length > 0

  return (
    <div className="flex h-full max-h-[inherit] flex-col">
      <div className="flex items-center gap-4 px-5 pt-5 sm:px-7 sm:pt-6">
        <Search className="size-6 shrink-0 text-muted" />
        <input
          autoFocus
          type="search"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
          aria-label="Rechercher un programme ou une chaîne"
          value={query}
          onChange={(event) => update(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Un titre, un genre, une chaîne"
          autoComplete="off"
          enterKeyHint="search"
          className="h-12 min-w-0 flex-1 bg-transparent text-xl font-medium outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        <button type="button" onClick={onClose} aria-label="Fermer la recherche" className="grid size-11 shrink-0 place-items-center rounded-full bg-raised hover:bg-lifted">
          <X className="size-5" />
        </button>
      </div>
      <div className="px-5 pt-3 pb-4 sm:px-6">
        <Segment
          label="Type de résultat"
          options={SCOPES}
          value={scope}
          onChange={(next) => {
            setScope(next)
            setActive(0)
          }}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-5 sm:px-4">
        {failed ? <p role="alert" className="px-3 py-4">Seules les chaînes sont disponibles pour le moment. Fermez puis rouvrez la recherche pour réessayer.</p> : null}
        {hasQuery ? null : (
          <div className="px-3 py-4">
            <p className="text-muted">Quelques idées pour commencer</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button key={suggestion} type="button" onClick={() => update(suggestion)} className="h-11 rounded-xl bg-raised px-4 font-medium hover:bg-lifted">
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
        {hasQuery && results.length === 0 ? (
          <p role="status" className="px-3 py-6 leading-relaxed">
            {listing || failed ? (
              <>
                Aucun résultat pour « {deferredQuery.trim()} ».
                <span className="block text-muted">
                  {scope === 'tout' ? "Vérifiez l'orthographe ou essayez un genre, comme policier." : 'Essayez avec le filtre Tout.'}
                </span>
              </>
            ) : (
              'Recherche dans tous les programmes de la semaine'
            )}
          </p>
        ) : null}
        <ul id={listId} role="listbox" aria-label="Résultats">
          {results.map((result, position) => (
            <li
              key={result.kind === 'channel' ? `c-${result.channel.id}` : `p-${result.program.title}`}
              id={`${listId}-${position}`}
              role="option"
              aria-selected={position === active}
              onPointerMove={() => setActive(position)}
              onClick={() => choose(result)}
              className={`flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl p-2.5 pr-4 ${position === active ? 'bg-raised' : ''}`}
            >
              {result.kind === 'channel' ? <ChannelResult channel={result.channel} /> : <ProgramResult program={result.program} now={now} />}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const ChannelResult = ({ channel }: { channel: Channel }) => (
  <>
    <span className="grid h-14 w-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-lifted px-2 text-center text-sm leading-tight font-bold narrow-text" style={{ color: channel.color }}>
      {channel.name}
    </span>
    <span className="min-w-0">
      <span className="block truncate font-semibold">{channel.name}</span>
      <span className="block truncate text-sm text-muted">Chaîne, {(channel.area ?? THEME_LABELS[channel.theme]).toLowerCase()}</span>
    </span>
  </>
)

const ProgramResult = ({ program, now }: { program: ListedProgram; now: number }) => {
  const index = useGuide()
  const airing = nextAiring(program, now)
  const image = airing ? index.airingById(airing.id)?.program.image : undefined
  return (
    <>
      <ProgramImage program={{ image, category: program.category }} size="thumb" className="h-14 w-24 shrink-0 rounded-xl" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{program.title}</span>
        <span className="block truncate text-sm text-muted">{program.genre || CATEGORY_LABELS[program.category]}</span>
        {airing ? (
          <span className="block truncate text-sm sm:hidden">
            {airing.channel.name}, {formatStart(airing.start, now).toLowerCase()}
          </span>
        ) : null}
      </span>
      {airing ? (
        <span className="hidden shrink-0 text-right text-sm sm:block">
          <span className="block font-semibold" style={{ color: airing.channel.color }}>
            {airing.channel.name}
          </span>
          <span className="text-muted">{formatStart(airing.start, now)}</span>
        </span>
      ) : null}
    </>
  )
}
