import { X } from 'lucide-react'
import { useGuide, useSchedule } from '../../context/guide'
import { useProgramSheet } from '../../hooks/useProgramSheet'
import { parseBroadcastId } from '../../services/programmeFeed'
import { broadcastDay, dayKey } from '../../utils/time'
import { Dialog } from '../ui/Dialog'
import { ProgramDetails } from './ProgramDetails'

const NONE: string[] = []

export const ProgramSheet = () => {
  const index = useGuide()
  const { openId, open, close } = useProgramSheet()
  const airing = openId ? index.airingById(openId) : null
  const target = openId ? parseBroadcastId(openId) : null
  const group = target ? index.channelById.get(target.channelId)?.group : undefined
  const { status } = useSchedule(target && group ? [dayKey(broadcastDay(target.start))] : NONE, group ? [group] : NONE)

  return (
    <Dialog open={openId !== null} onClose={close} label={airing?.program.title ?? 'Programme'} layout="side">
      <button
        type="button"
        onClick={close}
        aria-label="Fermer la fiche"
        className="absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-night/80 text-ink transition-colors hover:bg-night"
      >
        <X className="size-5" />
      </button>
      {airing ? (
        <ProgramDetails key={airing.broadcast.id} airing={airing} onSelect={open} />
      ) : status === 'loading' ? (
        <div role="status">
          <span className="sr-only">Chargement de la fiche</span>
          <div className="skeleton aspect-[16/10]" />
          <div className="skeleton m-8 h-10 rounded-lg" />
        </div>
      ) : (
        <div className="p-8 pt-24">
          <h2 className="display-title text-3xl">Cette diffusion n'est plus dans la grille</h2>
          <p className="mt-3 text-muted">Elle est peut-être passée, ou la chaîne a changé son horaire. Fermez cette fiche pour choisir un autre programme.</p>
        </div>
      )}
    </Dialog>
  )
}
