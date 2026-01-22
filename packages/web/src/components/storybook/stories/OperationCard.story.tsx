import { OperationCard } from '@/components/OperationCard'
import type { ComponentStory } from '../types'
import type { Operation } from '@/types'

import { useMemo } from 'react'
import type { OperationType } from '@/types'

function OperationCardWrapper(props: {
  operation?: Operation
  type?: 'BUY' | 'SELL' | 'DEPOSIT' | string
  onClick?: () => void
  profit?: number
  cost?: number
  selectedMethod?: 'FIFO' | 'LIFO' | 'CPP'
  showProfit?: boolean
}) {
  // Ensure type is valid, default to BUY if invalid or undefined
  const validType: OperationType = 
    (props.type === 'BUY' || props.type === 'SELL' || props.type === 'DEPOSIT') 
      ? props.type 
      : (props.operation?.type === 'BUY' || props.operation?.type === 'SELL' || props.operation?.type === 'DEPOSIT')
        ? props.operation.type
        : 'BUY'

  // Ensure operation has all required fields with defaults
  const operation = useMemo(() => {
    const baseOperation = props.operation || mockOperation
    const amount = typeof baseOperation.amount === 'number' ? baseOperation.amount : 0.5
    const unitPrice = typeof baseOperation.unitPrice === 'number' ? baseOperation.unitPrice : 45000000
    return {
      id: baseOperation.id || '1',
      sessionId: baseOperation.sessionId || 'demo',
      type: validType,
      crypto: baseOperation.crypto || 'BTC',
      amount: amount,
      unitPrice: unitPrice,
      totalValue: typeof baseOperation.totalValue === 'number' ? baseOperation.totalValue : (amount * unitPrice),
      fee: typeof baseOperation.fee === 'number' ? baseOperation.fee : 0,
      date: baseOperation.date || new Date().toISOString(),
      customPrice: baseOperation.customPrice ?? null,
    }
  }, [props.operation, validType])

  // Prevent default click behavior that might cause issues
  const handleClick = (e?: React.MouseEvent) => {
    e?.preventDefault()
    e?.stopPropagation()
    if (props.onClick) {
      props.onClick()
    }
  }

  return (
    <div className="w-full max-w-2xl">
      <OperationCard
        {...props}
        operation={operation}
        type={validType}
        onClick={props.onClick ? handleClick : undefined}
      />
    </div>
  )
}

const mockOperation: Operation = {
  id: '1',
  sessionId: 'demo',
  type: 'BUY',
  crypto: 'BTC',
  amount: 0.5,
  unitPrice: 45000000,
  totalValue: 22500000,
  fee: 50000,
  date: '2024-01-15T10:30:00Z',
  customPrice: null,
}

export const operationCardStory: ComponentStory = {
  meta: {
    name: 'OperationCard',
    description: 'Tarjeta de operaciones (compra, venta, abono)',
    category: 'Cards',
  },
  component: OperationCardWrapper,
  defaultProps: {
    operation: { ...mockOperation },
    type: 'BUY' as const,
    onClick: undefined,
    profit: undefined,
    cost: undefined,
    selectedMethod: 'FIFO' as const,
    showProfit: false,
  },
  controls: {
    type: { 
      type: 'enum', 
      label: 'Tipo', 
      options: ['BUY', 'SELL', 'DEPOSIT'],
      defaultValue: 'BUY'
    },
    selectedMethod: { 
      type: 'enum', 
      label: 'Método', 
      options: ['FIFO', 'LIFO', 'CPP'], 
      optional: true,
      defaultValue: 'FIFO'
    },
    showProfit: { 
      type: 'boolean', 
      label: 'Mostrar ganancia',
      defaultValue: false
    },
    profit: { 
      type: 'number', 
      label: 'Ganancia', 
      min: -10000000, 
      max: 10000000, 
      step: 100000, 
      optional: true 
    },
    cost: { 
      type: 'number', 
      label: 'Costo', 
      min: 0, 
      max: 100000000, 
      step: 1000000, 
      optional: true 
    },
  },
  stories: [
    {
      name: 'Compra',
      props: {
        type: 'BUY',
        showProfit: false,
      },
    },
    {
      name: 'Venta con ganancia',
      props: {
        operation: { ...mockOperation, type: 'SELL', unitPrice: 48000000 },
        type: 'SELL',
        showProfit: true,
        profit: 1200000,
        cost: 13200000,
      },
    },
    {
      name: 'Abono',
      props: {
        operation: { ...mockOperation, type: 'DEPOSIT', crypto: 'ETH', customPrice: 2600000 },
        type: 'DEPOSIT',
        showProfit: false,
      },
    },
  ],
}
