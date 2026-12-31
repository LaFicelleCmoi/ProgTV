export const MINUTE = 60_000
export const HOUR = 60 * MINUTE
export const DAY_START_HOUR = 6

const hourFormat = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' })
const shortDayFormat = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric' })
const longDayFormat = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

export const formatHour = (time: number) => hourFormat.format(time)

export const progressOf = (start: number, end: number, now: number) =>
  Math.min(1, Math.max(0, (now - start) / (end - start)))

export const broadcastDay = (time: number) => {
  const date = new Date(time)
  if (date.getHours() < DAY_START_HOUR) date.setDate(date.getDate() - 1)
  date.setHours(0, 0, 0, 0)
  return date
}

export const addDays = (day: Date, count: number) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate() + count)

export const timeOn = (day: Date, hours: number, minutes = 0) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes).getTime()

export const dayNumber = (day: Date) =>
  Math.floor(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / (24 * HOUR))

export const dayKey = (day: Date) =>
  [day.getFullYear(), String(day.getMonth() + 1).padStart(2, '0'), String(day.getDate()).padStart(2, '0')].join('-')

export const parseDayKey = (key: string | null) => {
  const match = key?.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

const relativeDay = (day: Date, now: number) => {
  const distance = dayNumber(day) - dayNumber(broadcastDay(now))
  if (distance === 0) return "Aujourd'hui"
  if (distance === 1) return 'Demain'
  if (distance === -1) return 'Hier'
  return null
}

export const formatDay = (day: Date, now: number) => relativeDay(day, now) ?? capitalize(shortDayFormat.format(day))

export const formatLongDay = (time: number) => capitalize(longDayFormat.format(broadcastDay(time)))

export const formatDuration = (length: number) => {
  const minutes = Math.round(length / MINUTE)
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} min`
  return rest === 0 ? `${hours} h` : `${hours} h ${String(rest).padStart(2, '0')}`
}

export const formatStart = (start: number, now: number) => {
  const day = broadcastDay(start)
  const relative = relativeDay(day, now)
  if (relative === "Aujourd'hui") {
    return `${new Date(start).getHours() >= 18 || start >= timeOn(addDays(day, 1), 0) ? 'Ce soir' : "Aujourd'hui"} à ${formatHour(start)}`
  }
  return `${formatDay(day, now)} à ${formatHour(start)}`
}

export const formatWhen = (start: number, end: number, now: number) => {
  if (start <= now && now < end) return `En cours, jusqu'à ${formatHour(end)}`
  if (end <= now) return `Diffusé ${formatDay(broadcastDay(start), now).toLowerCase()} à ${formatHour(start)}`
  return formatStart(start, now)
}

export const formatCountdown = (start: number, now: number) => {
  const minutes = Math.max(1, Math.ceil((start - now) / MINUTE))
  return minutes < 60 ? `Dans ${minutes} min` : `Dans ${formatDuration(minutes * MINUTE)}`
}
