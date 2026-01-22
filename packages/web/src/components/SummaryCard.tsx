import { cn, formatCurrency } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, TrendingDown, DollarSign, Receipt } from 'lucide-react'
import type { AccountingMethod } from '@/types'

interface SummaryCardProps {
  title: string
  value: number
  subtitle?: string
  type?: 'neutral' | 'profit' | 'loss' | 'sales'
  icon?: 'dollar' | 'trending-up' | 'trending-down' | 'receipt'
  method?: AccountingMethod
  className?: string
}

const iconMap = {
  'dollar': DollarSign,
  'trending-up': TrendingUp,
  'trending-down': TrendingDown,
  'receipt': Receipt,
}

export function SummaryCard({
  title,
  value,
  subtitle,
  type = 'neutral',
  icon = 'dollar',
  method,
  className,
}: SummaryCardProps) {
  const Icon = iconMap[icon]
  
  return (
    <Card className={cn(
      'relative overflow-hidden transition-all hover:shadow-md',
      className
    )}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
          {method && (
            <span className="ml-1 text-xs opacity-70">({method})</span>
          )}
        </CardTitle>
        <div className={cn(
          'flex h-8 w-8 items-center justify-center rounded-lg',
          type === 'profit' && 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
          type === 'loss' && 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
          type === 'sales' && 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
          type === 'neutral' && 'bg-muted text-muted-foreground'
        )}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn(
          'text-2xl font-bold font-mono',
          type === 'profit' && 'text-green-600 dark:text-green-400',
          type === 'loss' && 'text-red-600 dark:text-red-400'
        )}>
          {type === 'profit' && value > 0 && '+'}
          {type === 'loss' && value < 0 && '-'}
          {formatCurrency(Math.abs(value))}
        </div>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-1">
            {subtitle}
          </p>
        )}
      </CardContent>
      
      {/* Decorative gradient */}
      <div className={cn(
        'absolute inset-x-0 bottom-0 h-1',
        type === 'profit' && 'bg-gradient-to-r from-green-400 to-green-600',
        type === 'loss' && 'bg-gradient-to-r from-red-400 to-red-600',
        type === 'sales' && 'bg-gradient-to-r from-blue-400 to-blue-600',
        type === 'neutral' && 'bg-gradient-to-r from-primary/40 to-primary'
      )} />
    </Card>
  )
}

// Demo component
SummaryCard.Demo = function SummaryCardDemo() {
  return (
    <div className="p-8 max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <SummaryCard
        title="Total Ventas"
        value={45000000}
        subtitle="15 operaciones"
        type="sales"
        icon="receipt"
      />
      <SummaryCard
        title="Costo Total"
        value={38000000}
        subtitle="Costo de adquisición"
        type="neutral"
        icon="dollar"
        method="FIFO"
      />
      <SummaryCard
        title="Utilidad"
        value={7000000}
        subtitle="Ganancia neta"
        type="profit"
        icon="trending-up"
        method="FIFO"
      />
      <SummaryCard
        title="Pérdida"
        value={-1500000}
        subtitle="En algunas operaciones"
        type="loss"
        icon="trending-down"
        method="LIFO"
      />
    </div>
  )
}
