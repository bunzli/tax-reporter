export type OperationType = 'BUY' | 'SELL' | 'DEPOSIT'

export type AccountingMethod = 'LIFO' | 'FIFO' | 'CPP'

export interface ParsedOperation {
  date: Date
  type: OperationType
  crypto: string
  amount: number
  unitPrice: number
  totalValue: number
  fee: number
}

export interface AllocationResult {
  sourceOperationId: string
  allocatedAmount: number
  proportion: number
  costBasis: number
  profit: number
}

export interface SaleWithAllocations {
  id: string
  date: Date
  crypto: string
  amount: number
  unitPrice: number
  totalValue: number
  fee: number
  allocations: {
    LIFO: AllocationResult[]
    FIFO: AllocationResult[]
    CPP: AllocationResult[]
  }
  totals: {
    LIFO: { cost: number; profit: number }
    FIFO: { cost: number; profit: number }
    CPP: { cost: number; profit: number }
  }
}

export interface AcquisitionWithUsage {
  id: string
  date: Date
  type: 'BUY' | 'DEPOSIT'
  crypto: string
  amount: number
  unitPrice: number
  totalValue: number
  fee: number
  customPrice: number | null
  usedIn: {
    method: AccountingMethod
    saleId: string
    saleDate: Date
    allocatedAmount: number
    proportion: number
  }[]
}

export interface ReportSummary {
  period: {
    start: Date
    end: Date
  }
  totalSales: number
  totalSalesValue: number
  costs: {
    LIFO: number
    FIFO: number
    CPP: number
  }
  profits: {
    LIFO: number
    FIFO: number
    CPP: number
  }
  byCrypto: {
    crypto: string
    salesCount: number
    salesValue: number
    costs: {
      LIFO: number
      FIFO: number
      CPP: number
    }
    profits: {
      LIFO: number
      FIFO: number
      CPP: number
    }
  }[]
}
