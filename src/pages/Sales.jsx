import React, { useState, useEffect, useRef } from 'react'
import './Sales.css'

function Sales({ showToast, settings }) {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [customers, setCustomers] = useState([])
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [showCustomerModal, setShowCustomerModal] = useState(false)
  const searchInputRef = useRef(null)

  const taxRate = parseFloat(settings.taxRate || 15) / 100

  useEffect(() => {
    loadProducts()
    loadCustomers()
  }, [])

  const loadProducts = async () => {
    try {
      if (window.electronAPI) {
        const data = await window.electronAPI.dbQuery({ method: 'getAll', table: 'products' })
        if (data && Array.isArray(data)) setProducts(data)
      }
    } catch (error) {
      console.error('Failed to load products:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCustomers = async () => {
    try {
      if (window.electronAPI) {
        const data = await window.electronAPI.dbQuery({ method: 'getAll', table: 'customers' })
        if (data && Array.isArray(data)) setCustomers(data)
      }
    } catch (error) {
      console.error('Failed to load customers:', error)
    }
  }

  const categories = ['all', ...new Set(products.map(p => p.category || 'أخرى').filter(Boolean))]

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.nameEn?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.barcode?.includes(searchQuery)
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory
    return matchesSearch && matchesCategory && product.quantity > 0
  })

  const addToCart = (product) => {
    const existing = cart.find(item => item.productId === product.id)
    if (existing) {
      if (existing.quantity >= product.quantity) {
        showToast('الكمية المطلوبة غير متوفرة', 'warning')
        return
      }
      setCart(cart.map(item =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.unitPrice }
          : item
      ))
    } else {
      setCart([...cart, {
        productId: product.id,
        productName: product.nameAr,
        unitPrice: product.salePrice,
        quantity: 1,
        total: product.salePrice
      }])
    }
  }

  const updateQuantity = (productId, delta) => {
    setCart(cart.map(item => {
      if (item.productId === productId) {
        const newQty = item.quantity + delta
        if (newQty <= 0) return null
        return { ...item, quantity: newQty, total: newQty * item.unitPrice }
      }
      return item
    }).filter(Boolean))
  }

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.productId !== productId))
  }

  const subtotal = cart.reduce((sum, item) => sum + item.total, 0)
  const taxAmount = subtotal * taxRate
  const total = subtotal + taxAmount

  const clearCart = () => {
    setCart([])
    setSelectedCustomer(null)
    setPaymentMethod('cash')
  }

  const completeSale = async () => {
    if (cart.length === 0) {
      showToast('الرجاء إضافة منتجات أولاً', 'warning')
      return
    }

    setProcessing(true)
    try {
      const saleData = {
        items: cart,
        customerId: selectedCustomer,
        paymentMethod,
        subtotal,
        taxAmount,
        total
      }

      if (window.electronAPI) {
        const result = await window.electronAPI.createSale(saleData)
        if (result.success) {
          showToast(`تم إتمام البيع بنجاح! فاتورة رقم: ${result.invoiceNumber}`, 'success')
          
          const invoiceData = {
            invoiceNumber: result.invoiceNumber,
            customerName: selectedCustomer ? customers.find(c => c.id === selectedCustomer)?.name : null,
            paymentMethod,
            subtotal,
            taxAmount,
            total,
            items: cart
          }
          await window.electronAPI.printInvoice(invoiceData)
          
          clearCart()
          loadProducts()
          loadCustomers()
        } else {
          showToast(result.error || 'حدث خطأ أثناء إتمام البيع', 'error')
        }
      }
    } catch (error) {
      console.error('Sale error:', error)
      showToast('حدث خطأ أثناء إتمام البيع', 'error')
    } finally {
      setProcessing(false)
    }
  }

  const formatCurrency = (amount) => {
    const curr = settings?.currency || 'د.ع'
    return Number(amount || 0).toLocaleString('ar-SA', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + ' ' + curr
  }

  const getProductStock = (productId) => {
    const product = products.find(p => p.id === productId)
    return product?.quantity || 0
  }

  return (
    <div className="sales-page">
      <div className="sales-main">
        <div className="sales-header">
          <h1 className="page-title">البيع</h1>
          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="ابحث بالاسم أو الباركود..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        <div className="category-tabs">
          {categories.map(cat => (
            <button
              key={cat}
              className={`category-tab ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === 'all' ? 'الكل' : cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-overlay">
            <div className="spinner"></div>
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.length === 0 ? (
              <div className="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <p>لا توجد منتجات</p>
              </div>
            ) : (
              filteredProducts.map(product => (
                <div key={product.id} className="product-card" onClick={() => addToCart(product)}>
                  <div className="product-image">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.nameAr} />
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                        <line x1="12" y1="18" x2="12.01" y2="18" />
                      </svg>
                    )}
                  </div>
                  <div className="product-info">
                    <span className="product-name">{product.nameAr}</span>
                    <span className="product-price">{formatCurrency(product.salePrice)}</span>
                    <span className="product-stock">
                      {product.quantity <= product.minStock ? (
                        <span className="low-stock">المتبقي: {product.quantity}</span>
                      ) : (
                        <span className="in-stock">متوفر: {product.quantity}</span>
                      )}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <div className="cart-panel">
        <div className="cart-header">
          <h2>سلة المشتريات</h2>
          {cart.length > 0 && (
            <button className="btn btn-ghost btn-sm" onClick={clearCart}>
              إفراغ السلة
            </button>
          )}
        </div>

        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="empty-cart">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <p>السلة فارغة</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.productId} className="cart-item">
                <div className="item-info">
                  <span className="item-name">{item.productName}</span>
                  <span className="item-price">{formatCurrency(item.unitPrice)}</span>
                </div>
                <div className="item-actions">
                  <div className="qty-controls">
                    <button onClick={() => updateQuantity(item.productId, -1)}>-</button>
                    <span>{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.productId, 1)}
                      disabled={item.quantity >= getProductStock(item.productId)}
                    >
                      +
                    </button>
                  </div>
                  <span className="item-total">{formatCurrency(item.total)}</span>
                  <button className="remove-btn" onClick={() => removeFromCart(item.productId)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="customer-section">
          <label className="input-label">العميل (اختياري)</label>
          <select
            className="input-field"
            value={selectedCustomer || ''}
            onChange={(e) => setSelectedCustomer(e.target.value || null)}
          >
            <option value="">عميل عابر</option>
            {customers.map(customer => (
              <option key={customer.id} value={customer.id}>
                {customer.name} - {customer.phone}
              </option>
            ))}
          </select>
        </div>

        <div className="payment-section">
          <label className="input-label">طريقة الدفع</label>
          <div className="payment-options">
            {[
              { value: 'cash', label: 'نقدي' },
              { value: 'card', label: 'بطاقة' },
              { value: 'bank_transfer', label: 'تحويل' }
            ].map(method => (
              <button
                key={method.value}
                className={`payment-btn ${paymentMethod === method.value ? 'active' : ''}`}
                onClick={() => setPaymentMethod(method.value)}
              >
                {method.label}
              </button>
            ))}
          </div>
        </div>

        <div className="cart-summary">
          <div className="summary-row">
            <span>المجموع الفرعي</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>الضريبة ({settings.taxRate || 15}%)</span>
            <span>{formatCurrency(taxAmount)}</span>
          </div>
          <div className="summary-row total">
            <span>الإجمالي</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>

        <button
          className="btn btn-primary btn-lg complete-btn"
          onClick={completeSale}
          disabled={cart.length === 0 || processing}
        >
          {processing ? 'جارٍ المعالجة...' : 'إتمام البيع'}
        </button>
      </div>
    </div>
  )
}

export default Sales
