import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { DateRangePicker } from '@/components/DateRangePicker'
import { MethodTabs } from '@/components/MethodTabs'
import { SummaryCard } from '@/components/SummaryCard'
import { ProfitBadge } from '@/components/ProfitBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { useSessionStore } from '@/stores/session-store'
import { api } from '@/lib/api'
import { ArrowLeft, Download, AlertCircle, FileText } from 'lucide-react'
import { cn, formatCurrency, formatDate } from '@/lib/utils'
import type { ReportSummary, AccountingMethod } from '@/types'

export function ReportsPage() {
  const navigate = useNavigate()
  const { sessionId, selectedMethod, setSelectedMethod } = useSessionStore()
  
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)
  const [report, setReport] = useState<ReportSummary | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  // Redirect if no session
  useEffect(() => {
    if (!sessionId) {
      navigate('/')
    }
  }, [sessionId, navigate])

  // Load report when dates change
  useEffect(() => {
    if (!sessionId) return

    const loadReport = async () => {
      setIsLoading(true)
      try {
        const data = await api.getReport(
          sessionId,
          startDate?.toISOString(),
          endDate?.toISOString()
        )
        setReport(data)
      } catch (error) {
        console.error('Failed to load report:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadReport()
  }, [sessionId, startDate, endDate])

  const handleDateChange = (start: Date | null, end: Date | null) => {
    setStartDate(start)
    setEndDate(end)
  }

  const handleExportPdf = async () => {
    if (!sessionId) return

    setIsExporting(true)
    try {
      const url = api.getReportPdfUrl(
        sessionId,
        startDate?.toISOString(),
        endDate?.toISOString()
      )
      
      // Open in new tab or trigger download
      window.open(url, '_blank')
    } catch (error) {
      console.error('Failed to export PDF:', error)
    } finally {
      setIsExporting(false)
    }
  }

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
          <h1 className="text-2xl font-bold tracking-tight">Reportes</h1>
          <p className="text-muted-foreground">
            Resumen de ganancias y pérdidas para declaración de impuestos
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <DateRangePicker
                startDate={startDate}
                endDate={endDate}
                onChange={handleDateChange}
              />
              <MethodTabs
                value={selectedMethod}
                onChange={setSelectedMethod}
              />
            </div>
            
            <Button
              onClick={handleExportPdf}
              disabled={isExporting || !report}
            >
              <Download className="h-4 w-4 mr-2" />
              {isExporting ? 'Exportando...' : 'Exportar PDF'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Report Content */}
      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      ) : report ? (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SummaryCard
              title="Total Ventas"
              value={report.totalSalesValue}
              subtitle={`${report.totalSales} operaciones`}
              type="sales"
              icon="receipt"
            />
            <SummaryCard
              title="Costo Total"
              value={report.costs[selectedMethod]}
              subtitle="Costo de adquisición"
              type="neutral"
              icon="dollar"
              method={selectedMethod}
            />
            <SummaryCard
              title="Utilidad Total"
              value={report.profits[selectedMethod]}
              subtitle={report.profits[selectedMethod] >= 0 ? 'Ganancia neta' : 'Pérdida neta'}
              type={report.profits[selectedMethod] >= 0 ? 'profit' : 'loss'}
              icon={report.profits[selectedMethod] >= 0 ? 'trending-up' : 'trending-down'}
              method={selectedMethod}
            />
          </div>

          {/* Comparison by Method */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Comparación por Método Contable
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                        Método
                      </th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                        Costo
                      </th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                        Utilidad
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(['FIFO', 'LIFO', 'CPP'] as const).map((method) => (
                      <tr 
                        key={method} 
                        className={cn(
                          'border-b last:border-0 transition-colors',
                          method === selectedMethod && 'bg-primary/5'
                        )}
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{method}</span>
                            {method === selectedMethod && (
                              <Badge variant="secondary" className="text-xs">
                                Seleccionado
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="text-right py-3 px-4 font-mono">
                          {formatCurrency(report.costs[method])}
                        </td>
                        <td className="text-right py-3 px-4">
                          <ProfitBadge value={report.profits[method]} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* By Crypto */}
          {report.byCrypto.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Detalle por Criptomoneda</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                          Cripto
                        </th>
                        <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                          Ventas
                        </th>
                        <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                          Valor
                        </th>
                        <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                          Costo ({selectedMethod})
                        </th>
                        <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                          Utilidad ({selectedMethod})
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.byCrypto.map((crypto) => (
                        <tr key={crypto.crypto} className="border-b last:border-0">
                          <td className="py-3 px-4">
                            <Badge variant="outline" className="font-mono">
                              {crypto.crypto}
                            </Badge>
                          </td>
                          <td className="text-right py-3 px-4 font-mono">
                            {crypto.salesCount}
                          </td>
                          <td className="text-right py-3 px-4 font-mono">
                            {formatCurrency(crypto.salesValue)}
                          </td>
                          <td className="text-right py-3 px-4 font-mono">
                            {formatCurrency(crypto.costs[selectedMethod])}
                          </td>
                          <td className="text-right py-3 px-4">
                            <ProfitBadge value={crypto.profits[selectedMethod]} size="sm" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Period info */}
          <div className="text-center text-sm text-muted-foreground">
            Período: {formatDate(report.period.start)} - {formatDate(report.period.end)}
          </div>
        </>
      ) : (
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium">No hay datos</h3>
          <p className="text-muted-foreground mt-1">
            Carga un archivo Excel primero para generar reportes
          </p>
        </div>
      )}
    </div>
  )
}
