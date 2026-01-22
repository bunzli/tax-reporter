import { useState, useEffect } from 'react'
import { EditablePrice } from '@/components/EditablePrice'

function EditablePriceWrapper(props: {
  value?: number
  originalValue?: number
  onSave?: (newValue: number) => Promise<void>
}) {
  // Ensure value is always a valid number
  const initialValue = typeof props.value === 'number' ? props.value : 2500000
  const [price, setPrice] = useState(initialValue)

  // Update price when props.value changes
  useEffect(() => {
    if (typeof props.value === 'number') {
      setPrice(props.value)
    }
  }, [props.value])

  const handleSave = async (newValue: number) => {
    await new Promise(resolve => setTimeout(resolve, 1000))
    setPrice(newValue)
    if (props.onSave) {
      props.onSave(newValue)
    }
  }

  // Ensure originalValue is a valid number or undefined
  const originalValue = typeof props.originalValue === 'number' ? props.originalValue : undefined

  return (
    <div className="space-y-2">
      <label className="text-sm text-muted-foreground">Precio de abono:</label>
      <EditablePrice
        value={price}
        originalValue={originalValue}
        onSave={handleSave}
      />
    </div>
  )
}

export const editablePriceStory = {
  meta: {
    name: 'EditablePrice',
    description: 'Editor de precio para abonos con validación',
    category: 'Inputs',
  },
  component: EditablePriceWrapper,
  defaultProps: {
    value: 2500000,
    originalValue: 2400000,
    onSave: async () => {},
  },
  controls: {
    value: { 
      type: 'number', 
      label: 'Valor actual', 
      min: 0, 
      max: 100000000, 
      step: 100000,
      defaultValue: 2500000
    },
    originalValue: { 
      type: 'number', 
      label: 'Valor original', 
      min: 0, 
      max: 100000000, 
      step: 100000, 
      optional: true,
      defaultValue: 2400000
    },
  },
  stories: [
    { name: 'Sin modificar', props: { value: 2400000, originalValue: 2400000 } },
    { name: 'Modificado', props: { value: 2500000, originalValue: 2400000 } },
    { name: 'Sin original', props: { value: 2500000 } },
  ],
}
