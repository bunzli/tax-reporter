import { useState, useRef, useEffect } from 'react'
import { Pencil, Check, X, Loader2 } from 'lucide-react'
import { cn, formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface EditablePriceProps {
  value: number
  originalValue?: number
  onSave: (newValue: number) => Promise<void>
  className?: string
}

export function EditablePrice({
  value,
  originalValue,
  onSave,
  className,
}: EditablePriceProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value.toString())
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const isModified = originalValue !== undefined && value !== originalValue

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  const handleSave = async () => {
    const numValue = parseFloat(editValue.replace(/[^\d.-]/g, ''))
    
    if (isNaN(numValue) || numValue <= 0) {
      setError('Ingresa un valor válido')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      await onSave(numValue)
      setIsEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    setEditValue(value.toString())
    setError(null)
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  if (isEditing) {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <div className="relative flex-1">
          <Input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className={cn(
              'font-mono pr-8',
              error && 'border-destructive focus-visible:ring-destructive'
            )}
            disabled={isLoading}
          />
          {error && (
            <p className="absolute -bottom-5 left-0 text-xs text-destructive">
              {error}
            </p>
          )}
        </div>
        <Button
          size="icon"
          variant="ghost"
          onClick={handleSave}
          disabled={isLoading}
          className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-100"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Check className="h-4 w-4" />
          )}
        </Button>
        <Button
          size="icon"
          variant="ghost"
          onClick={handleCancel}
          disabled={isLoading}
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  return (
    <div className={cn('group flex items-center gap-2', className)}>
      <span className="font-mono">
        {formatCurrency(value)}
      </span>
      {isModified && (
        <span className="text-xs text-muted-foreground">
          (original: {formatCurrency(originalValue)})
        </span>
      )}
      <Button
        size="icon"
        variant="ghost"
        onClick={() => setIsEditing(true)}
        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Pencil className="h-3 w-3" />
      </Button>
    </div>
  )
}

// Demo component
EditablePrice.Demo = function EditablePriceDemo() {
  const { useState } = require('react')
  const [price, setPrice] = useState(2500000)
  const originalPrice = 2400000

  const handleSave = async (newValue: number) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setPrice(newValue)
  }

  return (
    <div className="p-8 max-w-md mx-auto space-y-4">
      <div className="space-y-2">
        <label className="text-sm text-muted-foreground">Precio de abono:</label>
        <EditablePrice
          value={price}
          originalValue={originalPrice}
          onSave={handleSave}
        />
      </div>
    </div>
  )
}
