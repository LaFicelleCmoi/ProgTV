import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { useNow } from '../hooks/useNow'
import { usePreferences } from '../hooks/usePreferences'
import { ensureChunks, guideStore, statusOf } from '../services/guideStore'
import { broadcastDay, dayKey } from '../utils/time'

export const useGuideStore = () => useSyncExternalStore(guideStore.subscribe, guideStore.get)

export const useGuide = () => {
  const { index } = useGuideStore()
  if (!index) throw new Error('Le guide doit être chargé avant useGuide')
  return index
}

export const useSchedule = (days: string[], groups: string[]) => {
  const { chunks } = useGuideStore()
  const daysKey = days.join(' ')
  const groupsKey = groups.join(' ')

  useEffect(() => {
    void ensureChunks(daysKey.split(' ').filter(Boolean), groupsKey.split(' ').filter(Boolean))
  }, [daysKey, groupsKey])

  return {
    status: statusOf(chunks, days, groups),
    retry: () => void ensureChunks(days, groups),
  }
}

export const useHomeChannels = () => {
  const index = useGuide()
  const { channelIds } = usePreferences()
  const { channels } = index
  return useMemo(() => {
    const byId = new Map(channels.map((channel) => [channel.id, channel]))
    const chosen = channelIds.flatMap((id) => byId.get(id) ?? [])
    return chosen.length > 0 ? chosen : channels.filter((channel) => channel.offer === 'tnt')
  }, [channels, channelIds])
}

export const useHomeSchedule = (scope: 'today' | 'week') => {
  const { days } = useGuide()
  const channels = useHomeChannels()
  const today = dayKey(broadcastDay(useNow()))
  const groups = [...new Set(channels.map((channel) => channel.group))]
  const { status, retry } = useSchedule(scope === 'today' ? [today] : days.filter((day) => day >= today), groups)
  return { channels, status, retry }
}
