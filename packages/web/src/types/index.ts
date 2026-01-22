export type OperationType = 'BUY' | 'SELL' | 'DEPOSIT'

export type AccountingMethod = 'LIFO' | 'FIFO' | 'CPP'

export interface Session {
  id: string
  createdAt: string
  updatedAt: string
  operations: Operation[]
}

export interface Operation {
  id: string
  sessionId: string
  type: OperationType
  crypto: string
  amount: number
  unitPrice: number
  totalValue: number
  fee: number
  date: string
  customPrice: number | null
}

export interface SaleAllocation {
  id: string
  saleOperationId: string
  sourceOperationId: string
  sourceOperation: Operation
  method: AccountingMethod
  allocatedAmount: number
  proportion: number
  costBasis: number
  profit: number
}

export interface SaleWithAllocations extends Operation {
  salesAllocations: SaleAllocation[]
  allocationsByMethod: {
    LIFO: SaleAllocation[]
    FIFO: SaleAllocation[]
    CPP: SaleAllocation[]
  }
  totals: {
    LIFO: { cost: number; profit: number }
    FIFO: { cost: number; profit: number }
    CPP: { cost: number; profit: number }
  }
}

export interface AcquisitionAllocation {
  id: string
  saleOperationId: string
  saleOperation: Operation
  sourceOperationId: string
  method: AccountingMethod
  allocatedAmount: number
  proportion: number
  costBasis: number
  profit: number
}

export interface AcquisitionWithUsage extends Operation {
  sourceAllocations: AcquisitionAllocation[]
}

export interface ReportSummary {
  period: {
    start: string
    end: string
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
