import React, { useState, useEffect } from 'react'
import './Invoices.css'
import { useApp } from '../App'

function Invoices({ showToast }) {
  const { settings } = useApp()
  const currency = settings.currency || 'د.ع'
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedSale, setSelectedSale] = useState(null)
  const [saleItems, setSaleItems] = useState([])

  useEffect(() => {
    loadSales()
  }, [])

  const loadSales = async () => {
    try {
      if (window.electronAPI) {
        const data = await window.electronAPI.getSales()
        if (data) setSales(data)
      }
    } catch (error) {
      console.error('Failed to load sales:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredSales = sales.filter(sale => {
    const matchesSearch = sale.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sale.customerName?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSearch
  })

  const viewDetails = async (sale) => {
    setSelectedSale(sale)
    try {
      if (window.electronAPI) {
        const items = await window.electronAPI.getSaleItems(sale.id)
        setSaleItems(items || [])
      }
    } catch (error) {
      console.error('Failed to load sale items:', error)
      setSaleItems([])
    }
    setShowDetailModal(true)
  }

  const printInvoice = async (sale) => {
    try {
      if (window.electronAPI) {
        const items = await window.electronAPI.getSaleItems(sale.id)
        await window.electronAPI.printInvoice({
          invoiceNumber: sale.invoiceNumber,
          customerName: sale.customerName,
          paymentMethod: sale.paymentMethod,
          subtotal: sale.subtotal,
          taxAmount: sale.taxAmount,
          total: sale.total,
          items: items || []
        })
        showToast('جارٍ طباعة الفاتورة...', 'success')
      }
    } catch (error) {
      console.error('Print error:', error)
      showToast('حدث خطأ أثناء الطباعة', 'error')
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
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getPaymentMethodLabel = (method) => {
    const labels = { cash: 'نقدي', card: 'بطاقة', bank_transfer: 'تحويل بنكي' }
    return labels[method] || method
  }

  return (
    <div className="invoices-page">
      <div className="page-header">
        <h1 className="page-title">الفواتير</h1>
        <span className="invoice-count">{sales.length} فاتورة</span>
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="ابحث برقم الفاتورة أو اسم العميل..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {loading ? (
        <div className="loading-overlay">
          <div className="spinner"></div>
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
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-cell">
                    <div className="empty-state">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                      <p>لا توجد فواتير</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSales.map(sale => (
                  <tr key={sale.id}>
                    <td>
                      <span className="invoice-number">{sale.invoiceNumber}</span>
                    </td>
                    <td>{formatDate(sale.date)}</td>
                    <td>{sale.customerName || 'عميل عابر'}</td>
                    <td>{getPaymentMethodLabel(sale.paymentMethod)}</td>
                    <td className="amount-cell">{formatCurrency(sale.total)}</td>
                    <td>
                      <span className={`badge badge-${sale.status === 'completed' ? 'success' : 'warning'}`}>
                        {sale.status === 'completed' ? 'مكتمل' : 'مرتجع'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn btn-ghost btn-sm" onClick={() => viewDetails(sale)}>
                          عرض
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => printInvoice(sale)}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                            <polyline points="6 9 6 2 18 2 18 9" />
                            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                            <rect x="6" y="14" width="12" height="8" />
                          </svg>
                          طباعة
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {showDetailModal && selectedSale && (
        <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
          <div className="modal-content invoice-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">تفاصيل الفاتورة</h3>
              <button className="modal-close" onClick={() => setShowDetailModal(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <div className="invoice-header-info">
                <div className="info-row">
                  <span className="info-label">رقم الفاتورة:</span>
                  <span className="info-value">{selectedSale.invoiceNumber}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">التاريخ:</span>
                  <span className="info-value">{formatDate(selectedSale.date)}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">العميل:</span>
                  <span className="info-value">{selectedSale.customerName || 'عميل عابر'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">طريقة الدفع:</span>
                  <span className="info-value">{getPaymentMethodLabel(selectedSale.paymentMethod)}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">الحالة:</span>
                  <span className={`badge badge-${selectedSale.status === 'completed' ? 'success' : 'warning'}`}>
                    {selectedSale.status === 'completed' ? 'مكتمل' : 'مرتجع'}
                  </span>
                </div>
              </div>

              <div className="invoice-items">
                <table className="items-table">
                  <thead>
                    <tr>
                      <th>المنتج</th>
                      <th>الكمية</th>
                      <th>السعر</th>
                      <th>الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody>
                    {saleItems.map(item => (
                      <tr key={item.id}>
                        <td>{item.productName}</td>
                        <td>{item.quantity}</td>
                        <td>{formatCurrency(item.unitPrice)}</td>
                        <td>{formatCurrency(item.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="invoice-summary">
                <div className="summary-row">
                  <span>المجموع الفرعي</span>
                  <span>{formatCurrency(selectedSale.subtotal)}</span>
                </div>
                <div className="summary-row">
                  <span>الضريبة</span>
                  <span>{formatCurrency(selectedSale.taxAmount)}</span>
                </div>
                <div className="summary-row total">
                  <span>الإجمالي</span>
                  <span>{formatCurrency(selectedSale.total)}</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDetailModal(false)}>
                إغلاق
              </button>
              <button className="btn btn-primary" onClick={() => printInvoice(selectedSale)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
                طباعة الفاتورة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Invoices
