import { useMemo } from 'react'
import { AllocationDetail } from '@/components/AllocationDetail'
import type { ComponentStory } from '../types'
import type { Operation, AccountingMethod } from '@/types'

interface Allocation {
  sourceOperation: Operation
  allocatedAmount: number
  proportion: number
  costBasis: number
  profit: number
}

const mockSale: Operation = {
  id: 'sale-1',
  sessionId: 'demo',
  type: 'SELL',
  crypto: 'BTC',
  amount: 0.5,
  unitPrice: 50000000,
  totalValue: 25000000,
  fee: 50000,
  date: '2024-06-15T14:00:00Z',
  customPrice: null,
}

const mockAllocations: Allocation[] = [
  {
    sourceOperation: {
      id: 'buy-1',
      sessionId: 'demo',
      type: 'BUY',
      crypto: 'BTC',
      amount: 0.3,
      unitPrice: 45000000,
      totalValue: 13500000,
      fee: 30000,
      date: '2024-01-15T10:00:00Z',
      customPrice: null,
    },
    allocatedAmount: 0.3,
    proportion: 0.6,
    costBasis: 13500000,
    profit: 1500000,
  },
  {
    sourceOperation: {
      id: 'deposit-1',
      sessionId: 'demo',
      type: 'DEPOSIT',
      crypto: 'BTC',
      amount: 0.5,
      unitPrice: 47000000,
      totalValue: 23500000,
      fee: 0,
      date: '2024-03-01T09:00:00Z',
      customPrice: 47000000,
    },
    allocatedAmount: 0.2,
    proportion: 0.4,
    costBasis: 9400000,
    profit: 600000,
  },
]

const defaultData = {
  sale: mockSale,
  allocations: mockAllocations,
  method: 'FIFO' as AccountingMethod,
  totals: { cost: 22900000, profit: 2100000 },
}

function AllocationDetailWrapper(props: {
  sale?: Operation
  allocations?: Allocation[]
  method?: AccountingMethod
  totals?: { cost: number; profit: number }
  dataJson?: string
}) {
  // Parse JSON data if provided
  const parsedData = useMemo(() => {
    if (props.dataJson) {
      try {
        const parsed = JSON.parse(props.dataJson)
        return {
          sale: parsed.sale || props.sale || mockSale,
          allocations: parsed.allocations || props.allocations || mockAllocations,
          method: parsed.method || props.method || 'FIFO',
          totals: parsed.totals || props.totals || { cost: 22900000, profit: 2100000 },
        }
      } catch (e) {
        // If JSON is invalid, use props
        return {
          sale: props.sale || mockSale,
          allocations: props.allocations || mockAllocations,
          method: props.method || 'FIFO',
          totals: props.totals || { cost: 22900000, profit: 2100000 },
        }
      }
    }
    return {
      sale: props.sale || mockSale,
      allocations: props.allocations || mockAllocations,
      method: props.method || 'FIFO',
      totals: props.totals || { cost: 22900000, profit: 2100000 },
    }
  }, [props.dataJson, props.sale, props.allocations, props.method, props.totals])

  // Ensure all required props have valid defaults
  const sale = useMemo(() => {
    const baseSale = parsedData.sale || mockSale
    return {
      id: baseSale.id || 'sale-1',
      sessionId: baseSale.sessionId || 'demo',
      type: baseSale.type || 'SELL',
      crypto: baseSale.crypto || 'BTC',
      amount: typeof baseSale.amount === 'number' ? baseSale.amount : 0.5,
      unitPrice: typeof baseSale.unitPrice === 'number' ? baseSale.unitPrice : 50000000,
      totalValue: typeof baseSale.totalValue === 'number' ? baseSale.totalValue : 25000000,
      fee: typeof baseSale.fee === 'number' ? baseSale.fee : 50000,
      date: baseSale.date || new Date().toISOString(),
      customPrice: baseSale.customPrice ?? null,
    }
  }, [parsedData.sale])

  const allocations = useMemo(() => {
    const baseAllocations = parsedData.allocations || mockAllocations
    if (!baseAllocations || baseAllocations.length === 0) {
      return mockAllocations
    }
    return baseAllocations.map((alloc: any) => ({
      sourceOperation: {
        id: alloc.sourceOperation?.id || 'op-1',
        sessionId: alloc.sourceOperation?.sessionId || 'demo',
        type: alloc.sourceOperation?.type || 'BUY',
        crypto: alloc.sourceOperation?.crypto || 'BTC',
        amount: typeof alloc.sourceOperation?.amount === 'number' ? alloc.sourceOperation.amount : 0.3,
        unitPrice: typeof alloc.sourceOperation?.unitPrice === 'number' ? alloc.sourceOperation.unitPrice : 45000000,
        totalValue: typeof alloc.sourceOperation?.totalValue === 'number' ? alloc.sourceOperation.totalValue : 13500000,
        fee: typeof alloc.sourceOperation?.fee === 'number' ? alloc.sourceOperation.fee : 0,
        date: alloc.sourceOperation?.date || new Date().toISOString(),
        customPrice: alloc.sourceOperation?.customPrice ?? null,
      },
      allocatedAmount: typeof alloc.allocatedAmount === 'number' ? alloc.allocatedAmount : 0.3,
      proportion: typeof alloc.proportion === 'number' ? alloc.proportion : 0.6,
      costBasis: typeof alloc.costBasis === 'number' ? alloc.costBasis : 13500000,
      profit: typeof alloc.profit === 'number' ? alloc.profit : 1500000,
    }))
  }, [parsedData.allocations])

  const method: AccountingMethod = (parsedData.method === 'FIFO' || parsedData.method === 'LIFO' || parsedData.method === 'CPP')
    ? parsedData.method
    : 'FIFO'

  const totals = {
    cost: typeof parsedData.totals?.cost === 'number' ? parsedData.totals.cost : 22900000,
    profit: typeof parsedData.totals?.profit === 'number' ? parsedData.totals.profit : 2100000,
  }

  return (
    <AllocationDetail
      sale={sale}
      allocations={allocations}
      method={method}
      totals={totals}
    />
  )
}

export const allocationDetailStory: ComponentStory = {
  meta: {
    name: 'AllocationDetail',
    description: 'Detalle de asignaciones de costos para ventas',
    category: 'Cards',
  },
  component: AllocationDetailWrapper,
  defaultProps: {
    sale: { ...mockSale },
    allocations: mockAllocations.map(a => ({ ...a })),
    method: 'FIFO' as const,
    totals: { cost: 22900000, profit: 2100000 },
    dataJson: JSON.stringify(defaultData, null, 2),
  },
  controls: {
    method: { type: 'enum', label: 'Método', options: ['FIFO', 'LIFO', 'CPP'], defaultValue: 'FIFO' },
    dataJson: {
      type: 'object',
      label: 'Data JSON (reemplaza toda la data)',
      optional: true,
      defaultValue: JSON.stringify(defaultData, null, 2),
    },
  },
  stories: [
    { name: 'FIFO', props: { method: 'FIFO' } },
    { name: 'LIFO', props: { method: 'LIFO' } },
    { name: 'CPP', props: { method: 'CPP' } },
  ],
}
