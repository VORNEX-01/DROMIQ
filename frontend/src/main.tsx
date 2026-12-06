import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'
import './LoadingScreen.css'

const App = lazy(() => import('./App.tsx'))
const DashboardRouter = lazy(() => import('./DashboardRouter.tsx'))
const TrackingPage = lazy(() => import('./TrackingPage.tsx'))
const MarketingPage = lazy(() => import('./MarketingPages.tsx'))

function LoadingScreen() {
  return (
    <main className="dromiq-loader" role="status" aria-label="Loading DROMIQ">
      <div className="dromiq-loader-grid" />
      <div className="dromiq-loader-content">
        <div className="dromiq-loader-brand"><span className="dromiq-loader-mark"><i/><i/><i/></span><strong>DROMIQ<span>.</span></strong></div>
        <div className="dromiq-loader-route"><span>GLOBAL MOVEMENT</span><span>INITIALIZING PLATFORM</span></div>
        <div className="dromiq-loader-track"><i /></div>
        <div className="dromiq-loader-foot"><span>OPERATIONS / SYSTEM READY</span><span className="dromiq-loader-pulse">LOADING</span></div>
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/dashboard/*" element={<DashboardRouter />} />
          <Route path="/track/:trackingNumber" element={<TrackingPage />} />
          <Route path="/solutions" element={<MarketingPage />} />
          <Route path="/network" element={<MarketingPage />} />
          <Route path="/company" element={<MarketingPage />} />
          <Route path="/contact" element={<MarketingPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </StrictMode>,
)

import './BrandRefresh.css'
import './ExpandedLayout.css'
