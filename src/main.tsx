import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { createAppRouter } from './router/router'
import { setupApp } from './setupApp'
import './index.css'

// Punkt wejścia aplikacji React
const rootElement = document.getElementById('root') as HTMLElement

const dependencies = setupApp()
const router = createAppRouter(dependencies)

createRoot(rootElement).render(
  <StrictMode>
    <App {...dependencies} router={router} />
  </StrictMode>
)
