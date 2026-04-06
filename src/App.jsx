import React, { useState, useEffect, createContext, useContext } from 'react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import Sales from './pages/Sales'
import Inventory from './pages/Inventory'
import Invoices from './pages/Invoices'
import Reports from './pages/Reports'
import Customers from './pages/Customers'
import Settings from './pages/Settings'
import { getTranslation, languages } from './locales/translations'

export const AppContext = createContext()

export const useApp = () => useContext(AppContext)

export const useTranslation = (key) => {
  const { settings } = useApp()
  const lang = settings.language || 'ar'
  return getTranslation(lang, key)
}

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [toast, setToast] = useState(null)
  const [settings, setSettings] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSettings()
  }, [])

  useEffect(() => {
    if (settings.theme) {
      document.documentElement.setAttribute('data-theme', settings.theme)
    } else {
      document.documentElement.removeAttribute('data-theme')
    }
  }, [settings.theme])

  useEffect(() => {
    if (settings.language) {
      const lang = languages.find(l => l.id === settings.language)
      if (lang) {
        document.documentElement.setAttribute('dir', lang.dir)
        document.documentElement.setAttribute('lang', settings.language)
      }
    } else {
      document.documentElement.setAttribute('dir', 'rtl')
      document.documentElement.setAttribute('lang', 'ar')
    }
  }, [settings.language])

  const loadSettings = async () => {
    try {
      if (window.electronAPI) {
        const data = await window.electronAPI.getSettings()
        const defaultSettings = {
          theme: 'light',
          language: 'ar',
          currency: 'د.ع',
          taxRate: '15',
          shopName: 'كيميو فون'
        }
        setSettings({ ...defaultSettings, ...data })
        
        if (data.theme) {
          document.documentElement.setAttribute('data-theme', data.theme)
        }
        if (data.language) {
          const lang = languages.find(l => l.id === data.language)
          if (lang) {
            document.documentElement.setAttribute('dir', lang.dir)
          }
        }
      }
    } catch (error) {
      console.error('Failed to load settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveSettings = async (newSettings) => {
    try {
      if (window.electronAPI) {
        const mergedSettings = { ...settings, ...newSettings }
        await window.electronAPI.saveSettings(mergedSettings)
        setSettings(mergedSettings)
        showToast(getTranslation(mergedSettings.language || 'ar', 'settingsSaved'), 'success')
      }
    } catch (error) {
      showToast(getTranslation(settings.language || 'ar', 'error'), 'error')
    }
  }

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const renderPage = () => {
    const props = { showToast, settings, getTranslation: (key) => getTranslation(settings.language || 'ar', key) }
    switch (currentPage) {
      case 'dashboard': return <Dashboard {...props} />
      case 'sales': return <Sales {...props} settings={settings} />
      case 'inventory': return <Inventory {...props} />
      case 'invoices': return <Invoices {...props} />
      case 'reports': return <Reports {...props} />
      case 'customers': return <Customers {...props} />
      case 'settings': return <Settings {...props} settings={settings} saveSettings={saveSettings} />
      default: return <Dashboard {...props} />
    }
  }

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  return (
    <AppContext.Provider value={{ settings, showToast, getTranslation: (key) => getTranslation(settings.language || 'ar', key) }}>
      <div className="app-container">
        <Sidebar 
          currentPage={currentPage} 
          setCurrentPage={setCurrentPage}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
        />
        <div className="main-content">
          <Header />
          <div className="content-area">
            {renderPage()}
          </div>
        </div>
      </div>
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </AppContext.Provider>
  )
}

export default App
