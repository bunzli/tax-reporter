import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { OperationCard } from '@/components/OperationCard'
import { MethodTabs } from '@/components/MethodTabs'
import { EditablePrice } from '@/components/EditablePrice'
import { SummaryCard } from '@/components/SummaryCard'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useSessionStore } from '@/stores/session-store'
import { api } from '@/lib/api'
import { ArrowLeft, AlertCircle, ArrowRight } from 'lucide-react'
import { cn, formatCrypto, formatDate, formatCurrency, formatPercent } from '@/lib/utils'
import type { Operation, AccountingMethod } from '@/types'

export function AcquisitionsPage() {
  const navigate = useNavigate()
  const { 
    sessionId, 
    acquisitions, 
    selectedMethod, 
    setSelectedMethod, 
    isLoading,
    updateDepositPrice 
  } = useSessionStore()
  
  const [selectedAcquisition, setSelectedAcquisition] = useState<string | null>(null)
  const [usageData, setUsageData] = useState<{
    acquisition: Operation
    allocations: Record<AccountingMethod, Array<{
      saleOperation: Operation
      allocatedAmount: number
      proportion: number
    }>>
    remaining: Record<AccountingMethod, number>
  } | null>(null)
  const [loadingUsage, setLoadingUsage] = useState(false)
  const [filter, setFilter] = useState<'all' | 'BUY' | 'DEPOSIT'>('all')

  // Redirect if no session
  useEffect(() => {
    if (!sessionId) {
      navigate('/')
    }
  }, [sessionId, navigate])

  const handleAcquisitionClick = async (acquisitionId: string) => {
    setSelectedAcquisition(acquisitionId)
    setLoadingUsage(true)
    
    try {
      const data = await api.getAcquisitionAllocations(acquisitionId)
      setUsageData(data)
    } catch (error) {
      console.error('Failed to load usage:', error)
    } finally {
      setLoadingUsage(false)
    }
  }

  const closeDialog = () => {
    setSelectedAcquisition(null)
    setUsageData(null)
  }

  const handlePriceUpdate = async (operationId: string, newPrice: number) => {
    await updateDepositPrice(operationId, newPrice)
    // Reload usage data if dialog is open
    if (selectedAcquisition === operationId) {
      const data = await api.getAcquisitionAllocations(operationId)
      setUsageData(data)
    }
  }

  // Filter acquisitions
  const filteredAcquisitions = acquisitions.filter(
    (a) => filter === 'all' || a.type === filter
  )

  // Calculate summary
  const buys = acquisitions.filter((a) => a.type === 'BUY')
  const deposits = acquisitions.filter((a) => a.type === 'DEPOSIT')
  const totalValue = acquisitions.reduce((sum, a) => sum + a.totalValue, 0)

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
          <h1 className="text-2xl font-bold tracking-tight">Compras y Abonos</h1>
          <p className="text-muted-foreground">
            {acquisitions.length} operaciones de adquisición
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
          title="Total Invertido"
          value={totalValue}
          subtitle={`${acquisitions.length} operaciones`}
          type="neutral"
          icon="dollar"
        />
        <SummaryCard
          title="Compras"
          value={buys.reduce((sum, b) => sum + b.totalValue, 0)}
          subtitle={`${buys.length} operaciones`}
          type="sales"
          icon="trending-up"
        />
        <SummaryCard
          title="Abonos"
          value={deposits.reduce((sum, d) => sum + d.totalValue, 0)}
          subtitle={`${deposits.length} operaciones`}
          type="neutral"
          icon="receipt"
        />
      </div>

      {/* Filter Tabs */}
      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <TabsList>
          <TabsTrigger value="all">
            Todos ({acquisitions.length})
          </TabsTrigger>
          <TabsTrigger value="BUY">
            Compras ({buys.length})
          </TabsTrigger>
          <TabsTrigger value="DEPOSIT">
            Abonos ({deposits.length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Acquisitions List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : filteredAcquisitions.length === 0 ? (
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No hay operaciones</h3>
          <p className="text-muted-foreground mt-1">
            No se encontraron operaciones de este tipo
          </p>
        </div>
      ) : (
        <div className="space-y-3 animate-stagger">
          {filteredAcquisitions.map((acquisition) => (
            <OperationCard
              key={acquisition.id}
              operation={acquisition}
              type={acquisition.type as 'BUY' | 'DEPOSIT'}
              onClick={() => handleAcquisitionClick(acquisition.id)}
            />
          ))}
        </div>
      )}

      {/* Usage Detail Dialog */}
      <Dialog open={!!selectedAcquisition} onOpenChange={() => closeDialog()}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Detalle de {usageData?.acquisition.type === 'DEPOSIT' ? 'Abono' : 'Compra'}
            </DialogTitle>
          </DialogHeader>
          
          {loadingUsage ? (
            <div className="space-y-3 py-4">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : usageData ? (
            <div className="space-y-4">
              {/* Acquisition info */}
              <Card className="p-4 bg-muted/30">
                <div className="flex flex-col sm:flex-row justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {formatCrypto(usageData.acquisition.amount, usageData.acquisition.crypto)} adquiridos el {formatDate(usageData.acquisition.date)}
                    </p>
                    <p className="font-semibold text-lg">
                      Total: {formatCurrency(usageData.acquisition.totalValue)}
                    </p>
                  </div>
                  
                  {/* Editable price for deposits */}
                  {usageData.acquisition.type === 'DEPOSIT' && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Precio unitario:</p>
                      <EditablePrice
                        value={usageData.acquisition.customPrice ?? usageData.acquisition.unitPrice}
                        originalValue={usageData.acquisition.unitPrice}
                        onSave={(price) => handlePriceUpdate(usageData.acquisition.id, price)}
                      />
                    </div>
                  )}
                </div>
              </Card>

              {/* Method tabs and remaining */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <MethodTabs
                  value={selectedMethod}
                  onChange={setSelectedMethod}
                />
                <div className="text-sm">
                  <span className="text-muted-foreground">Restante ({selectedMethod}): </span>
                  <span className="font-mono font-medium">
                    {formatCrypto(usageData.remaining[selectedMethod], usageData.acquisition.crypto)}
                  </span>
                </div>
              </div>

              {/* Usage list */}
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-muted-foreground">
                  Usado en {usageData.allocations[selectedMethod].length} ventas
                </h4>
                
                {usageData.allocations[selectedMethod].length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">
                    Esta adquisición no ha sido usada en ninguna venta aún
                  </p>
                ) : (
                  <div className="space-y-2">
                    {usageData.allocations[selectedMethod].map((usage, index) => (
                      <Card key={index} className="p-3 transition-colors hover:bg-muted/30">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                Venta
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                {formatDate(usage.saleOperation.date)}
                              </span>
                            </div>
                            <p className="font-mono text-sm mt-1">
                              {formatCrypto(usage.saleOperation.amount, usage.saleOperation.crypto)}
                              <span className="text-muted-foreground mx-1">@</span>
                              {formatCurrency(usage.saleOperation.unitPrice)}
                            </p>
                          </div>
                          
                          <ArrowRight className="hidden sm:block h-4 w-4 text-muted-foreground" />
                          
                          <div className="flex items-center gap-4 text-right">
                            <div>
                              <p className="text-xs text-muted-foreground">Cantidad</p>
                              <p className="font-mono text-sm">
                                {formatCrypto(usage.allocatedAmount, usageData.acquisition.crypto)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
