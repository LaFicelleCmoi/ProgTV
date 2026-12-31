import { useGuide, useHomeChannels } from '../../context/guide'
import { useNow } from '../../hooks/useNow'
import { useProgramSheet } from '../../hooks/useProgramSheet'
import { LiveCard } from '../programs/LiveCard'
import { Rail } from '../ui/Rail'

export const LiveSection = () => {
  const index = useGuide()
  const channels = useHomeChannels()
  const now = useNow()
  const { open } = useProgramSheet()

  return (
    <Rail title="En ce moment à la TV">
      {index.liveOn(channels, now).map((airing) => (
        <LiveCard key={airing.broadcast.id} airing={airing} now={now} onOpen={open} />
      ))}
    </Rail>
  )
}
