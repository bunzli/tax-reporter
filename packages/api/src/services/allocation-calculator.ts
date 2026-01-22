import { prisma } from '../lib/prisma.js'
import type { AccountingMethod } from '../types/index.js'

interface SourceWithRemaining {
  id: string
  date: Date
  crypto: string
  amount: number
  unitPrice: number
  remaining: number
}

/**
 * Calculates all allocations for a session using LIFO, FIFO, and CPP methods
 */
export async function calculateAllAllocations(sessionId: string): Promise<void> {
  // Delete existing allocations for this session
  await prisma.saleAllocation.deleteMany({
    where: {
      saleOperation: { sessionId },
    },
  })

  // Get all operations for this session
  const operations = await prisma.operation.findMany({
    where: { sessionId },
    orderBy: { date: 'asc' },
  })

  // Group by crypto
  const cryptos = [...new Set(operations.map(op => op.crypto))]

  for (const crypto of cryptos) {
    const cryptoOps = operations.filter(op => op.crypto === crypto)
    
    // Calculate for each method
    await calculateMethod(cryptoOps, 'FIFO')
    await calculateMethod(cryptoOps, 'LIFO')
    await calculateCPP(cryptoOps)
  }
}

/**
 * FIFO: First In, First Out
 * LIFO: Last In, First Out
 */
async function calculateMethod(
  operations: typeof prisma.operation.$inferSelect[],
  method: 'FIFO' | 'LIFO'
): Promise<void> {
  const sources = operations
    .filter(op => op.type === 'BUY' || op.type === 'DEPOSIT')
    .map(op => ({
      id: op.id,
      date: op.date,
      crypto: op.crypto,
      amount: op.amount,
      unitPrice: op.customPrice ?? op.unitPrice,
      remaining: op.amount,
    }))

  // Sort sources by date
  // FIFO: oldest first (ascending)
  // LIFO: newest first (descending)
  if (method === 'FIFO') {
    sources.sort((a, b) => a.date.getTime() - b.date.getTime())
  } else {
    sources.sort((a, b) => b.date.getTime() - a.date.getTime())
  }

  const sales = operations.filter(op => op.type === 'SELL')

  const allocationsToCreate: {
    saleOperationId: string
    sourceOperationId: string
    method: string
    allocatedAmount: number
    proportion: number
    costBasis: number
    profit: number
  }[] = []

  for (const sale of sales) {
    let remainingToSell = sale.amount
    
    // Reset source remaining for each method calculation
    // This is needed because LIFO and FIFO are calculated independently
    const sourcesForSale = sources
      .filter(s => s.date <= sale.date) // Only use sources before the sale
      .map(s => ({ ...s }))

    // Recalculate remaining based on previous sales
    const previousSales = sales.filter(s => s.date < sale.date || (s.date === sale.date && s.id < sale.id))
    
    for (const prevSale of previousSales) {
      let prevRemaining = prevSale.amount
      for (const source of sourcesForSale) {
        if (source.date > prevSale.date) continue
        if (prevRemaining <= 0) break
        
        const toAllocate = Math.min(source.remaining, prevRemaining)
        source.remaining -= toAllocate
        prevRemaining -= toAllocate
      }
    }

    // Now allocate for current sale
    for (const source of sourcesForSale) {
      if (remainingToSell <= 0) break
      if (source.remaining <= 0) continue

      const allocatedAmount = Math.min(source.remaining, remainingToSell)
      const proportion = allocatedAmount / source.amount
      const costBasis = allocatedAmount * source.unitPrice
      const saleValue = allocatedAmount * sale.unitPrice
      const profit = saleValue - costBasis

      allocationsToCreate.push({
        saleOperationId: sale.id,
        sourceOperationId: source.id,
        method,
        allocatedAmount,
        proportion,
        costBasis,
        profit,
      })

      source.remaining -= allocatedAmount
      remainingToSell -= allocatedAmount
    }
  }

  // Batch insert allocations
  if (allocationsToCreate.length > 0) {
    await prisma.saleAllocation.createMany({
      data: allocationsToCreate,
    })
  }
}

/**
 * CPP: Costo Promedio Ponderado (Weighted Average Cost)
 * The cost is the weighted average of all acquisitions up to the sale date
 */
async function calculateCPP(
  operations: typeof prisma.operation.$inferSelect[]
): Promise<void> {
  const allocationsToCreate: {
    saleOperationId: string
    sourceOperationId: string
    method: string
    allocatedAmount: number
    proportion: number
    costBasis: number
    profit: number
  }[] = []

  const sales = operations.filter(op => op.type === 'SELL')

  for (const sale of sales) {
    // Get all sources before this sale
    const sources = operations
      .filter(op => (op.type === 'BUY' || op.type === 'DEPOSIT') && op.date <= sale.date)
    
    if (sources.length === 0) continue

    // Calculate weighted average cost
    const totalAmount = sources.reduce((sum, s) => sum + s.amount, 0)
    const totalCost = sources.reduce((sum, s) => sum + ((s.customPrice ?? s.unitPrice) * s.amount), 0)
    const averageCost = totalCost / totalAmount

    // Calculate total cost basis for this sale
    const costBasis = sale.amount * averageCost
    const profit = sale.totalValue - costBasis

    // Distribute the allocation proportionally across all sources
    for (const source of sources) {
      const sourcePrice = source.customPrice ?? source.unitPrice
      const sourceProportion = source.amount / totalAmount
      const allocatedAmount = sale.amount * sourceProportion
      const allocationCost = allocatedAmount * averageCost
      const allocationProfit = (allocatedAmount * sale.unitPrice) - allocationCost

      allocationsToCreate.push({
        saleOperationId: sale.id,
        sourceOperationId: source.id,
        method: 'CPP',
        allocatedAmount,
        proportion: sourceProportion,
        costBasis: allocationCost,
        profit: allocationProfit,
      })
    }
  }

  // Batch insert allocations
  if (allocationsToCreate.length > 0) {
    await prisma.saleAllocation.createMany({
      data: allocationsToCreate,
    })
  }
}
