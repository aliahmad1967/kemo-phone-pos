import React, { useState, useEffect } from 'react'
import './Dashboard.css'

function Dashboard({ showToast, settings = {} }) {
  const currency = settings.currency || 'د.ع'
  const [stats, setStats] = useState({
    todayCount: 0,
    todayAmount: 0,
    totalProducts: 0,
    totalCustomers: 0,
    lowStockCount: 0,
    recentSales: [],
    lowStockProducts: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      if (window.electronAPI) {
        const data = await window.electronAPI.getDashboardStats()
        if (data) setStats(data)
      }
    } catch (error) {
      console.error('Failed to load stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    return Number(amount || 0).toLocaleString('ar-SA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + ' ' + currency
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('ar-SA', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getPaymentMethodLabel = (method) => {
    const labels = { cash: 'نقدي', card: 'بطاقة', bank_transfer: 'تحويل بنكي' }
    return labels[method] || method
  }

  if (loading) {
    return (
      <div className="loading-overlay">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <h1 className="page-title">لوحة التحكم</h1>

      <div className="stats-grid">
        <div className="stat-card stat-sales">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-label">مبيعات اليوم</span>
            <span className="stat-value">{formatCurrency(stats.todayAmount)}</span>
          </div>
        </div>

        <div className="stat-card stat-transactions">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
              <line x1="1" y1="10" x2="23" y2="10" />
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-label">عدد العمليات</span>
            <span className="stat-value">{stats.todayCount}</span>
          </div>
        </div>

        <div className="stat-card stat-products">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
              <line x1="12" y1="18" x2="12.01" y2="18" />
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-label">المنتجات</span>
            <span className="stat-value">{stats.totalProducts}</span>
          </div>
        </div>

        <div className="stat-card stat-customers">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div className="stat-content">
            <span className="stat-label">العملاء</span>
            <span className="stat-value">{stats.totalCustomers}</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card recent-sales">
          <div className="card-header">
            <h3 className="section-title">آخر العمليات</h3>
          </div>
          <div className="card-body">
            {stats.recentSales.length === 0 ? (
              <div className="empty-state">
                <p>لا توجد عمليات اليوم</p>
              </div>
            ) : (
              <div className="sales-list">
                {stats.recentSales.map(sale => (
                  <div key={sale.id} className="sale-item">
                    <div className="sale-info">
                      <span className="sale-number">{sale.invoiceNumber}</span>
                      <span className="sale-date">{formatDate(sale.date)}</span>
                      {sale.customerName && (
                        <span className="sale-customer">{sale.customerName}</span>
                      )}
                    </div>
                    <div className="sale-details">
                      <span className={`badge badge-${sale.status === 'completed' ? 'success' : 'warning'}`}>
                        {sale.status === 'completed' ? 'مكتمل' : 'مرتجع'}
                      </span>
                      <span className="sale-method">{getPaymentMethodLabel(sale.paymentMethod)}</span>
                      <span className="sale-amount">{formatCurrency(sale.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card low-stock">
          <div className="card-header">
            <h3 className="section-title">تنبيه المخزون</h3>
            {stats.lowStockCount > 0 && (
              <span className="badge badge-warning">{stats.lowStockCount} منتج</span>
            )}
          </div>
          <div className="card-body">
            {stats.lowStockProducts.length === 0 ? (
              <div className="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
                <p>جميع المنتجات متوفرة</p>
              </div>
            ) : (
              <div className="stock-list">
                {stats.lowStockProducts.map(product => (
                  <div key={product.id} className="stock-item">
                    <div className="product-info">
                      <span className="product-name">{product.nameAr}</span>
                      <span className="product-barcode">{product.barcode}</span>
                    </div>
                    <div className="stock-status">
                      <span className={`stock-badge ${product.quantity === 0 ? 'out' : 'low'}`}>
                        {product.quantity === 0 ? 'نفذ' : 'منخفض'}
                      </span>
                      <span className="stock-qty">{product.quantity} قطعة</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
