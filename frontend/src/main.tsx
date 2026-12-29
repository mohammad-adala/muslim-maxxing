import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AppProvider } from './context/AppContext'
import { RadioProvider } from './context/RadioContext'
import { RecitationProvider } from './context/RecitationContext'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <RadioProvider>
          <RecitationProvider>
            <App />
          </RecitationProvider>
        </RadioProvider>
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
)
