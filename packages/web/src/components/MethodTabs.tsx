import { useState } from 'react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { AccountingMethod } from '@/types'

interface MethodTabsProps {
  value: AccountingMethod
  onChange: (value: AccountingMethod) => void
  className?: string
}

const methods: { value: AccountingMethod; label: string; description: string }[] = [
  { 
    value: 'FIFO', 
    label: 'FIFO',
    description: 'First In, First Out - Las primeras criptos compradas son las primeras en venderse'
  },
  { 
    value: 'LIFO', 
    label: 'LIFO',
    description: 'Last In, First Out - Las últimas criptos compradas son las primeras en venderse'
  },
  { 
    value: 'CPP', 
    label: 'CPP',
    description: 'Costo Promedio Ponderado - El costo se calcula como promedio de todas las compras'
  },
]

export function MethodTabs({ value, onChange, className }: MethodTabsProps) {
  return (
    <TooltipProvider>
      <Tabs 
        value={value} 
        onValueChange={(v) => onChange(v as AccountingMethod)}
        className={className}
      >
        <TabsList className="grid w-full grid-cols-3 h-11 bg-muted/30 p-1 gap-1 rounded-lg">
          {methods.map((method) => {
            const isActive = value === method.value
            return (
              <Tooltip key={method.value}>
                <TooltipTrigger asChild>
                  <TabsTrigger 
                    value={method.value}
                    className={cn(
                      "text-sm font-semibold transition-all duration-200 rounded-md flex-1",
                      // Aplicar clases activas directamente basándose en el valor
                      isActive && "bg-primary text-primary-foreground shadow-lg font-bold scale-[1.02]",
                      !isActive && "bg-transparent text-muted-foreground/50 hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    {method.label}
                  </TabsTrigger>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-xs">
                  <p className="font-medium mb-1">{method.label}</p>
                  <p className="text-xs text-muted-foreground">{method.description}</p>
                </TooltipContent>
              </Tooltip>
            )
          })}
        </TabsList>
      </Tabs>
    </TooltipProvider>
  )
}

// Demo component
MethodTabs.Demo = function MethodTabsDemo() {
  const [method, setMethod] = useState<AccountingMethod>('FIFO')

  return (
    <div className="p-8 max-w-md mx-auto space-y-4">
      <MethodTabs value={method} onChange={setMethod} />
      <p className="text-sm text-muted-foreground text-center">
        Método seleccionado: <strong>{method}</strong>
      </p>
    </div>
  )
}
