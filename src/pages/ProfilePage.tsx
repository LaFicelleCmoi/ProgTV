import { useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import { buttonStyle } from '../components/ui/button'
import { PageHeader } from '../components/ui/PageHeader'
import { SelectField } from '../components/ui/SelectField'
import { useGuide } from '../context/guide'
import { OFFER_LABELS } from '../data/labels'
import { clearFavorites, useFavorites } from '../hooks/useFavorites'
import { clearChannels, setName, toggleChannel, usePreferences } from '../hooks/usePreferences'
import type { ChannelOffer } from '../types/tv'
import { normalize } from '../utils/text'

const OFFERS = (Object.keys(OFFER_LABELS) as ChannelOffer[]).map((value) => ({ value, label: OFFER_LABELS[value] }))

export const ProfilePage = () => {
  const index = useGuide()
  const favorites = useFavorites()
  const { name, channelIds } = usePreferences()
  const [offer, setOffer] = useState<ChannelOffer>('tnt')
  const [query, setQuery] = useState('')
  const [confirming, setConfirming] = useState(false)
  const chosen = useMemo(() => new Set(channelIds), [channelIds])

  const visible = useMemo(() => {
    const text = normalize(query)
    return index.channels.filter((channel) => !channel.isSilent && (text ? normalize(channel.name).includes(text) : channel.offer === offer))
  }, [index, offer, query])

  return (
    <div className="page-gutter max-w-6xl">
      <PageHeader title={name.trim() ? `Bonjour ${name.trim()}` : 'Profil'}>
        Vos réglages restent sur cet appareil. Aucun compte n'est nécessaire.
      </PageHeader>

      <label className="block max-w-sm">
        <span className="font-semibold">Prénom</span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={30}
          autoComplete="given-name"
          className="mt-2 h-12 w-full rounded-xl bg-panel px-4 text-base"
        />
      </label>

      <section className="mt-14">
        <h2 className="display-title text-2xl sm:text-3xl">Mes chaînes</h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-muted">
          {channelIds.length > 0
            ? `${channelIds.length} ${channelIds.length > 1 ? 'chaînes choisies' : 'chaîne choisie'}. L'accueil, Ce soir et Films & Séries se limitent à cette sélection.`
            : "Sans sélection, l'accueil affiche les 26 chaînes nationales de la TNT."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Trouver une chaîne"
            aria-label="Trouver une chaîne"
            className="h-11 w-full rounded-[0.875rem] bg-panel px-4 text-base placeholder:text-muted sm:w-64"
          />
          <SelectField label="Offre" options={OFFERS} value={offer} onChange={(next) => { setOffer(next); setQuery('') }} />
          {channelIds.length > 0 ? (
            <button type="button" onClick={clearChannels} className="h-11 rounded-xl px-3 font-medium text-accent-soft hover:text-ink">
              Tout désélectionner
            </button>
          ) : null}
        </div>
        {visible.length > 0 ? (
          <ul className="mt-6 flex flex-wrap gap-2">
            {visible.map((channel) => {
              const isChosen = chosen.has(channel.id)
              return (
                <li key={channel.id}>
                  <button
                    type="button"
                    aria-pressed={isChosen}
                    onClick={() => toggleChannel(channel.id)}
                    className={`flex h-11 items-center gap-2 rounded-xl px-4 font-medium transition-colors ${isChosen ? 'bg-ink text-night' : 'bg-panel hover:bg-raised'}`}
                  >
                    {isChosen ? <Check className="size-4" strokeWidth={3} /> : null}
                    {channel.name}
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <p role="status" className="mt-6 text-muted">Aucune chaîne ne porte ce nom.</p>
        )}
      </section>

      <section className="mt-14">
        <h2 className="display-title text-2xl sm:text-3xl">Favoris enregistrés</h2>
        <p className="mt-2 text-muted">
          {favorites.length === 0 ? 'Vous n’avez pas encore de favori.' : `${favorites.length} ${favorites.length > 1 ? 'programmes' : 'programme'} sur cet appareil.`}
        </p>
        {favorites.length > 0 ? (
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              className={buttonStyle.quiet}
              onClick={() => {
                if (confirming) clearFavorites()
                setConfirming(!confirming)
              }}
            >
              {confirming ? 'Confirmer la suppression' : 'Supprimer tous les favoris'}
            </button>
            {confirming ? (
              <button type="button" className="px-3 font-medium text-muted hover:text-ink" onClick={() => setConfirming(false)}>
                Garder mes favoris
              </button>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  )
}
