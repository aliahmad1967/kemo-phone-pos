import React, { useState, useEffect, useRef } from 'react'
import './Inventory.css'
import { useApp } from '../App'

const initialProductForm = {
  nameAr: '',
  nameEn: '',
  barcode: '',
  category: '',
  purchasePrice: '',
  salePrice: '',
  quantity: '',
  minStock: '5',
  imageUrl: ''
}

function Inventory({ showToast }) {
  const { settings } = useApp()
  const currency = settings.currency || 'د.ع'
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStock, setFilterStock] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [productForm, setProductForm] = useState(initialProductForm)
  const [showStockModal, setShowStockModal] = useState(false)
  const [stockProduct, setStockProduct] = useState(null)
  const [stockChange, setStockChange] = useState('')
  const [stockAction, setStockAction] = useState('add')
  const [imagePreview, setImagePreview] = useState(null)
  const [imageData, setImageData] = useState(null)
  const fileInputRef = useRef(null)

  useEffect(() => {
    loadProducts()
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

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.nameEn?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.barcode?.includes(searchQuery)
    const matchesStock = filterStock === 'all' ||
      (filterStock === 'out' && product.quantity === 0) ||
      (filterStock === 'low' && product.quantity > 0 && product.quantity <= product.minStock) ||
      (filterStock === 'available' && product.quantity > product.minStock)
    return matchesSearch && matchesStock
  })

  const categories = [...new Set(products.map(p => p.category).filter(Boolean))]

  const openAddModal = () => {
    setEditingProduct(null)
    setProductForm(initialProductForm)
    setShowModal(true)
  }

  const openEditModal = (product) => {
    setEditingProduct(product)
    setProductForm({
      nameAr: product.nameAr,
      nameEn: product.nameEn || '',
      barcode: product.barcode || '',
      category: product.category || '',
      purchasePrice: product.purchasePrice?.toString() || '',
      salePrice: product.salePrice?.toString() || '',
      quantity: product.quantity?.toString() || '',
      minStock: product.minStock?.toString() || '5',
      imageUrl: product.imageUrl || ''
    })
    setImagePreview(product.imageUrl || null)
    setImageData(product.imageUrl || null)
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingProduct(null)
    setProductForm(initialProductForm)
    setImagePreview(null)
    setImageData(null)
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      showToast('الرجاء اختيار ملف صورة', 'warning')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const base64 = event.target.result
      setImagePreview(base64)
      setImageData(base64)
      setProductForm(prev => ({ ...prev, imageUrl: base64 }))
    }
    reader.readAsDataURL(file)
  }

  const removeImage = () => {
    setImagePreview(null)
    setImageData(null)
    setProductForm(prev => ({ ...prev, imageUrl: '' }))
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setProductForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!productForm.nameAr || !productForm.salePrice) {
      showToast('الرجاء ملء الحقول المطلوبة', 'warning')
      return
    }

    try {
      const productData = {
        id: editingProduct?.id || crypto.randomUUID(),
        nameAr: productForm.nameAr,
        nameEn: productForm.nameEn,
        barcode: productForm.barcode,
        category: productForm.category,
        purchasePrice: parseFloat(productForm.purchasePrice) || 0,
        salePrice: parseFloat(productForm.salePrice),
        quantity: parseInt(productForm.quantity) || 0,
        minStock: parseInt(productForm.minStock) || 5,
        imageUrl: productForm.imageUrl
      }

      if (window.electronAPI) {
        const result = await window.electronAPI.dbQuery({
          method: editingProduct ? 'update' : 'insert',
          table: 'products',
          data: productData
        })
        
        if (result.success) {
          showToast(editingProduct ? 'تم تحديث المنتج بنجاح' : 'تم إضافة المنتج بنجاح', 'success')
          closeModal()
          loadProducts()
        } else {
          showToast(result.error || 'حدث خطأ', 'error')
        }
      }
    } catch (error) {
      console.error('Save product error:', error)
      showToast('حدث خطأ أثناء الحفظ', 'error')
    }
  }

  const handleDelete = async (product) => {
    if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return
    
    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.dbQuery({
          method: 'delete',
          table: 'products',
          data: { id: product.id }
        })
        
        if (result.success) {
          showToast('تم حذف المنتج بنجاح', 'success')
          loadProducts()
        } else {
          showToast(result.error || 'حدث خطأ', 'error')
        }
      }
    } catch (error) {
      console.error('Delete product error:', error)
      showToast('حدث خطأ أثناء الحذف', 'error')
    }
  }

  const openStockModal = (product) => {
    setStockProduct(product)
    setStockChange('')
    setStockAction('add')
    setShowStockModal(true)
  }

  const updateStock = async () => {
    if (!stockChange || parseInt(stockChange) <= 0) {
      showToast('الرجاء إدخال كمية صحيحة', 'warning')
      return
    }

    try {
      const newQty = stockAction === 'add' 
        ? stockProduct.quantity + parseInt(stockChange)
        : stockProduct.quantity - parseInt(stockChange)

      if (newQty < 0) {
        showToast('الكمية المطلوبة غير متوفرة', 'warning')
        return
      }

      if (window.electronAPI) {
        const result = await window.electronAPI.dbQuery({
          method: 'update',
          table: 'products',
          data: { ...stockProduct, quantity: newQty }
        })
        
        if (result.success) {
          showToast('تم تحديث المخزون بنجاح', 'success')
          setShowStockModal(false)
          loadProducts()
        } else {
          showToast(result.error || 'حدث خطأ', 'error')
        }
      }
    } catch (error) {
      console.error('Update stock error:', error)
      showToast('حدث خطأ أثناء التحديث', 'error')
    }
  }

  const formatCurrency = (amount) => {
     return Number(amount || 0).toLocaleString('ar-SA', { minimumFractionDigits: 2 }) + ' ' + currency
  }

  const getStockStatus = (product) => {
    if (product.quantity === 0) return { label: 'نفذ', class: 'out' }
    if (product.quantity <= product.minStock) return { label: 'منخفض', class: 'low' }
    return { label: 'متوفر', class: 'available' }
  }

  return (
    <div className="inventory-page">
      <div className="page-header">
        <h1 className="page-title">المخزون</h1>
        <button className="btn btn-primary" onClick={openAddModal}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          إضافة منتج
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
            placeholder="ابحث بالاسم أو الباركود..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
        <select
          className="input-field filter-select"
          value={filterStock}
          onChange={(e) => setFilterStock(e.target.value)}
        >
          <option value="all">جميع المنتجات</option>
          <option value="available">متوفر</option>
          <option value="low">منخفض المخزون</option>
          <option value="out">نفذ</option>
        </select>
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
                <th>المنتج</th>
                <th>الباركود</th>
                <th>الفئة</th>
                <th>سعر الشراء</th>
                <th>سعر البيع</th>
                <th>المخزون</th>
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="8" className="empty-cell">
                    <div className="empty-state">
                      <p>لا توجد منتجات</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map(product => {
                  const status = getStockStatus(product)
                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="product-cell">
                          <span className="product-name">{product.nameAr}</span>
                          {product.nameEn && <span className="product-name-en">{product.nameEn}</span>}
                        </div>
                      </td>
                      <td>{product.barcode || '-'}</td>
                      <td>{product.category || '-'}</td>
                      <td>{formatCurrency(product.purchasePrice)}</td>
                      <td className="price-cell">{formatCurrency(product.salePrice)}</td>
                      <td>{product.quantity}</td>
                      <td>
                        <span className={`stock-badge ${status.class}`}>{status.label}</span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button className="btn btn-ghost btn-sm" onClick={() => openStockModal(product)}>
                            مخزون
                          </button>
                          <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(product)}>
                            تعديل
                          </button>
                          <button className="btn btn-ghost btn-sm text-danger" onClick={() => handleDelete(product)}>
                            حذف
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'}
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
                <div className="form-row">
                  <div className="input-group">
                    <label className="input-label">اسم المنتج (عربي) *</label>
                    <input
                      type="text"
                      name="nameAr"
                      className="input-field"
                      value={productForm.nameAr}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">اسم المنتج (إنجليزي)</label>
                    <input
                      type="text"
                      name="nameEn"
                      className="input-field"
                      value={productForm.nameEn}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="input-group">
                    <label className="input-label">الباركود</label>
                    <input
                      type="text"
                      name="barcode"
                      className="input-field"
                      value={productForm.barcode}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">الفئة</label>
                    <input
                      type="text"
                      name="category"
                      className="input-field"
                      value={productForm.category}
                      onChange={handleInputChange}
                      list="categories"
                    />
                    <datalist id="categories">
                      {categories.map(cat => <option key={cat} value={cat} />)}
                    </datalist>
                  </div>
                </div>
                <div className="form-row">
                  <div className="input-group">
                    <label className="input-label">سعر الشراء</label>
                    <input
                      type="number"
                      name="purchasePrice"
                      className="input-field"
                      value={productForm.purchasePrice}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">سعر البيع *</label>
                    <input
                      type="number"
                      name="salePrice"
                      className="input-field"
                      value={productForm.salePrice}
                      onChange={handleInputChange}
                      step="0.01"
                      min="0"
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="input-group">
                    <label className="input-label">الكمية</label>
                    <input
                      type="number"
                      name="quantity"
                      className="input-field"
                      value={productForm.quantity}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                  <div className="input-group">
                    <label className="input-label">الحد الأدنى للمخزون</label>
                    <input
                      type="number"
                      name="minStock"
                      className="input-field"
                      value={productForm.minStock}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="input-group full-width">
                    <label className="input-label">صورة المنتج</label>
                    <div className="image-upload-container">
                      {imagePreview ? (
                        <div className="image-preview-container">
                          <img src={imagePreview} alt="Preview" className="image-preview" />
                          <button type="button" className="remove-image-btn" onClick={removeImage}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                              <line x1="18" y1="6" x2="6" y2="18" />
                              <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                            حذف
                          </button>
                        </div>
                      ) : (
                        <div className="image-upload-placeholder" onClick={() => fileInputRef.current?.click()}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="40" height="40">
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <polyline points="21 15 16 10 5 21" />
                          </svg>
                          <span>اضغط لرفع صورة</span>
                          <span className="upload-hint">PNG, JPG حتى 2MB</span>
                        </div>
                      )}
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleImageUpload}
                        style={{ display: 'none' }}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeModal}>
                  إلغاء
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'حفظ التعديلات' : 'إضافة المنتج'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showStockModal && stockProduct && (
        <div className="modal-overlay" onClick={() => setShowStockModal(false)}>
          <div className="modal-content stock-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">تعديل المخزون</h3>
              <button className="modal-close" onClick={() => setShowStockModal(false)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <div className="stock-product-info">
                <p className="stock-product-name">{stockProduct.nameAr}</p>
                <p className="stock-current">المخزون الحالي: <strong>{stockProduct.quantity}</strong></p>
              </div>
              <div className="stock-action-tabs">
                <button
                  className={`stock-action-tab ${stockAction === 'add' ? 'active' : ''}`}
                  onClick={() => setStockAction('add')}
                >
                  إضافة
                </button>
                <button
                  className={`stock-action-tab ${stockAction === 'remove' ? 'active' : ''}`}
                  onClick={() => setStockAction('remove')}
                >
                  خصم
                </button>
              </div>
              <input
                type="number"
                className="input-field"
                placeholder="الكمية"
                value={stockChange}
                onChange={(e) => setStockChange(e.target.value)}
                min="1"
              />
              <p className="stock-preview">
                المخزون الجديد: <strong>
                  {stockAction === 'add' 
                    ? stockProduct.quantity + (parseInt(stockChange) || 0)
                    : stockProduct.quantity - (parseInt(stockChange) || 0)
                  }
                </strong>
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowStockModal(false)}>
                إلغاء
              </button>
              <button className="btn btn-primary" onClick={updateStock}>
                تأكيد
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Inventory
