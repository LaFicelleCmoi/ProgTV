import { useCallback } from 'react'
import { useSearchParams } from 'react-router'
import { useGuide } from '../context/guide'
import { broadcastDay, dayKey } from '../utils/time'
import { useNow } from './useNow'

const PARAM = 'jour'

export const useGuideDay = () => {
  const { days } = useGuide()
  const now = useNow()
  const [params, setParams] = useSearchParams()
  const requested = params.get(PARAM)
  const todayKey = dayKey(broadcastDay(now))
  const key = requested && days.includes(requested) ? requested : todayKey

  const setDay = useCallback(
    (next: string) =>
      setParams(
        (current) => {
          const updated = new URLSearchParams(current)
          updated.set(PARAM, next)
          return updated
        },
        { replace: true, preventScrollReset: true },
      ),
    [setParams],
  )

  return { key, todayKey, now, setDay }
}
