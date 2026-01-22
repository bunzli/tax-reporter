import { Hono } from 'hono'
import { prisma } from '../lib/prisma.js'

export const acquisitionsRouter = new Hono()

// Get usage details for an acquisition (buy or deposit)
acquisitionsRouter.get('/:id/allocations', async (c) => {
  const acquisitionId = c.req.param('id')
  const method = c.req.query('method') // Optional: filter by method

  const acquisition = await prisma.operation.findUnique({
    where: { id: acquisitionId },
  })

  if (!acquisition) {
    return c.json({ error: 'Acquisition not found' }, 404)
  }

  if (acquisition.type === 'SELL') {
    return c.json({ error: 'Operation is a sale, not an acquisition' }, 400)
  }

  const whereClause: { sourceOperationId: string; method?: string } = {
    sourceOperationId: acquisitionId,
  }

  if (method && ['LIFO', 'FIFO', 'CPP'].includes(method)) {
    whereClause.method = method
  }

  const allocations = await prisma.saleAllocation.findMany({
    where: whereClause,
    include: {
      saleOperation: true,
    },
    orderBy: [
      { method: 'asc' },
      { saleOperation: { date: 'asc' } },
    ],
  })

  // Group by method
  const grouped = {
    LIFO: allocations.filter(a => a.method === 'LIFO'),
    FIFO: allocations.filter(a => a.method === 'FIFO'),
    CPP: allocations.filter(a => a.method === 'CPP'),
  }

  // Calculate remaining amount per method
  const remaining = {
    LIFO: acquisition.amount - grouped.LIFO.reduce((sum, a) => sum + a.allocatedAmount, 0),
    FIFO: acquisition.amount - grouped.FIFO.reduce((sum, a) => sum + a.allocatedAmount, 0),
    CPP: acquisition.amount - grouped.CPP.reduce((sum, a) => sum + a.allocatedAmount, 0),
  }

  return c.json({
    acquisition,
    allocations: grouped,
    remaining,
  })
})
