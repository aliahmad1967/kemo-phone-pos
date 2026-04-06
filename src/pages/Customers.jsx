import React, { useState, useEffect } from 'react'
import './Customers.css'
import { useApp } from '../App'

const initialCustomerForm = {
  name: '',
  phone: '',
  email: '',
  address: ''
}

function Customers({ showToast }) {
  const { settings } = useApp()
  const currency = settings.currency || 'د.ع'
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)
  const [customerForm, setCustomerForm] = useState(initialCustomerForm)
  const [showHistoryModal, setShowHistoryModal] = useState(false)
  const [customerHistory, setCustomerHistory] = useState([])
  const [historyCustomer, setHistoryCustomer] = useState(null)

  useEffect(() => {
    loadCustomers()
  }, [])

  const loadCustomers = async () => {
    try {
      if (window.electronAPI) {
        const data = await window.electronAPI.dbQuery({ method: 'getAll', table: 'customers' })
        if (data && Array.isArray(data)) setCustomers(data)
      }
    } catch (error) {
      console.error('Failed to load customers:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.phone?.includes(searchQuery) ||
      customer.email?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSearch
  })

  const openAddModal = () => {
    setEditingCustomer(null)
    setCustomerForm(initialCustomerForm)
    setShowModal(true)
  }

  const openEditModal = (customer) => {
    setEditingCustomer(customer)
    setCustomerForm({
      name: customer.name,
      phone: customer.phone || '',
      email: customer.email || '',
      address: customer.address || ''
    })
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingCustomer(null)
    setCustomerForm(initialCustomerForm)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setCustomerForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!customerForm.name || !customerForm.phone) {
      showToast('الرجاء ملء الحقول المطلوبة', 'warning')
      return
    }

    try {
      const customerData = {
        id: editingCustomer?.id || crypto.randomUUID(),
        name: customerForm.name,
        phone: customerForm.phone,
        email: customerForm.email,
        address: customerForm.address,
        totalPurchases: editingCustomer?.totalPurchases || 0
      }

      if (window.electronAPI) {
        const result = await window.electronAPI.dbQuery({
          method: editingCustomer ? 'update' : 'insert',
          table: 'customers',
          data: customerData
        })
        
        if (result.success) {
          showToast(editingCustomer ? 'تم تحديث العميل بنجاح' : 'تم إضافة العميل بنجاح', 'success')
          closeModal()
          loadCustomers()
        } else {
          showToast(result.error || 'حدث خطأ', 'error')
        }
      }
    } catch (error) {
      console.error('Save customer error:', error)
      showToast('حدث خطأ أثناء الحفظ', 'error')
    }
  }

  const handleDelete = async (customer) => {
    if (!confirm('هل أنت متأكد من حذف هذا العميل؟')) return
    
    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.dbQuery({
          method: 'delete',
          table: 'customers',
          data: { id: customer.id }
        })
        
        if (result.success) {
          showToast('تم حذف العميل بنجاح', 'success')
          loadCustomers()
        } else {
          showToast(result.error || 'حدث خطأ', 'error')
        }
      }
    } catch (error) {
      console.error('Delete customer error:', error)
      showToast('حدث خطأ أثناء الحذف', 'error')
    }
  }

  const viewHistory = async (customer) => {
    setHistoryCustomer(customer)
    try {
      if (window.electronAPI) {
        const sales = await window.electronAPI.getSales()
        const customerSales = sales.filter(s => s.customerId === customer.id)
        setCustomerHistory(customerSales)
      }
    } catch (error) {
      console.error('Failed to load history:', error)
      setCustomerHistory([])
    }
    setShowHistoryModal(true)
  }

  const formatCurrency = (amount) => {
    return Number(amount || 0).toLocaleString('ar-SA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + ' ' + currency
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  return (
    <div className="customers-page">
      <div className="page-header">
        <h1 className="page-title">العملاء</h1>
        <button className="btn btn-primary" onClick={openAddModal}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          إضافة عميل
        </button>
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="ابحث بالاسم أو الهاتف أو البريد..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
        <span className="customer-count">{filteredCustomers.length} عميل</span>
      </div>

      {loading ? (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="customers-grid">
          {filteredCustomers.length === 0 ? (
            <div className="empty-state full-width">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <p>لا يوجد عملاء</p>
            </div>
          ) : (
            filteredCustomers.map(customer => (
              <div key={customer.id} className="customer-card">
                <div className="customer-avatar">
                  {customer.name.charAt(0)}
                </div>
                <div className="customer-info">
                  <h3 className="customer-name">{customer.name}</h3>
                  <div className="customer-details">
                    <div className="detail-item">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                      <span>{customer.phone || '-'}</span>
                    </div>
                    {customer.email && (
                      <div className="detail-item">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                          <polyline points="22,6 12,13 2,6" />
                        </svg>
                        <span>{customer.email}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="customer-stats">
                  <div className="stat">
                    <span className="stat-label">إجمالي المشتريات</span>
                    <span className="stat-value">{formatCurrency(customer.totalPurchases)}</span>
                  </div>
                </div>
                <div className="customer-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => viewHistory(customer)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    السجل
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(customer)}>
                    تعديل
                  </button>
                  <button className="btn btn-ghost btn-sm text-danger" onClick={() => handleDelete(customer)}>
                    حذف
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingCustomer ? 'تعديل العميل' : 'إضافة عميل جديد'}
              </h3>
              <button className="modal-close" onClick={closeModal}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="input-group">
                  <label className="input-label">الاسم *</label>
                  <input
                    type="text"
                    name="name"
                    className="input-field"
                    value={customerForm.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">رقم الهاتف *</label>
                  <input
                    type="tel"
                    name="phone"
                    className="input-field"
                    value={customerForm.phone}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">البريد الإلكتروني</label>
                  <input
                    type="email"
                    name="email"
                    className="input-field"
                    value={customerForm.email}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">العنوان</label>
                  <textarea
                    name="address"
                    className="input-field"
                    value={customerForm.address}
                    onChange={handleInputChange}
                    rows="3"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeModal}>
                  إلغاء
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingCustomer ? 'حفظ التعديلات' : 'إضافة العميل'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showHistoryModal && historyCustomer && (
        <div className="modal-overlay" onClick={() => setShowHistoryModal(false)}>
          <div className="modal-content history-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">سجل مشتريات {historyCustomer.name}</h3>
              <button className="modal-close" onClick={() => setShowHistoryModal(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="modal-body">
              {customerHistory.length === 0 ? (
                <div className="empty-state">
                  <p>لا توجد مشتريات مسجلة</p>
                </div>
              ) : (
                <div className="history-list">
                  {customerHistory.map(sale => (
                    <div key={sale.id} className="history-item">
                      <div className="history-info">
                        <span className="history-invoice">{sale.invoiceNumber}</span>
                        <span className="history-date">{formatDate(sale.date)}</span>
                      </div>
                      <div className="history-amount">{formatCurrency(sale.total)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowHistoryModal(false)}>
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Customers
