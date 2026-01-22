import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { cn, formatCurrency } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

interface ProfitBadgeProps {
  value: number
  showIcon?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function ProfitBadge({
  value,
  showIcon = true,
  size = 'md',
  className,
}: ProfitBadgeProps) {
  const isProfit = value > 0
  const isLoss = value < 0
  const isNeutral = value === 0

  const Icon = isProfit ? TrendingUp : isLoss ? TrendingDown : Minus

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  }

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  }

  return (
    <Badge
      variant={isProfit ? 'profit' : isLoss ? 'loss' : 'outline'}
      className={cn(
        'font-mono font-semibold gap-1',
        sizeClasses[size],
        className
      )}
    >
      {showIcon && <Icon className={iconSizes[size]} />}
      {isProfit && '+'}
      {formatCurrency(value)}
    </Badge>
  )
}

// Demo component
ProfitBadge.Demo = function ProfitBadgeDemo() {
  return (
    <div className="p-8 max-w-md mx-auto space-y-6">
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Tamaños</h3>
        <div className="flex items-center gap-2 flex-wrap">
          <ProfitBadge value={1500000} size="sm" />
          <ProfitBadge value={1500000} size="md" />
          <ProfitBadge value={1500000} size="lg" />
        </div>
      </div>
      
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Estados</h3>
        <div className="flex items-center gap-2 flex-wrap">
          <ProfitBadge value={2500000} />
          <ProfitBadge value={-1200000} />
          <ProfitBadge value={0} />
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-medium text-muted-foreground">Sin ícono</h3>
        <div className="flex items-center gap-2 flex-wrap">
          <ProfitBadge value={2500000} showIcon={false} />
          <ProfitBadge value={-1200000} showIcon={false} />
        </div>
      </div>
    </div>
  )
}
