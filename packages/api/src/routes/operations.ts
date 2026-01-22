import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'
import { calculateAllAllocations } from '../services/allocation-calculator.js'

export const operationsRouter = new Hono()

// Update operation price (for deposits)
operationsRouter.patch('/:id/price', async (c) => {
  const operationId = c.req.param('id')
  
  const schema = z.object({
    customPrice: z.number().positive(),
  })

  const body = await c.req.json()
  const result = schema.safeParse(body)

  if (!result.success) {
    return c.json({ error: 'Invalid price value' }, 400)
  }

  const operation = await prisma.operation.findUnique({
    where: { id: operationId },
  })

  if (!operation) {
    return c.json({ error: 'Operation not found' }, 404)
  }

  if (operation.type !== 'DEPOSIT') {
    return c.json({ error: 'Can only update price for deposits' }, 400)
  }

  // Update the custom price
  const updated = await prisma.operation.update({
    where: { id: operationId },
    data: { 
      customPrice: result.data.customPrice,
      unitPrice: result.data.customPrice,
      totalValue: result.data.customPrice * operation.amount,
    },
  })

  // Recalculate all allocations for this session
  await calculateAllAllocations(operation.sessionId)

  return c.json(updated)
})

// Get single operation with details
operationsRouter.get('/:id', async (c) => {
  const operationId = c.req.param('id')

  const operation = await prisma.operation.findUnique({
    where: { id: operationId },
    include: {
      salesAllocations: {
        include: {
          sourceOperation: true,
        },
      },
      sourceAllocations: {
        include: {
          saleOperation: true,
        },
      },
    },
  })

  if (!operation) {
    return c.json({ error: 'Operation not found' }, 404)
  }

  return c.json(operation)
})
