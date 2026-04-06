import React, { useState, useEffect } from 'react'
import './Reports.css'
import { useApp } from '../App'

function Reports({ showToast }) {
  const { settings } = useApp()
  const currency = settings.currency || 'د.ع'
  const [startDate, setStartDate] = useState(() => {
    const today = new Date()
    today.setDate(today.getDate() - 7)
    return today.toISOString().split('T')[0]
  })
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0])
  const [reportData, setReportData] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadReport()
  }, [])

  const loadReport = async () => {
    setLoading(true)
    try {
      if (window.electronAPI) {
        const data = await window.electronAPI.getReport({
          startDate: startDate + ' 00:00:00',
          endDate: endDate + ' 23:59:59'
        })
        if (data) setReportData(data)
      }
    } catch (error) {
      console.error('Failed to load report:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    loadReport()
  }

  const formatCurrency = (amount) => {
    return Number(amount || 0).toLocaleString('ar-SA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + ' ' + currency
  }

  const getPaymentMethodLabel = (method) => {
    const labels = { cash: 'نقدي', card: 'بطاقة', bank_transfer: 'تحويل بنكي' }
    return labels[method] || method
  }

  const printReport = () => {
    window.print()
  }

  return (
    <div className="reports-page">
      <div className="page-header">
        <h1 className="page-title">التقارير</h1>
        <button className="btn btn-secondary" onClick={printReport}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          طباعة التقرير
        </button>
      </div>

      <form className="date-filter" onSubmit={handleSubmit}>
        <div className="date-inputs">
          <div className="input-group">
            <label className="input-label">من تاريخ</label>
            <input
              type="date"
              className="input-field"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="input-group">
            <label className="input-label">إلى تاريخ</label>
            <input
              type="date"
              className="input-field"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>
        <button type="submit" className="btn btn-primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          بحث
        </button>
      </form>

      {loading ? (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      ) : reportData ? (
        <div className="report-content">
          <div className="stats-cards">
            <div className="stat-card">
              <div className="stat-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="1" x2="12" y2="23" />
                  <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
              <div className="stat-info">
                <span className="stat-label">إجمالي المبيعات</span>
                <span className="stat-value">{formatCurrency(reportData.totalAmount)}</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
              </div>
              <div className="stat-info">
                <span className="stat-label">عدد العمليات</span>
                <span className="stat-value">{reportData.transactionCount}</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="20" x2="12" y2="10" />
                  <line x1="18" y1="20" x2="18" y2="4" />
                  <line x1="6" y1="20" x2="6" y2="16" />
                </svg>
              </div>
              <div className="stat-info">
                <span className="stat-label">متوسط العملية</span>
                <span className="stat-value">{formatCurrency(reportData.averageTransaction)}</span>
              </div>
            </div>
          </div>

          <div className="report-grid">
            <div className="card payment-breakdown">
              <h3 className="section-title">تفصيل طرق الدفع</h3>
              <div className="payment-methods">
                <div className="payment-method">
                  <div className="method-info">
                    <span className="method-name">نقدي</span>
                    <span className="method-percent">
                      {reportData.totalAmount > 0 
                        ? ((reportData.cashSales / reportData.totalAmount) * 100).toFixed(1)
                        : 0}%
                    </span>
                  </div>
                  <div className="method-bar">
                    <div 
                      className="bar-fill cash" 
                      style={{ width: `${reportData.totalAmount > 0 ? (reportData.cashSales / reportData.totalAmount) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="method-amount">{formatCurrency(reportData.cashSales)}</span>
                </div>

                <div className="payment-method">
                  <div className="method-info">
                    <span className="method-name">بطاقة</span>
                    <span className="method-percent">
                      {reportData.totalAmount > 0 
                        ? ((reportData.cardSales / reportData.totalAmount) * 100).toFixed(1)
                        : 0}%
                    </span>
                  </div>
                  <div className="method-bar">
                    <div 
                      className="bar-fill card" 
                      style={{ width: `${reportData.totalAmount > 0 ? (reportData.cardSales / reportData.totalAmount) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="method-amount">{formatCurrency(reportData.cardSales)}</span>
                </div>

                <div className="payment-method">
                  <div className="method-info">
                    <span className="method-name">تحويل بنكي</span>
                    <span className="method-percent">
                      {reportData.totalAmount > 0 
                        ? ((reportData.bankSales / reportData.totalAmount) * 100).toFixed(1)
                        : 0}%
                    </span>
                  </div>
                  <div className="method-bar">
                    <div 
                      className="bar-fill bank" 
                      style={{ width: `${reportData.totalAmount > 0 ? (reportData.bankSales / reportData.totalAmount) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="method-amount">{formatCurrency(reportData.bankSales)}</span>
                </div>
              </div>
            </div>

            <div className="card top-products">
              <h3 className="section-title">المنتجات الأكثر مبيعاً</h3>
              {reportData.topProducts.length === 0 ? (
                <div className="empty-state">
                  <p>لا توجد بيانات</p>
                </div>
              ) : (
                <div className="products-list">
                  {reportData.topProducts.map((product, index) => (
                    <div key={product.productName} className="product-item">
                      <span className="product-rank">{index + 1}</span>
                      <span className="product-name">{product.productName}</span>
                      <span className="product-qty">{product.totalQty} قطعة</span>
                      <span className="product-amount">{formatCurrency(product.totalAmount)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card transactions-list">
            <h3 className="section-title">قائمة العمليات</h3>
            {reportData.sales.length === 0 ? (
              <div className="empty-state">
                <p>لا توجد عمليات في هذه الفترة</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>رقم الفاتورة</th>
                      <th>التاريخ</th>
                      <th>العميل</th>
                      <th>طريقة الدفع</th>
                      <th>الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.sales.map(sale => (
                      <tr key={sale.id}>
                        <td className="invoice-number">{sale.invoiceNumber}</td>
                        <td>{new Date(sale.date).toLocaleDateString('ar-SA')}</td>
                        <td>{sale.customerName || 'عميل عابر'}</td>
                        <td>{getPaymentMethodLabel(sale.paymentMethod)}</td>
                        <td className="amount-cell">{formatCurrency(sale.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <p>الرجاء تحديد التاريخ والبحث</p>
        </div>
      )}
    </div>
  )
}

export default Reports
