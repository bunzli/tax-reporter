import type {
  Session,
  SaleWithAllocations,
  AcquisitionWithUsage,
  ReportSummary,
  Operation,
} from '@/types'

const API_BASE = '/api'

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      ...options?.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }))
    throw new ApiError(response.status, error.error || 'Request failed')
  }

  return response.json()
}

export const api = {
  // Sessions
  async uploadExcel(sessionId: string, file: File): Promise<{ success: boolean; session: Session; operationsCount: number }> {
    const formData = new FormData()
    formData.append('file', file)

    return fetchApi(`/sessions/${sessionId}/upload`, {
      method: 'POST',
      body: formData,
    })
  },

  async getSession(sessionId: string): Promise<Session> {
    return fetchApi(`/sessions/${sessionId}`)
  },

  async getSales(sessionId: string): Promise<SaleWithAllocations[]> {
    return fetchApi(`/sessions/${sessionId}/sales`)
  },

  async getAcquisitions(sessionId: string): Promise<AcquisitionWithUsage[]> {
    return fetchApi(`/sessions/${sessionId}/acquisitions`)
  },

  async getReport(sessionId: string, startDate?: string, endDate?: string): Promise<ReportSummary> {
    const params = new URLSearchParams()
    if (startDate) params.set('startDate', startDate)
    if (endDate) params.set('endDate', endDate)
    const query = params.toString() ? `?${params}` : ''
    return fetchApi(`/sessions/${sessionId}/report${query}`)
  },

  getReportPdfUrl(sessionId: string, startDate?: string, endDate?: string): string {
    const params = new URLSearchParams()
    if (startDate) params.set('startDate', startDate)
    if (endDate) params.set('endDate', endDate)
    const query = params.toString() ? `?${params}` : ''
    return `${API_BASE}/sessions/${sessionId}/report/pdf${query}`
  },

  // Operations
  async updateOperationPrice(operationId: string, customPrice: number): Promise<Operation> {
    return fetchApi(`/operations/${operationId}/price`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customPrice }),
    })
  },

  async getSaleAllocations(saleId: string): Promise<{
    sale: Operation
    allocations: {
      LIFO: Array<{ sourceOperation: Operation; allocatedAmount: number; proportion: number; costBasis: number; profit: number }>
      FIFO: Array<{ sourceOperation: Operation; allocatedAmount: number; proportion: number; costBasis: number; profit: number }>
      CPP: Array<{ sourceOperation: Operation; allocatedAmount: number; proportion: number; costBasis: number; profit: number }>
    }
    totals: {
      LIFO: { cost: number; profit: number }
      FIFO: { cost: number; profit: number }
      CPP: { cost: number; profit: number }
    }
  }> {
    return fetchApi(`/sales/${saleId}/allocations`)
  },

  async getAcquisitionAllocations(acquisitionId: string): Promise<{
    acquisition: Operation
    allocations: {
      LIFO: Array<{ saleOperation: Operation; allocatedAmount: number; proportion: number }>
      FIFO: Array<{ saleOperation: Operation; allocatedAmount: number; proportion: number }>
      CPP: Array<{ saleOperation: Operation; allocatedAmount: number; proportion: number }>
    }
    remaining: {
      LIFO: number
      FIFO: number
      CPP: number
    }
  }> {
    return fetchApi(`/acquisitions/${acquisitionId}/allocations`)
  },
}
