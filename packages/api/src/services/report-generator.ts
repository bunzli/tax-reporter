import { prisma } from '../lib/prisma.js'
import { jsPDF } from 'jspdf'
import jspdfAutotable from 'jspdf-autotable'
import type { ReportSummary } from '../types/index.js'

// jspdf-autotable CommonJS compatibility
const autoTable = (jspdfAutotable as unknown as { default: typeof jspdfAutotable }).default || jspdfAutotable

// Format date in UTC to avoid timezone issues
function formatDateUTC(date: Date, pattern: 'short' | 'long' = 'short'): string {
  const day = date.getUTCDate().toString().padStart(2, '0')
  const month = date.getUTCMonth()
  const year = date.getUTCFullYear()
  
  const monthNames = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  
  if (pattern === 'long') {
    const hours = date.getUTCHours().toString().padStart(2, '0')
    const minutes = date.getUTCMinutes().toString().padStart(2, '0')
    return `${day}/${month + 1}/${year} ${hours}:${minutes}`
  }
  
  return `${day}/${String(month + 1).padStart(2, '0')}/${year}`
}

export async function generateReport(
  sessionId: string,
  startDateStr?: string,
  endDateStr?: string
): Promise<ReportSummary> {
  const startDate = startDateStr ? new Date(startDateStr) : new Date(0)
  const endDate = endDateStr ? new Date(endDateStr) : new Date()

  // Get all sales in the period
  const sales = await prisma.operation.findMany({
    where: {
      sessionId,
      type: 'SELL',
      date: {
        gte: startDate,
        lte: endDate,
      },
    },
    include: {
      salesAllocations: true,
    },
    orderBy: { date: 'asc' },
  })

  // Calculate totals
  const totalSalesValue = sales.reduce((sum, s) => sum + s.totalValue, 0)

  const costs = {
    LIFO: 0,
    FIFO: 0,
    CPP: 0,
  }

  const profits = {
    LIFO: 0,
    FIFO: 0,
    CPP: 0,
  }

  // Group by crypto
  const byCryptoMap = new Map<string, {
    crypto: string
    salesCount: number
    salesValue: number
    costs: { LIFO: number; FIFO: number; CPP: number }
    profits: { LIFO: number; FIFO: number; CPP: number }
  }>()

  for (const sale of sales) {
    // Get or create crypto entry
    if (!byCryptoMap.has(sale.crypto)) {
      byCryptoMap.set(sale.crypto, {
        crypto: sale.crypto,
        salesCount: 0,
        salesValue: 0,
        costs: { LIFO: 0, FIFO: 0, CPP: 0 },
        profits: { LIFO: 0, FIFO: 0, CPP: 0 },
      })
    }
    const cryptoEntry = byCryptoMap.get(sale.crypto)!

    cryptoEntry.salesCount++
    cryptoEntry.salesValue += sale.totalValue

    // Sum allocations by method
    for (const allocation of sale.salesAllocations) {
      const method = allocation.method as 'LIFO' | 'FIFO' | 'CPP'
      costs[method] += allocation.costBasis
      profits[method] += allocation.profit
      cryptoEntry.costs[method] += allocation.costBasis
      cryptoEntry.profits[method] += allocation.profit
    }
  }

  return {
    period: {
      start: startDate,
      end: endDate,
    },
    totalSales: sales.length,
    totalSalesValue,
    costs,
    profits,
    byCrypto: Array.from(byCryptoMap.values()),
  }
}

export async function generatePdf(
  sessionId: string,
  startDateStr?: string,
  endDateStr?: string
): Promise<Buffer> {
  const report = await generateReport(sessionId, startDateStr, endDateStr)

  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()

  // Title
  doc.setFontSize(20)
  doc.text('Reporte de Operaciones Cripto', pageWidth / 2, 20, { align: 'center' })

  // Period
  doc.setFontSize(12)
  const periodText = `Período: ${formatDateUTC(report.period.start)} - ${formatDateUTC(report.period.end)}`
  doc.text(periodText, pageWidth / 2, 30, { align: 'center' })

  // Summary
  doc.setFontSize(14)
  doc.text('Resumen General', 14, 45)

  const formatCurrency = (value: number) => 
    new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(value)

  autoTable(doc, {
    startY: 50,
    head: [['Concepto', 'LIFO', 'FIFO', 'CPP']],
    body: [
      ['Total Ventas', formatCurrency(report.totalSalesValue), formatCurrency(report.totalSalesValue), formatCurrency(report.totalSalesValue)],
      ['Costo', formatCurrency(report.costs.LIFO), formatCurrency(report.costs.FIFO), formatCurrency(report.costs.CPP)],
      ['Utilidad', formatCurrency(report.profits.LIFO), formatCurrency(report.profits.FIFO), formatCurrency(report.profits.CPP)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [59, 130, 246] },
  })

  // By crypto table
  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY || 100

  doc.setFontSize(14)
  doc.text('Detalle por Criptomoneda', 14, finalY + 15)

  const cryptoRows = report.byCrypto.map(c => [
    c.crypto,
    c.salesCount.toString(),
    formatCurrency(c.salesValue),
    formatCurrency(c.profits.LIFO),
    formatCurrency(c.profits.FIFO),
    formatCurrency(c.profits.CPP),
  ])

  autoTable(doc, {
    startY: finalY + 20,
    head: [['Cripto', 'Ventas', 'Valor', 'Utilidad LIFO', 'Utilidad FIFO', 'Utilidad CPP']],
    body: cryptoRows,
    theme: 'striped',
    headStyles: { fillColor: [59, 130, 246] },
  })

  // Footer
  const finalY2 = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY || 150
  doc.setFontSize(10)
  doc.setTextColor(128)
  const now = new Date()
  const generatedDate = `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  doc.text(`Generado el ${generatedDate}`, 14, finalY2 + 15)
  doc.text('Buda Tax Reporter', pageWidth - 14, finalY2 + 15, { align: 'right' })

  return Buffer.from(doc.output('arraybuffer'))
}
