import { cn, formatCurrency, formatCrypto, formatDate } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Operation, AccountingMethod } from '@/types'

interface Allocation {
  sourceOperation: Operation
  allocatedAmount: number
  proportion: number
  costBasis: number
  profit: number
}

interface AllocationDetailProps {
  sale: Operation
  allocations: Allocation[]
  method: AccountingMethod
  totals: {
    cost: number
    profit: number
  }
  className?: string
}

export function AllocationDetail({
  sale,
  allocations,
  method,
  totals,
  className,
}: AllocationDetailProps) {
  const hasProfit = totals.profit >= 0

  return (
    <div className={cn('space-y-4', className)}>
      {/* Información de la venta */}
      <Card className="p-4 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
        <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-3">
          Información de la Venta
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
          <div>
            <span className="text-muted-foreground block text-xs mb-1">Fecha</span>
            <span className="font-medium">{formatDate(sale.date)}</span>
          </div>
          <div>
            <span className="text-muted-foreground block text-xs mb-1">Moneda</span>
            <Badge variant="outline" className="font-mono text-xs">
              {sale.crypto}
            </Badge>
          </div>
          <div>
            <span className="text-muted-foreground block text-xs mb-1">Cantidad</span>
            <span className="font-mono font-medium">{formatCrypto(sale.amount, sale.crypto)}</span>
          </div>
          <div>
            <span className="text-muted-foreground block text-xs mb-1">Precio Unitario</span>
            <span className="font-mono font-medium">{formatCurrency(sale.unitPrice)}</span>
          </div>
          <div>
            <span className="text-muted-foreground block text-xs mb-1">Total</span>
            <span className="font-mono font-semibold">{formatCurrency(sale.totalValue)}</span>
          </div>
        </div>
      </Card>

      {/* Allocations list */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-muted-foreground">
          Origen del costo ({allocations.length} operaciones)
        </h4>
        
        <div className="space-y-3">
          {allocations.map((allocation, index) => (
            <AllocationRow 
              key={`${allocation.sourceOperation.id}-${index}`}
              allocation={allocation}
              sale={sale}
            />
          ))}
        </div>
      </div>

      {/* Summary - Resultado completo */}
      <Card className="p-4 bg-muted/30 border-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Venta</span>
            <span className="font-mono font-semibold">{formatCurrency(sale.totalValue)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Costo ({method})</span>
            <span className="font-mono text-red-600 dark:text-red-400">{formatCurrency(totals.cost)}</span>
          </div>
          <div className="border-t pt-2 mt-2 flex items-center justify-between">
            <span className="text-sm font-medium">Utilidad</span>
            <span className={cn(
              'font-mono font-semibold text-lg',
              hasProfit ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
            )}>
              {hasProfit ? '+' : '-'}{formatCurrency(Math.abs(totals.profit))}
            </span>
          </div>
        </div>
      </Card>
    </div>
  )
}

function AllocationRow({ 
  allocation, 
  sale 
}: { 
  allocation: Allocation
  sale: Operation 
}) {
  const source = allocation.sourceOperation
  const isDeposit = source.type === 'DEPOSIT'
  const unitPrice = source.customPrice ?? source.unitPrice

  return (
    <Card className="p-0 transition-colors hover:bg-muted/30 overflow-hidden">
      {/* Data original de la operación */}
      <div className="p-4 border-b border-dashed bg-gray-50 dark:bg-gray-900/50">
        <div className="flex items-center gap-2 mb-3">
          <Badge variant={isDeposit ? 'secondary' : 'outline'} className="text-xs">
            {isDeposit ? 'Abono' : 'Compra'}
          </Badge>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
          <div>
            <span className="text-muted-foreground block text-xs mb-1">Fecha</span>
            <span className="font-medium">{formatDate(source.date)}</span>
          </div>
          <div>
            <span className="text-muted-foreground block text-xs mb-1">Moneda</span>
            <Badge variant="outline" className="font-mono text-xs">
              {source.crypto}
            </Badge>
          </div>
          <div>
            <span className="text-muted-foreground block text-xs mb-1">Cantidad</span>
            <span className="font-mono font-medium">{formatCrypto(source.amount, sale.crypto)}</span>
          </div>
          <div>
            <span className="text-muted-foreground block text-xs mb-1">Precio Unitario</span>
            <span className="font-mono font-medium">{formatCurrency(unitPrice)}</span>
          </div>
          <div>
            <span className="text-muted-foreground block text-xs mb-1">Total</span>
            <span className="font-mono font-semibold">{formatCurrency(source.totalValue)}</span>
          </div>
        </div>
      </div>

      {/* Data usada para el cálculo del costo */}
      <div className="p-4 bg-red-50 dark:bg-red-950/20 border-t border-red-200 dark:border-red-800">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-medium text-red-700 dark:text-red-400">
            Cálculo del costo
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-mono font-medium">
            {formatCrypto(allocation.allocatedAmount, sale.crypto)}
          </span>
          <span className="text-muted-foreground">×</span>
          <span className="font-mono font-medium">
            {formatCurrency(unitPrice)}
          </span>
          <span className="text-muted-foreground">=</span>
          <span className="font-mono font-semibold text-red-700 dark:text-red-400">
            {formatCurrency(allocation.costBasis)}
          </span>
        </div>
      </div>
    </Card>
  )
}

// Demo component
AllocationDetail.Demo = function AllocationDetailDemo() {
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

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <AllocationDetail
        sale={mockSale}
        allocations={mockAllocations}
        method="FIFO"
        totals={{ cost: 22900000, profit: 2100000 }}
      />
    </div>
  )
}
