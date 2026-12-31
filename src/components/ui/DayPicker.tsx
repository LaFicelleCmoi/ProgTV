import { useMemo } from 'react'
import { useGuide } from '../../context/guide'
import { broadcastDay, dayNumber, formatDay, parseDayKey } from '../../utils/time'
import { Segment } from './Segment'

interface DayPickerProps {
  value: string
  now: number
  onChange: (key: string) => void
}

export const DayPicker = ({ value, now, onChange }: DayPickerProps) => {
  const { days } = useGuide()
  const today = dayNumber(broadcastDay(now))
  const options = useMemo(
    () =>
      days.flatMap((key) => {
        const day = parseDayKey(key)
        return day && dayNumber(day) >= today - 1 ? [{ value: key, label: formatDay(day, now) }] : []
      }),
    [days, today, now],
  )

  return <Segment label="Jour" options={options} value={value} onChange={onChange} />
}
