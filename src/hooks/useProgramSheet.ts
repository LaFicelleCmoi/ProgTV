import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

const PARAM = 'programme'

export const useProgramSheet = () => {
  const [params, setParams] = useSearchParams()
  const openId = params.get(PARAM)

  const open = useCallback(
    (broadcastId: string) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          next.set(PARAM, broadcastId)
          return next
        },
        { preventScrollReset: true },
      ),
    [setParams],
  )

  const close = useCallback(
    () =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          next.delete(PARAM)
          return next
        },
        { preventScrollReset: true, replace: true },
      ),
    [setParams],
  )

  return { openId, open, close }
}
