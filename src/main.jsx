import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.jsx'

// Ensure dark mode is always active regardless of prior localStorage state
if (typeof document !== 'undefined') {
  document.documentElement.classList.add('dark')
  document.documentElement.classList.remove('light')
  try {
    localStorage.removeItem('theme')
  } catch {
    // Ignore storage access restrictions
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>,
)
