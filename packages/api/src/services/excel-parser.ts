import * as XLSX from 'xlsx'
import type { ParsedOperation, OperationType } from '../types/index.js'

// Expected Excel columns (Spanish labels from Buda export)
const COLUMN_MAPPINGS = {
  date: ['fecha', 'date', 'fecha operación', 'fecha_operacion'],
  type: ['tipo', 'type', 'tipo operación', 'tipo_operacion'],
  crypto: ['criptomoneda', 'crypto', 'moneda', 'currency', 'cripto'],
  amount: ['cantidad', 'amount', 'monto cripto', 'cantidad_cripto'],
  unitPrice: ['precio unitario', 'unit price', 'precio', 'price', 'precio_unitario'],
  totalValue: ['monto total', 'total', 'total value', 'valor total', 'monto_total'],
  fee: ['comisión', 'commission', 'fee', 'comision'],
}

const TYPE_MAPPINGS: Record<string, OperationType> = {
  'compra': 'BUY',
  'buy': 'BUY',
  'purchase': 'BUY',
  'venta': 'SELL',
  'sell': 'SELL',
  'sale': 'SELL',
  'abono': 'DEPOSIT',
  'deposit': 'DEPOSIT',
  'deposito': 'DEPOSIT',
  'depósito': 'DEPOSIT',
}

function normalizeColumnName(name: string): string {
  return name.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function findColumnIndex(headers: string[], possibleNames: string[]): number {
  const normalizedHeaders = headers.map(normalizeColumnName)
  for (const name of possibleNames) {
    const normalized = normalizeColumnName(name)
    const index = normalizedHeaders.indexOf(normalized)
    if (index !== -1) return index
  }
  return -1
}

// Convert Excel serial number to Date
// Excel dates are the number of days since December 30, 1899 (day 0)
// Note: Excel incorrectly treats 1900 as a leap year, so dates after Feb 28, 1900 are off by 1
function excelSerialToDate(serial: number): Date {
  // Excel's epoch is Dec 30, 1899 (in UTC)
  // Subtract 25569 to convert to Unix timestamp (days since Jan 1, 1970)
  // Then multiply by milliseconds per day
  const MS_PER_DAY = 24 * 60 * 60 * 1000
  const EXCEL_EPOCH_OFFSET = 25569 // Days between 1899-12-30 and 1970-01-01
  
  const unixDays = serial - EXCEL_EPOCH_OFFSET
  const timestamp = unixDays * MS_PER_DAY
  
  // Create date from timestamp
  const tempDate = new Date(timestamp)
  
  // Extract UTC date components and create at noon to avoid timezone issues
  return new Date(Date.UTC(
    tempDate.getUTCFullYear(),
    tempDate.getUTCMonth(),
    tempDate.getUTCDate(),
    12, 0, 0
  ))
}

function parseDate(value: unknown): Date {
  let date: Date | null = null

  if (value instanceof Date) {
    // Already a Date object - extract components and create UTC date at noon
    date = new Date(Date.UTC(
      value.getFullYear(),
      value.getMonth(),
      value.getDate(),
      12, 0, 0
    ))
  } else if (typeof value === 'number') {
    // Excel serial date number
    date = excelSerialToDate(value)
  } else if (typeof value === 'string') {
    const trimmed = value.trim()
    
    // Try different date formats
    // ISO format: YYYY-MM-DD or YYYY-MM-DDTHH:MM:SS
    const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
    // DD/MM/YYYY
    const dmySlashMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
    // DD-MM-YYYY
    const dmyDashMatch = trimmed.match(/^(\d{1,2})-(\d{1,2})-(\d{4})/)
    
    if (isoMatch) {
      const [, year, month, day] = isoMatch
      date = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0))
    } else if (dmySlashMatch) {
      // Assume DD/MM/YYYY for Spanish locale
      const [, day, month, year] = dmySlashMatch
      date = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0))
    } else if (dmyDashMatch) {
      const [, day, month, year] = dmyDashMatch
      date = new Date(Date.UTC(parseInt(year), parseInt(month) - 1, parseInt(day), 12, 0, 0))
    } else {
      // Last resort: try native parsing but extract local date components
      const parsed = new Date(trimmed)
      if (!isNaN(parsed.getTime())) {
        date = new Date(Date.UTC(
          parsed.getFullYear(),
          parsed.getMonth(),
          parsed.getDate(),
          12, 0, 0
        ))
      }
    }
  }

  if (!date || isNaN(date.getTime())) {
    throw new Error(`Invalid date value: ${value}`)
  }

  return date
}

function parseNumber(value: unknown): number {
  if (typeof value === 'number') return value
  if (typeof value === 'string') {
    // Handle different number formats
    const cleaned = value.replace(/[^\d.,\-]/g, '').replace(',', '.')
    const num = parseFloat(cleaned)
    if (!isNaN(num)) return num
  }
  return 0
}

function parseType(value: unknown): OperationType {
  if (typeof value !== 'string') {
    throw new Error(`Invalid operation type: ${value}`)
  }
  const normalized = normalizeColumnName(value)
  const mapped = TYPE_MAPPINGS[normalized]
  if (!mapped) {
    throw new Error(`Unknown operation type: ${value}`)
  }
  return mapped
}

export function parseExcel(buffer: Buffer): ParsedOperation[] {
  // Read with cellDates: false to get raw Excel serial numbers for dates
  // This gives us more control over timezone handling
  const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: false })
  
  // Use first sheet
  const sheetName = workbook.SheetNames[0]
  const sheet = workbook.Sheets[sheetName]
  
  // Convert to JSON with raw values to preserve date serial numbers
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { 
    raw: true,  // Get raw values (numbers for dates)
    defval: '',
  })

  if (rows.length === 0) {
    throw new Error('Excel file is empty')
  }

  // Get headers from first row keys
  const headers = Object.keys(rows[0])
  
  // Find column indices
  const dateIdx = findColumnIndex(headers, COLUMN_MAPPINGS.date)
  const typeIdx = findColumnIndex(headers, COLUMN_MAPPINGS.type)
  const cryptoIdx = findColumnIndex(headers, COLUMN_MAPPINGS.crypto)
  const amountIdx = findColumnIndex(headers, COLUMN_MAPPINGS.amount)
  const unitPriceIdx = findColumnIndex(headers, COLUMN_MAPPINGS.unitPrice)
  const totalValueIdx = findColumnIndex(headers, COLUMN_MAPPINGS.totalValue)
  const feeIdx = findColumnIndex(headers, COLUMN_MAPPINGS.fee)

  // Validate required columns
  if (dateIdx === -1) throw new Error('Date column not found')
  if (typeIdx === -1) throw new Error('Type column not found')
  if (cryptoIdx === -1) throw new Error('Crypto column not found')
  if (amountIdx === -1) throw new Error('Amount column not found')

  const operations: ParsedOperation[] = []

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    const values = Object.values(row)

    try {
      const amount = parseNumber(values[amountIdx])
      const unitPrice = unitPriceIdx !== -1 ? parseNumber(values[unitPriceIdx]) : 0
      const totalValue = totalValueIdx !== -1 
        ? parseNumber(values[totalValueIdx]) 
        : amount * unitPrice
      const fee = feeIdx !== -1 ? parseNumber(values[feeIdx]) : 0

      const operation: ParsedOperation = {
        date: parseDate(values[dateIdx]),
        type: parseType(values[typeIdx]),
        crypto: String(values[cryptoIdx]).toUpperCase().trim(),
        amount,
        unitPrice: unitPrice || (amount > 0 ? totalValue / amount : 0),
        totalValue,
        fee,
      }

      operations.push(operation)
    } catch (error) {
      throw new Error(`Error parsing row ${i + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  // Sort by date ascending for correct FIFO/LIFO processing
  operations.sort((a, b) => a.date.getTime() - b.date.getTime())

  return operations
}
