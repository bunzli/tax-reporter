import { Hono } from 'hono'
import { prisma } from '../lib/prisma.js'

export const salesRouter = new Hono()

// Get allocations for a specific sale
salesRouter.get('/:id/allocations', async (c) => {
  const saleId = c.req.param('id')
  const method = c.req.query('method') // Optional: filter by method

  const sale = await prisma.operation.findUnique({
    where: { id: saleId },
  })

  if (!sale) {
    return c.json({ error: 'Sale not found' }, 404)
  }

  if (sale.type !== 'SELL') {
    return c.json({ error: 'Operation is not a sale' }, 400)
  }

  const whereClause: { saleOperationId: string; method?: string } = {
    saleOperationId: saleId,
  }

  if (method && ['LIFO', 'FIFO', 'CPP'].includes(method)) {
    whereClause.method = method
  }

  const allocations = await prisma.saleAllocation.findMany({
    where: whereClause,
    include: {
      sourceOperation: true,
    },
    orderBy: [
      { method: 'asc' },
      { sourceOperation: { date: 'asc' } },
    ],
  })

  // Group by method
  const grouped = {
    LIFO: allocations.filter(a => a.method === 'LIFO'),
    FIFO: allocations.filter(a => a.method === 'FIFO'),
    CPP: allocations.filter(a => a.method === 'CPP'),
  }

  const totals = {
    LIFO: {
      cost: grouped.LIFO.reduce((sum, a) => sum + a.costBasis, 0),
      profit: grouped.LIFO.reduce((sum, a) => sum + a.profit, 0),
    },
    FIFO: {
      cost: grouped.FIFO.reduce((sum, a) => sum + a.costBasis, 0),
      profit: grouped.FIFO.reduce((sum, a) => sum + a.profit, 0),
    },
    CPP: {
      cost: grouped.CPP.reduce((sum, a) => sum + a.costBasis, 0),
      profit: grouped.CPP.reduce((sum, a) => sum + a.profit, 0),
    },
  }

  return c.json({
    sale,
    allocations: grouped,
    totals,
  })
})
