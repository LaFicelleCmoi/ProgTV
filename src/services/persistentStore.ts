export interface PersistentStore<T> {
  get: () => T
  set: (update: (current: T) => T) => void
  subscribe: (listener: () => void) => () => void
}

export const createPersistentStore = <T,>(key: string, fallback: T, isValid: (value: unknown) => value is T): PersistentStore<T> => {
  const listeners = new Set<() => void>()

  const read = (): T => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
      return isValid(stored) ? stored : fallback
    } catch {
      return fallback
    }
  }

  let current = read()

  const notify = () => listeners.forEach((listener) => listener())

  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return
    current = read()
    notify()
  })

  return {
    get: () => current,
    set: (update) => {
      current = update(current)
      try {
        localStorage.setItem(key, JSON.stringify(current))
      } catch {
        console.warn(`Enregistrement impossible : ${key}`)
      }
      notify()
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
