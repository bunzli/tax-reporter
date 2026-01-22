import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { UploadPage } from './pages/UploadPage'
import { SalesPage } from './pages/SalesPage'
import { AcquisitionsPage } from './pages/AcquisitionsPage'
import { ReportsPage } from './pages/ReportsPage'
import { StorybookPage } from './components/storybook/StorybookPage'
import { Toaster } from './components/ui/toaster'

function App() {
  useEffect(() => {
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/8a041e66-0215-4e5b-972e-02b71e64990c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId:'debug-session',runId:'pre-fix',hypothesisId:'E',location:'App.tsx:12',message:'App mounted',data:{},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
  }, [])

  return (
    <>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<UploadPage />} />
          <Route path="sales" element={<SalesPage />} />
          <Route path="acquisitions" element={<AcquisitionsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
        <Route path="/storybook" element={<StorybookPage />} />
      </Routes>
      <Toaster />
    </>
  )
}

export default App
