import { useState } from 'react'
import { Calendar, ChevronDown } from 'lucide-react'
import { startOfYear, endOfYear, subYears } from 'date-fns'
import { cn, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface DateRangePickerProps {
  startDate: Date | null
  endDate: Date | null
  onChange: (start: Date | null, end: Date | null) => void
  className?: string
}

const presets = [
  { 
    label: 'Este año', 
    getValue: () => [startOfYear(new Date()), new Date()] as [Date, Date]
  },
  { 
    label: 'Año pasado', 
    getValue: () => {
      const lastYear = subYears(new Date(), 1)
      return [startOfYear(lastYear), endOfYear(lastYear)] as [Date, Date]
    }
  },
  { 
    label: 'Últimos 2 años', 
    getValue: () => [startOfYear(subYears(new Date(), 1)), new Date()] as [Date, Date]
  },
  { 
    label: 'Todo', 
    getValue: () => [null, null] as [null, null]
  },
]

// Helper to format date for input type="date"
function toInputDate(date: Date): string {
  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function DateRangePicker({
  startDate,
  endDate,
  onChange,
  className,
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [localStart, setLocalStart] = useState(
    startDate ? toInputDate(startDate) : ''
  )
  const [localEnd, setLocalEnd] = useState(
    endDate ? toInputDate(endDate) : ''
  )

  const handleApply = () => {
    const start = localStart ? new Date(localStart + 'T12:00:00') : null
    const end = localEnd ? new Date(localEnd + 'T12:00:00') : null
    onChange(start, end)
    setIsOpen(false)
  }

  const handlePreset = (getValue: () => [Date | null, Date | null]) => {
    const [start, end] = getValue()
    setLocalStart(start ? toInputDate(start) : '')
    setLocalEnd(end ? toInputDate(end) : '')
    onChange(start, end)
    setIsOpen(false)
  }

  const displayText = () => {
    if (!startDate && !endDate) return 'Seleccionar período'
    if (startDate && endDate) {
      return `${formatDate(startDate)} - ${formatDate(endDate)}`
    }
    if (startDate) return `Desde ${formatDate(startDate)}`
    if (endDate) return `Hasta ${formatDate(endDate)}`
    return 'Seleccionar período'
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'justify-start text-left font-normal',
            !startDate && !endDate && 'text-muted-foreground',
            className
          )}
        >
          <Calendar className="mr-2 h-4 w-4" />
          {displayText()}
          <ChevronDown className="ml-auto h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-4" align="start">
        <div className="space-y-4">
          {/* Presets */}
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <Button
                key={preset.label}
                variant="outline"
                size="sm"
                onClick={() => handlePreset(preset.getValue)}
              >
                {preset.label}
              </Button>
            ))}
          </div>

          <div className="border-t pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-date">Desde</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={localStart}
                  onChange={(e) => setLocalStart(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-date">Hasta</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={localEnd}
                  onChange={(e) => setLocalEnd(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsOpen(false)}>
              Cancelar
            </Button>
            <Button size="sm" onClick={handleApply}>
              Aplicar
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

// Demo component
DateRangePicker.Demo = function DateRangePickerDemo() {
  const { useState } = require('react')
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)

  return (
    <div className="p-8 max-w-md mx-auto space-y-4">
      <DateRangePicker
        startDate={startDate}
        endDate={endDate}
        onChange={(start, end) => {
          setStartDate(start)
          setEndDate(end)
        }}
      />
      <p className="text-sm text-muted-foreground">
        Rango: {startDate?.toISOString() || 'N/A'} - {endDate?.toISOString() || 'N/A'}
      </p>
    </div>
  )
}
