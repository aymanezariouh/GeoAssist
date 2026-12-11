import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import AppRoutes from './Routes.jsx'
import { AuthProvider } from './AuthContext.jsx'
import { BrowserRouter } from 'react-router'
import 'leaflet/dist/leaflet.css'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter>
  </StrictMode>,
)
