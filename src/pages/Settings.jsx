import React, { useState } from 'react'
import './Settings.css'
import { themes, currencies, languages, getTranslation } from '../locales/translations'

function Settings({ showToast, settings, saveSettings }) {
  const lang = settings.language || 'ar'
  
  const [formData, setFormData] = useState({
    theme: settings.theme || 'light',
    language: settings.language || 'ar',
    currency: settings.currency || 'د.ع',
    taxRate: settings.taxRate || '15',
    shopName: settings.shopName || 'كيميو فون'
  })
  const [saving, setSaving] = useState(false)

  const handleThemeChange = (theme) => {
    setFormData(prev => ({ ...prev, theme }))
  }

  const handleLanguageChange = (language) => {
    setFormData(prev => ({ ...prev, language }))
  }

  const handleCurrencyChange = (currency) => {
    setFormData(prev => ({ ...prev, currency }))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await saveSettings(formData)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="settings-page">
      <h1 className="page-title">{getTranslation(lang, 'settings')}</h1>

      <form className="settings-form" onSubmit={handleSubmit}>
        {/* Shop Information */}
        <div className="card settings-section">
          <h3 className="section-title">{getTranslation(lang, 'shopSettings')}</h3>
          <div className="input-group">
            <label className="input-label">{getTranslation(lang, 'shopName')}</label>
            <input
              type="text"
              name="shopName"
              className="input-field"
              value={formData.shopName}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Appearance */}
        <div className="card settings-section">
          <h3 className="section-title">{getTranslation(lang, 'appearance')}</h3>
          
          {/* Theme Selector */}
          <div className="setting-row">
            <label className="input-label">{getTranslation(lang, 'theme')}</label>
            <div className="theme-selector">
              {themes.map(theme => (
                <button
                  key={theme.id}
                  type="button"
                  className={`theme-option ${theme.id} ${formData.theme === theme.id ? 'active' : ''}`}
                  onClick={() => handleThemeChange(theme.id)}
                >
                  <span>{theme.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Language Selector */}
          <div className="setting-row">
            <label className="input-label">{getTranslation(lang, 'language')}</label>
            <div className="lang-selector">
              {languages.map(language => (
                <button
                  key={language.id}
                  type="button"
                  className={`lang-option ${formData.language === language.id ? 'active' : ''}`}
                  onClick={() => handleLanguageChange(language.id)}
                >
                  {language.nativeName}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Currency */}
        <div className="card settings-section">
          <h3 className="section-title">{getTranslation(lang, 'currency')}</h3>
          <div className="currency-grid">
            {currencies.map(curr => (
              <button
                key={curr.code}
                type="button"
                className={`currency-option ${formData.currency === curr.symbol ? 'active' : ''}`}
                onClick={() => handleCurrencyChange(curr.symbol)}
              >
                <div className="currency-symbol">{curr.symbol}</div>
                <div className="currency-name">{curr.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Invoice Settings */}
        <div className="card settings-section">
          <h3 className="section-title">{getTranslation(lang, 'invoiceSettings')}</h3>
          <div className="form-row">
            <div className="input-group">
              <label className="input-label">{getTranslation(lang, 'taxRate')}</label>
              <input
                type="number"
                name="taxRate"
                className="input-field"
                value={formData.taxRate}
                onChange={handleChange}
                min="0"
                max="100"
                step="0.1"
              />
            </div>
          </div>
        </div>

        {/* Backup */}
        <div className="card settings-section">
          <h3 className="section-title">{getTranslation(lang, 'backup')}</h3>
          <p className="section-desc">{getTranslation(lang, 'backupDesc')}</p>
          <div className="backup-actions">
            <button type="button" className="btn btn-outline" onClick={() => showToast(getTranslation(lang, 'comingSoon'), 'info')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              {getTranslation(lang, 'export')}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => showToast(getTranslation(lang, 'comingSoon'), 'info')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              {getTranslation(lang, 'import')}
            </button>
          </div>
        </div>

        {/* About */}
        <div className="card settings-section about-section">
          <h3 className="section-title">{getTranslation(lang, 'aboutApp')}</h3>
          <div className="about-info">
            <div className="about-logo">
              <svg viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="18" fill="#E63946"/>
                <path d="M12 28c0-8 4-14 8-14s8 6 8 14" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="20" cy="12" r="3" fill="white"/>
              </svg>
            </div>
            <div className="about-details">
              <h4>{formData.shopName}</h4>
              <p>{lang === 'ar' ? 'نظام نقاط البيع العربي المتكامل' : 'Complete Arabic POS System'}</p>
              <p className="version">{getTranslation(lang, 'version')} 1.0.0</p>
            </div>
          </div>
          <div className="about-features">
            <div className="feature-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{getTranslation(lang, 'fullArabicUI')}</span>
            </div>
            <div className="feature-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{getTranslation(lang, 'inventoryManagement')}</span>
            </div>
            <div className="feature-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{getTranslation(lang, 'invoicePrinting')}</span>
            </div>
            <div className="feature-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{getTranslation(lang, 'detailedReports')}</span>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            {saving ? getTranslation(lang, 'saving') : getTranslation(lang, 'save')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default Settings
