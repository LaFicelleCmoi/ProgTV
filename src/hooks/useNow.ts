import { useSyncExternalStore } from 'react'
import { MINUTE } from '../utils/time'

const TICK = MINUTE / 2
const listeners = new Set<() => void>()
let now = Date.now()
let timer = 0

const refresh = () => {
  now = Date.now()
  listeners.forEach((listener) => listener())
}

const onVisibility = () => {
  if (!document.hidden) refresh()
}

const subscribe = (listener: () => void) => {
  if (listeners.size === 0) {
    timer = window.setInterval(refresh, TICK)
    document.addEventListener('visibilitychange', onVisibility)
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size > 0) return
    window.clearInterval(timer)
    document.removeEventListener('visibilitychange', onVisibility)
  }
}

export const useNow = () => useSyncExternalStore(subscribe, () => now)
