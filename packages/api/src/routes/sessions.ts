import { Hono } from 'hono'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'
import { parseExcel } from '../services/excel-parser.js'
import { calculateAllAllocations } from '../services/allocation-calculator.js'
import { generateReport, generatePdf } from '../services/report-generator.js'

export const sessionsRouter = new Hono()

// Upload Excel and create/update session
sessionsRouter.post('/:id/upload', async (c) => {
  const sessionId = c.req.param('id')
  
  try {
    const formData = await c.req.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return c.json({ error: 'No file provided' }, 400)
    }

    const buffer = await file.arrayBuffer()
    const operations = parseExcel(Buffer.from(buffer))

    // Create or update session
    await prisma.session.upsert({
      where: { id: sessionId },
      create: { id: sessionId },
      update: { updatedAt: new Date() },
    })

    // Delete existing operations and allocations for this session
    await prisma.operation.deleteMany({
      where: { sessionId },
    })

    // Insert new operations
    await prisma.operation.createMany({
      data: operations.map(op => ({
        sessionId,
        type: op.type,
        crypto: op.crypto,
        amount: op.amount,
        unitPrice: op.unitPrice,
        totalValue: op.totalValue,
        fee: op.fee,
        date: op.date,
        customPrice: op.type === 'DEPOSIT' ? op.unitPrice : null,
      })),
    })

    // Calculate allocations for all methods
    await calculateAllAllocations(sessionId)

    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        operations: {
          orderBy: { date: 'desc' },
        },
      },
    })

    return c.json({ 
      success: true, 
      session,
      operationsCount: operations.length,
    })
  } catch (error) {
    console.error('Upload error:', error)
    return c.json({ 
      error: error instanceof Error ? error.message : 'Failed to process file' 
    }, 500)
  }
})

// Get session by ID
sessionsRouter.get('/:id', async (c) => {
  const sessionId = c.req.param('id')

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: {
      operations: {
        orderBy: { date: 'desc' },
      },
    },
  })

  if (!session) {
    return c.json({ error: 'Session not found' }, 404)
  }

  return c.json(session)
})

// Get sales for a session
sessionsRouter.get('/:id/sales', async (c) => {
  const sessionId = c.req.param('id')

  const sales = await prisma.operation.findMany({
    where: { 
      sessionId,
      type: 'SELL',
    },
    include: {
      salesAllocations: {
        include: {
          sourceOperation: true,
        },
      },
    },
    orderBy: { date: 'desc' },
  })

  // Transform to include totals by method
  const salesWithTotals = sales.map(sale => {
    const allocationsByMethod = {
      LIFO: sale.salesAllocations.filter(a => a.method === 'LIFO'),
      FIFO: sale.salesAllocations.filter(a => a.method === 'FIFO'),
      CPP: sale.salesAllocations.filter(a => a.method === 'CPP'),
    }

    const totals = {
      LIFO: {
        cost: allocationsByMethod.LIFO.reduce((sum, a) => sum + a.costBasis, 0),
        profit: allocationsByMethod.LIFO.reduce((sum, a) => sum + a.profit, 0),
      },
      FIFO: {
        cost: allocationsByMethod.FIFO.reduce((sum, a) => sum + a.costBasis, 0),
        profit: allocationsByMethod.FIFO.reduce((sum, a) => sum + a.profit, 0),
      },
      CPP: {
        cost: allocationsByMethod.CPP.reduce((sum, a) => sum + a.costBasis, 0),
        profit: allocationsByMethod.CPP.reduce((sum, a) => sum + a.profit, 0),
      },
    }

    return {
      ...sale,
      allocationsByMethod,
      totals,
    }
  })

  return c.json(salesWithTotals)
})

// Get acquisitions (buys + deposits) for a session
sessionsRouter.get('/:id/acquisitions', async (c) => {
  const sessionId = c.req.param('id')

  const acquisitions = await prisma.operation.findMany({
    where: { 
      sessionId,
      type: { in: ['BUY', 'DEPOSIT'] },
    },
    include: {
      sourceAllocations: {
        include: {
          saleOperation: true,
        },
      },
    },
    orderBy: { date: 'desc' },
  })

  return c.json(acquisitions)
})

// Get report for a session
sessionsRouter.get('/:id/report', async (c) => {
  const sessionId = c.req.param('id')
  const startDate = c.req.query('startDate')
  const endDate = c.req.query('endDate')

  const report = await generateReport(sessionId, startDate, endDate)
  return c.json(report)
})

// Export report as PDF
sessionsRouter.get('/:id/report/pdf', async (c) => {
  const sessionId = c.req.param('id')
  const startDate = c.req.query('startDate')
  const endDate = c.req.query('endDate')

  const pdfBuffer = await generatePdf(sessionId, startDate, endDate)
  
  return new Response(pdfBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="reporte-${sessionId}.pdf"`,
    },
  })
})
