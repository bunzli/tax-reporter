import { 
  TrendingUp, 
  Banknote, 
  ArrowDownToLine,
  ChevronRight 
} from 'lucide-react'
import { cn, formatCurrency, formatCrypto, formatDate } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Operation, OperationType, AccountingMethod } from '@/types'

interface OperationCardProps {
  operation: Operation
  type: OperationType
  onClick?: () => void
  profit?: number
  cost?: number
  selectedMethod?: AccountingMethod
  showProfit?: boolean
  className?: string
}

const typeConfig = {
  BUY: {
    label: 'Compra',
    icon: TrendingUp,
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
  },
  SELL: {
    label: 'Venta',
    icon: Banknote,
    color: 'text-indigo-600 dark:text-indigo-400',
    bgColor: 'bg-indigo-100 dark:bg-indigo-900/30',
  },
  DEPOSIT: {
    label: 'Abono',
    icon: ArrowDownToLine,
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
  },
}

export function OperationCard({
  operation,
  type,
  onClick,
  profit,
  cost,
  selectedMethod,
  showProfit = false,
  className,
}: OperationCardProps) {
  const config = typeConfig[type]
  const Icon = config.icon
  const hasProfit = profit !== undefined && profit >= 0
  const hasLoss = profit !== undefined && profit < 0

  return (
    <Card
      className={cn(
        'group relative overflow-hidden transition-all duration-200',
        onClick && 'cursor-pointer hover:shadow-md hover:border-primary/30 hover:-translate-y-0.5',
        className
      )}
      onClick={onClick}
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className={cn('rounded-xl p-2.5', config.bgColor)}>
            <Icon className={cn('h-5 w-5', config.color)} />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={cn('font-semibold', config.color)}>
                  {config.label}
                </span>
                <Badge variant="outline" className="font-mono text-xs">
                  {operation.crypto}
                </Badge>
              </div>
              <span className="text-sm text-muted-foreground">
                {formatDate(operation.date)}
              </span>
            </div>

            {/* Amount, Price, Total and Profit in a single line */}
            <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">Cantidad:</span>
                <span className="font-mono font-medium">
                  {formatCrypto(operation.amount, operation.crypto)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">Precio Unit.:</span>
                <span className="font-mono font-medium">
                  {formatCurrency(operation.unitPrice)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">Total:</span>
                <span className="font-mono font-medium">
                  {formatCurrency(operation.totalValue)}
                </span>
              </div>
              {showProfit && type === 'SELL' && cost !== undefined && (
                <div className="flex items-center gap-1.5">
                  <span className="text-muted-foreground">Costo:</span>
                  <span className="font-mono font-medium text-red-600 dark:text-red-400">
                    {formatCurrency(cost)}
                  </span>
                </div>
              )}
              {showProfit && type === 'SELL' && profit !== undefined && (
                <div className="flex items-center gap-1.5">
                  <span className="text-muted-foreground">Utilidad:</span>
                  <span className={cn(
                    'font-mono font-semibold',
                    hasProfit && 'text-green-600 dark:text-green-400',
                    hasLoss && 'text-red-600 dark:text-red-400'
                  )}>
                    {hasLoss ? '-' : '+'}{formatCurrency(Math.abs(profit))}
                  </span>
                </div>
              )}
              {showProfit && type === 'SELL' && profit !== undefined && (
                <Badge variant={hasProfit ? 'profit' : 'loss'}>
                  {hasProfit ? 'Ganancia' : 'Pérdida'}
                </Badge>
              )}
            </div>
          </div>

          {/* Arrow indicator */}
          {onClick && (
            <ChevronRight className="h-5 w-5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          )}
        </div>
      </div>

      {/* Custom price indicator for deposits */}
      {type === 'DEPOSIT' && operation.customPrice && (
        <div className="absolute top-2 right-2">
          <Badge variant="secondary" className="text-xs">
            Precio editado
          </Badge>
        </div>
      )}
    </Card>
  )
}

// Demo component for isolated testing
OperationCard.Demo = function OperationCardDemo() {
  const mockOperations = [
    {
      id: '1',
      sessionId: 'demo',
      type: 'BUY' as const,
      crypto: 'BTC',
      amount: 0.5,
      unitPrice: 45000000,
      totalValue: 22500000,
      fee: 50000,
      date: '2024-01-15T10:30:00Z',
      customPrice: null,
    },
    {
      id: '2',
      sessionId: 'demo',
      type: 'SELL' as const,
      crypto: 'BTC',
      amount: 0.3,
      unitPrice: 48000000,
      totalValue: 14400000,
      fee: 35000,
      date: '2024-03-10T14:00:00Z',
      customPrice: null,
    },
    {
      id: '3',
      sessionId: 'demo',
      type: 'DEPOSIT' as const,
      crypto: 'ETH',
      amount: 2.0,
      unitPrice: 2500000,
      totalValue: 5000000,
      fee: 0,
      date: '2024-02-01T09:00:00Z',
      customPrice: 2600000,
    },
  ]

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-4">
      {mockOperations.map((op) => (
        <OperationCard
          key={op.id}
          operation={op}
          type={op.type}
          onClick={() => console.log('Clicked:', op.id)}
          profit={op.type === 'SELL' ? 1200000 : undefined}
          cost={op.type === 'SELL' ? 13200000 : undefined}
          selectedMethod="FIFO"
          showProfit={op.type === 'SELL'}
        />
      ))}
    </div>
  )
}
