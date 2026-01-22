import { useState } from 'react'
import { DateRangePicker } from '@/components/DateRangePicker'

function DateRangePickerWrapper(props: {
  startDate?: Date | null
  endDate?: Date | null
  onChange?: (start: Date | null, end: Date | null) => void
}) {
  const [startDate, setStartDate] = useState<Date | null>(props.startDate ?? null)
  const [endDate, setEndDate] = useState<Date | null>(props.endDate ?? null)

  const handleChange = (start: Date | null, end: Date | null) => {
    setStartDate(start)
    setEndDate(end)
    props.onChange?.(start, end)
  }

  return (
    <div className="space-y-4">
      <DateRangePicker
        startDate={startDate}
        endDate={endDate}
        onChange={handleChange}
      />
      <p className="text-sm text-muted-foreground">
        Rango: {startDate?.toISOString() || 'N/A'} - {endDate?.toISOString() || 'N/A'}
      </p>
    </div>
  )
}

export const dateRangePickerStory = {
  meta: {
    name: 'DateRangePicker',
    description: 'Selector de rango de fechas con presets',
    category: 'Inputs',
  },
  component: DateRangePickerWrapper,
  defaultProps: {
    startDate: null,
    endDate: null,
  },
  controls: {
    startDate: { type: 'date', label: 'Fecha inicio', optional: true },
    endDate: { type: 'date', label: 'Fecha fin', optional: true },
  },
  stories: [],
}
