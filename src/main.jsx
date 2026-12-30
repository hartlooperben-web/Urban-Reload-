import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { githubFetch } from './githubApi.js'
import './index.css'
import App from './App.jsx'

// Route the original wiki's API calls through the GitHub Pages data adapter.
window.fetch = githubFetch

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
