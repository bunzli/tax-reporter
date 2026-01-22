import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Session, SaleWithAllocations, AcquisitionWithUsage, AccountingMethod } from '@/types'
import { api } from '@/lib/api'

interface SessionState {
  // Current session
  sessionId: string | null
  session: Session | null
  
  // Data
  sales: SaleWithAllocations[]
  acquisitions: AcquisitionWithUsage[]
  
  // UI State
  selectedMethod: AccountingMethod
  isLoading: boolean
  error: string | null

  // Actions
  setSessionId: (id: string) => void
  setSelectedMethod: (method: AccountingMethod) => void
  uploadExcel: (file: File) => Promise<void>
  loadSession: (id: string) => Promise<void>
  loadSales: () => Promise<void>
  loadAcquisitions: () => Promise<void>
  updateDepositPrice: (operationId: string, price: number) => Promise<void>
  clearSession: () => void
  clearError: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      sessionId: null,
      session: null,
      sales: [],
      acquisitions: [],
      selectedMethod: 'FIFO',
      isLoading: false,
      error: null,

      setSessionId: (id) => set({ sessionId: id }),

      setSelectedMethod: (method) => {
        // #region agent log
        fetch('http://127.0.0.1:7244/ingest/8a041e66-0215-4e5b-972e-02b71e64990c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId:'debug-session',runId:'pre-fix',hypothesisId:'D',location:'session-store.ts:47',message:'setSelectedMethod called',data:{method},timestamp:Date.now()})}).catch(()=>{});
        // #endregion
        set({ selectedMethod: method })
      },

      uploadExcel: async (file) => {
        const { sessionId } = get()
        if (!sessionId) {
          set({ error: 'No session ID set' })
          return
        }

        set({ isLoading: true, error: null })
        try {
          const result = await api.uploadExcel(sessionId, file)
          set({ session: result.session })
          
          // Load sales and acquisitions
          await get().loadSales()
          await get().loadAcquisitions()
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Upload failed' })
          throw err
        } finally {
          set({ isLoading: false })
        }
      },

      loadSession: async (id) => {
        set({ isLoading: true, error: null, sessionId: id })
        try {
          const session = await api.getSession(id)
          set({ session })
          
          // Load sales and acquisitions
          await get().loadSales()
          await get().loadAcquisitions()
        } catch (err) {
          if (err instanceof Error && err.message.includes('not found')) {
            // Session doesn't exist yet, that's okay
            set({ session: null, sales: [], acquisitions: [] })
          } else {
            set({ error: err instanceof Error ? err.message : 'Failed to load session' })
          }
        } finally {
          set({ isLoading: false })
        }
      },

      loadSales: async () => {
        const { sessionId } = get()
        if (!sessionId) return

        try {
          const sales = await api.getSales(sessionId)
          set({ sales })
        } catch (err) {
          console.error('Failed to load sales:', err)
        }
      },

      loadAcquisitions: async () => {
        const { sessionId } = get()
        if (!sessionId) return

        try {
          const acquisitions = await api.getAcquisitions(sessionId)
          set({ acquisitions })
        } catch (err) {
          console.error('Failed to load acquisitions:', err)
        }
      },

      updateDepositPrice: async (operationId, price) => {
        set({ isLoading: true, error: null })
        try {
          await api.updateOperationPrice(operationId, price)
          
          // Reload data to reflect recalculated allocations
          await get().loadSales()
          await get().loadAcquisitions()
        } catch (err) {
          set({ error: err instanceof Error ? err.message : 'Failed to update price' })
          throw err
        } finally {
          set({ isLoading: false })
        }
      },

      clearSession: () => set({
        sessionId: null,
        session: null,
        sales: [],
        acquisitions: [],
        error: null,
      }),

      clearError: () => set({ error: null }),
    }),
    {
      name: 'buda-tax-session',
      partialize: (state) => ({
        sessionId: state.sessionId,
        selectedMethod: state.selectedMethod,
      }),
    }
  )
)
