# Kemo Phone POS - Specification Document

## 1. Project Overview

### Project Name
Kemo Phone POS (نقطة بيع كيمو فون)

### Project Type
Desktop Point of Sale Application

### Core Feature Summary
A professional, RTL Arabic desktop POS system for mobile phone retail shops, featuring sales management, inventory tracking, invoice generation, and daily reports with an Apple-inspired clean interface.

### Target Users
- Retail shop cashiers and salespeople
- Shop managers
- Business owners monitoring daily operations

---

## 2. UI/UX Specification

### Window Configuration
- **Main Window**: 1280x800 minimum, resizable
- **Window Frame**: Standard native frame with custom styling
- **RTL Support**: Full right-to-left layout across all interfaces

### Layout Structure
```
┌─────────────────────────────────────────────────────────┐
│  Header (Logo + Title + User Info + Clock)              │
├──────────┬──────────────────────────────────────────────┤
│          │                                              │
│  Sidebar │           Main Content Area                  │
│   (Nav)  │                                              │
│          │                                              │
│          │                                              │
├──────────┴──────────────────────────────────────────────┤
│  Footer (Status Bar + Version)                           │
└─────────────────────────────────────────────────────────┘
```

### Visual Design

#### Color Palette
| Color | Name | Hex Code | Usage |
|-------|------|----------|-------|
| Primary Blue | أزرق رئيسي | #0066CC | Primary actions, links, highlights |
| Primary Red | أحمر رئيسي | #E63946 | Sale buttons, alerts, important actions |
| White | أبيض | #FFFFFF | Backgrounds, cards |
| Light Gray | رمادي فاتح | #F5F7FA | Page backgrounds |
| Dark Gray | رمادي داكن | #2C3E50 | Primary text |
| Medium Gray | رمادي متوسط | #7F8C8D | Secondary text |
| Success Green | أخضر | #27AE60 | Success states, in-stock |
| Warning Orange | برتقالي | #F39C12 | Warnings, low stock |
| Border Gray | حدود | #E0E6ED | Card borders, dividers |

#### Typography
- **Primary Font**: 'Tajawal' (Google Fonts) - Arabic optimized
- **Fallback**: 'Segoe UI', Arial, sans-serif
- **Font Sizes**:
  - H1 (Page Title): 28px, bold
  - H2 (Section Title): 22px, semibold
  - H3 (Card Title): 18px, semibold
  - Body: 16px, regular
  - Small: 14px, regular
  - Caption: 12px, regular

#### Spacing System
- Base unit: 8px
- Margins: 16px, 24px, 32px
- Padding: 8px, 12px, 16px, 24px
- Border radius: 8px (small), 12px (medium), 16px (large)
- Card shadow: 0 2px 8px rgba(0,0,0,0.08)

#### Visual Effects
- Card hover: translateY(-2px) with shadow increase
- Button hover: brightness(1.05)
- Transition duration: 200ms ease
- Focus ring: 2px solid #0066CC with 2px offset

### Components

#### Navigation Sidebar
- Width: 240px
- Background: White
- Nav items: Icon (24px) + Label
- Active state: Blue background (#E6F0FA), blue text
- Hover state: Light gray background (#F5F7FA)
- Collapsed mode: 64px width with icons only

#### Buttons
| Type | Background | Text | Border | Usage |
|------|------------|------|--------|-------|
| Primary | #E63946 | White | None | Main sale actions |
| Secondary | #0066CC | White | None | Secondary actions |
| Outline | White | #0066CC | 1px #0066CC | Cancel, back |
| Ghost | Transparent | #0066CC | None | Tertiary actions |

- **Button Sizes**: Small (32px), Medium (40px), Large (48px)
- **Border Radius**: 8px
- **States**: Hover (brightness 1.05), Active (scale 0.98), Disabled (opacity 0.5)

#### Cards
- Background: White
- Border: 1px solid #E0E6ED
- Border radius: 12px
- Padding: 16px
- Shadow: 0 2px 8px rgba(0,0,0,0.08)

#### Input Fields
- Height: 44px
- Border: 1px solid #E0E6ED
- Border radius: 8px
- Focus: Border #0066CC, shadow 0 0 0 3px rgba(0,102,204,0.1)
- Placeholder color: #7F8C8D

#### Tables
- Header: #F5F7FA background, bold text
- Rows: Alternating white/#FAFAFA
- Row hover: #F0F4F8
- Cell padding: 12px 16px
- Border: 1px solid #E0E6ED

#### Modal Dialogs
- Overlay: rgba(0,0,0,0.5)
- Content background: White
- Border radius: 16px
- Max width: 500px
- Padding: 24px

---

## 3. Functional Specification

### Navigation Structure
1. **لوحة التحكم** (Dashboard) - Default view
2. **البيع** (Sales) - POS interface
3. **المخزون** (Inventory) - Product management
4. **الفواتير** (Invoices) - Invoice history
5. **التقارير** (Reports) - Sales reports
6. **العملاء** (Customers) - Customer management
7. **الإعدادات** (Settings) - App configuration

### Core Features

#### 3.1 Dashboard (لوحة التحكم)
- **Quick Stats Cards**:
  - مبيعات اليوم (Today's Sales) - Total amount
  - عدد العمليات (Transactions) - Count
  - المنتجات (Products) - Total items
  - العملاء (Customers) - Total registered
  
- **Recent Transactions List**: Last 10 sales with quick view
- **Low Stock Alert**: Products below threshold
- **Quick Action Buttons**: New Sale, Add Product, View Reports

#### 3.2 Sales Module (البيع)
- **Product Search**: Real-time search with barcode support
- **Product Grid/List**: Display available products with images
- **Cart Panel**:
  - Current items list with quantities
  - Quantity adjustment (+/-)
  - Remove item
  - Subtotal, tax, total calculation
  
- **Customer Selection**: Optional customer assignment
- **Payment Actions**:
  - نقدي (Cash)
  - بطاقة (Card)
  - تحويل بنكي (Bank Transfer)
  
- **Complete Sale**: Generate invoice, print option
- **Clear/Reset Cart**: Start new transaction

#### 3.3 Inventory Management (المخزون)
- **Product List**: Table view with:
  - Product image thumbnail
  - Product name (Arabic/English)
  - SKU/Barcode
  - Category
  - Price (buy/sell)
  - Stock quantity
  - Status indicator (In Stock/Low/Out)
  
- **Search & Filter**:
  - Text search (name, barcode)
  - Category filter
  - Stock status filter
  
- **Product Actions**:
  - إضافة منتج (Add Product)
  - تعديل (Edit)
  - حذف (Delete)
  - تعديل المخزون (Update Stock)
  
- **Add/Edit Product Form**:
  - Product name (Arabic)
  - Product name (English)
  - Barcode/SKU
  - Category (dropdown)
  - Purchase price
  - Sale price
  - Initial quantity
  - Minimum stock threshold
  - Product image (optional)

#### 3.4 Invoice Management (الفواتير)
- **Invoice List**: Searchable, filterable table
  - Invoice number
  - Date & time
  - Customer name
  - Total amount
  - Payment method
  - Status (completed/returned)
  
- **Invoice Actions**:
  - عرض (View details)
  - طباعة (Print)
  - إرجاع (Return items)
  
- **Invoice Detail View**:
  - Full invoice information
  - Itemized list
  - Payment summary
  - Print-friendly layout

#### 3.5 Reports (التقارير)
- **Daily Sales Report**:
  - Date selector
  - Total sales amount
  - Transaction count
  - Average transaction value
  - Top selling products
  
- **Sales by Payment Method**: Breakdown chart
- **Export Options**: Print, PDF export

#### 3.6 Customer Management (العملاء)
- **Customer List**: Table with search
- **Customer Fields**:
  - Name
  - Phone number
  - Email (optional)
  - Address (optional)
  - Total purchases
  - Member since
  
- **Add/Edit Customer**: Form modal
- **Customer Purchase History**: View past transactions

#### 3.7 Settings (الإعدادات)
- **Shop Information**: Name, logo, address
- **Tax Settings**: Tax percentage
- **Receipt Settings**: Header text, footer message
- **Data Backup**: Export/Import data

### Data Models

#### Product
```javascript
{
  id: string,
  nameAr: string,
  nameEn: string,
  barcode: string,
  category: string,
  purchasePrice: number,
  salePrice: number,
  quantity: number,
  minStock: number,
  imageUrl: string,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

#### Sale/Transaction
```javascript
{
  id: string,
  invoiceNumber: string,
  date: timestamp,
  customerId: string | null,
  items: [{
    productId: string,
    productName: string,
    quantity: number,
    unitPrice: number,
    total: number
  }],
  subtotal: number,
  taxAmount: number,
  total: number,
  paymentMethod: 'cash' | 'card' | 'bank_transfer',
  status: 'completed' | 'returned',
  createdBy: string
}
```

#### Customer
```javascript
{
  id: string,
  name: string,
  phone: string,
  email: string,
  address: string,
  totalPurchases: number,
  createdAt: timestamp
}
```

### Edge Cases
- Empty cart submission: Show warning
- Product out of stock: Show alert, prevent adding
- Insufficient stock for quantity: Allow partial, show warning
- Network/database errors: Show error toast, allow retry
- Print failure: Show fallback message with invoice number
- Search no results: Show "لا توجد نتائج" message
- Form validation: Inline error messages in Arabic

---

## 4. Technical Architecture

### Technology Stack
- **Framework**: Electron 28+
- **Frontend**: React 18+
- **State Management**: React Context + useReducer
- **Styling**: CSS Modules with CSS Variables
- **Database**: SQLite via better-sqlite3 (local storage)
- **Build Tool**: Vite
- **Packaging**: electron-builder

### Project Structure
```
kemo-phone-pos/
├── electron/
│   ├── main.js           # Main process
│   ├── preload.js        # Preload script
│   └── database.js       # SQLite operations
├── src/
│   ├── components/       # Reusable UI components
│   ├── pages/            # Page components
│   ├── context/          # React contexts
│   ├── hooks/            # Custom hooks
│   ├── services/         # API/business logic
│   ├── styles/           # CSS files
│   ├── utils/            # Utility functions
│   ├── locales/          # Arabic translations
│   ├── assets/           # Images, fonts
│   └── App.jsx           # Root component
├── public/
├── package.json
├── vite.config.js
├── electron-builder.json
└── SPEC.md
```

---

## 5. Acceptance Criteria

### Visual Checkpoints
- [ ] All text displays in Arabic with proper RTL alignment
- [ ] Color palette matches specification (red, blue, white theme)
- [ ] Typography uses Tajawal font with correct sizes
- [ ] Cards have proper shadows and border radius
- [ ] Buttons show correct colors and hover states
- [ ] Sidebar navigation highlights active section
- [ ] Tables are properly aligned and readable

### Functional Checkpoints
- [ ] Dashboard displays accurate statistics
- [ ] Products can be added, edited, and deleted
- [ ] Cart calculations (subtotal, tax, total) are correct
- [ ] Sales complete successfully and create invoices
- [ ] Invoice printing works correctly
- [ ] Search and filter functions work properly
- [ ] Reports show accurate daily data
- [ ] Customer management CRUD operations work
- [ ] Data persists between application restarts

### Performance Criteria
- [ ] Application starts within 3 seconds
- [ ] UI interactions respond within 100ms
- [ ] Database operations complete within 500ms
- [ ] Smooth scrolling and transitions

---

## 6. Arabic UI Strings

### Navigation
- لوحة التحكم - Dashboard
- البيع - Sales
- المخزون - Inventory
- الفواتير - Invoices
- التقارير - Reports
- العملاء - Customers
- الإعدادات - Settings

### Common Actions
- إضافة - Add
- تعديل - Edit
- حذف - Delete
- حفظ - Save
- إلغاء - Cancel
- طباعة - Print
- بحث - Search
- تصدير - Export
- استيراد - Import

### Status Messages
- جاري التحميل... - Loading...
- تم الحفظ بنجاح - Saved successfully
- هل أنت متأكد؟ - Are you sure?
- لا توجد نتائج - No results found
- العملية ناجحة - Operation successful
