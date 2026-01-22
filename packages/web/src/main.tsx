import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

// #region agent log
fetch('http://127.0.0.1:7244/ingest/8a041e66-0215-4e5b-972e-02b71e64990c',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId:'debug-session',runId:'pre-fix',hypothesisId:'F',location:'main.tsx:8',message:'main module loaded',data:{href:typeof window !== 'undefined' ? window.location.href : 'n/a'},timestamp:Date.now()})}).catch(()=>{});
// #endregion
// #region agent log
fetch('http://127.0.0.1:7244/ingest/8a041e66-0215-4e5b-972e-02b71e64990c',{method:'POST',mode:'no-cors',body:JSON.stringify({sessionId:'debug-session',runId:'pre-fix',hypothesisId:'G',location:'main.tsx:10',message:'main module loaded (no-cors)',data:{href:typeof window !== 'undefined' ? window.location.href : 'n/a'},timestamp:Date.now()})}).catch(()=>{});
// #endregion

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
