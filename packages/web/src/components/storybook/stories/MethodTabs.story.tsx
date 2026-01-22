import { useState, useEffect } from 'react'
import { MethodTabs } from '@/components/MethodTabs'
import type { ComponentStory } from '../types'
import type { AccountingMethod } from '@/types'

function MethodTabsWrapper(props: { value: AccountingMethod; onChange?: (value: AccountingMethod) => void }) {
  const [method, setMethod] = useState<AccountingMethod>(props.value)

  // Sincronizar el estado local cuando cambien las props
  useEffect(() => {
    setMethod(props.value)
  }, [props.value])

  const handleChange = (newValue: AccountingMethod) => {
    setMethod(newValue)
    props.onChange?.(newValue)
  }

  return (
    <div className="space-y-4">
      <MethodTabs value={method} onChange={handleChange} />
      <p className="text-sm text-muted-foreground text-center">
        Método seleccionado: <strong>{method}</strong>
      </p>
    </div>
  )
}

export const methodTabsStory: ComponentStory = {
  meta: {
    name: 'MethodTabs',
    description: 'Selector de método contable (FIFO, LIFO, CPP)',
    category: 'Inputs',
  },
  component: MethodTabsWrapper,
  defaultProps: {
    value: 'FIFO',
  },
  controls: {
    value: { type: 'enum', label: 'Método', options: ['FIFO', 'LIFO', 'CPP'] },
  },
  stories: [
    { name: 'FIFO', props: { value: 'FIFO' } },
    { name: 'LIFO', props: { value: 'LIFO' } },
    { name: 'CPP', props: { value: 'CPP' } },
  ],
}
