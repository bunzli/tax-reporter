import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { MethodTabs } from '@/components/MethodTabs'
import { AllocationDetail } from '@/components/AllocationDetail'
import { SummaryCard } from '@/components/SummaryCard'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useSessionStore } from '@/stores/session-store'
import { api } from '@/lib/api'
import { formatCurrency, formatCrypto, formatDate } from '@/lib/utils'
import { ArrowLeft, AlertCircle, ArrowUp, ArrowDown } from 'lucide-react'
import type { Operation, AccountingMethod } from '@/types'

export function SalesPage() {
  const navigate = useNavigate()
  const { sessionId, sales, selectedMethod, setSelectedMethod, isLoading } = useSessionStore()
  
  const [selectedSale, setSelectedSale] = useState<string | null>(null)
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [allocationData, setAllocationData] = useState<{
    sale: Operation
    allocations: Record<AccountingMethod, Array<{
      sourceOperation: Operation
      allocatedAmount: number
      proportion: number
      costBasis: number
      profit: number
    }>>
    totals: Record<AccountingMethod, { cost: number; profit: number }>
  } | null>(null)
  const [loadingAllocations, setLoadingAllocations] = useState(false)

  // Sort sales by date
  const sortedSales = useMemo(() => {
    return [...sales].sort((a, b) => {
      const dateA = new Date(a.date).getTime()
      const dateB = new Date(b.date).getTime()
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB
    })
  }, [sales, sortOrder])

  // Redirect if no session
  useEffect(() => {
    if (!sessionId) {
      navigate('/')
    }
  }, [sessionId, navigate])

  const handleSaleClick = async (saleId: string) => {
    setSelectedSale(saleId)
    setLoadingAllocations(true)
    
    try {
      const data = await api.getSaleAllocations(saleId)
      setAllocationData(data)
    } catch (error) {
      console.error('Failed to load allocations:', error)
    } finally {
      setLoadingAllocations(false)
    }
  }

  const closeDialog = () => {
    setSelectedSale(null)
    setAllocationData(null)
  }

  // Calculate summary totals
  const totals = sales.reduce(
    (acc, sale) => {
      acc.totalValue += sale.totalValue
      acc.cost += sale.totals[selectedMethod].cost
      acc.profit += sale.totals[selectedMethod].profit
      return acc
    },
    { totalValue: 0, cost: 0, profit: 0 }
  )

  if (!sessionId) {
    return null
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            className="mb-2 -ml-2"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Volver
          </Button>
          <h1 className="text-2xl font-bold tracking-tight">Mis Ventas</h1>
          <p className="text-muted-foreground">
            {sales.length} operaciones de venta
          </p>
        </div>
        
        <MethodTabs
          value={selectedMethod}
          onChange={setSelectedMethod}
          className="w-full sm:w-auto"
        />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard
          title="Total Ventas"
          value={totals.totalValue}
          subtitle={`${sales.length} operaciones`}
          type="sales"
          icon="receipt"
        />
        <SummaryCard
          title="Costo Total"
          value={totals.cost}
          subtitle="Costo de adquisición"
          type="neutral"
          icon="dollar"
          method={selectedMethod}
        />
        <SummaryCard
          title="Utilidad Total"
          value={totals.profit}
          subtitle={totals.profit >= 0 ? 'Ganancia neta' : 'Pérdida neta'}
          type={totals.profit >= 0 ? 'profit' : 'loss'}
          icon={totals.profit >= 0 ? 'trending-up' : 'trending-down'}
          method={selectedMethod}
        />
      </div>

      {/* Sales Table */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : sales.length === 0 ? (
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No hay ventas</h3>
          <p className="text-muted-foreground mt-1">
            No se encontraron operaciones de venta en los datos cargados
          </p>
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th 
                    className="text-left py-3 px-4 text-sm font-medium text-muted-foreground cursor-pointer hover:text-foreground transition-colors select-none"
                    onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                  >
                    <span className="inline-flex items-center gap-1">
                      Fecha
                      {sortOrder === 'desc' ? (
                        <ArrowDown className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowUp className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Crypto</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Cantidad</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Precio Unit.</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Total</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Costo</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Utilidad</th>
                  <th className="text-center py-3 px-4 text-sm font-medium text-muted-foreground">Estado</th>
                </tr>
              </thead>
              <tbody>
                {sortedSales.map((sale) => {
                  const profit = sale.totals[selectedMethod].profit
                  const cost = sale.totals[selectedMethod].cost
                  const hasProfit = profit >= 0
                  
                  return (
                    <tr 
                      key={sale.id}
                      onClick={() => handleSaleClick(sale.id)}
                      className="border-b last:border-b-0 hover:bg-muted/50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4 text-sm">{formatDate(sale.date)}</td>
                      <td className="py-3 px-4">
                        <Badge variant="outline" className="font-mono text-xs">
                          {sale.crypto}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm font-mono text-right">
                        {formatCrypto(sale.amount, sale.crypto)}
                      </td>
                      <td className="py-3 px-4 text-sm font-mono text-right text-gray-400 dark:text-gray-500">
                        {formatCurrency(sale.unitPrice)}
                      </td>
                      <td className="py-3 px-4 text-sm font-mono text-right font-medium">
                        {formatCurrency(sale.totalValue)}
                      </td>
                      <td className="py-3 px-4 text-sm font-mono text-right text-red-600 dark:text-red-400">
                        {formatCurrency(cost)}
                      </td>
                      <td className={`py-3 px-4 text-sm font-mono text-right font-semibold ${
                        hasProfit 
                          ? 'text-green-600 dark:text-green-400' 
                          : 'text-red-600 dark:text-red-400'
                      }`}>
                        {hasProfit ? '+' : '-'}{formatCurrency(Math.abs(profit))}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <Badge variant={hasProfit ? 'profit' : 'loss'}>
                          {hasProfit ? 'Ganancia' : 'Pérdida'}
                        </Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Allocation Detail Dialog */}
      <Dialog open={!!selectedSale} onOpenChange={() => closeDialog()}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalle de la Venta</DialogTitle>
          </DialogHeader>
          
          {loadingAllocations ? (
            <div className="space-y-3 py-4">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : allocationData ? (
            <div className="space-y-4">
              <MethodTabs
                value={selectedMethod}
                onChange={setSelectedMethod}
              />
              <AllocationDetail
                sale={allocationData.sale}
                allocations={allocationData.allocations[selectedMethod]}
                method={selectedMethod}
                totals={allocationData.totals[selectedMethod]}
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
