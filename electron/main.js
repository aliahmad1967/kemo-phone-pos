const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('path');
const log = require('electron-log');
const Database = require('./database');

log.initialize();
log.info('Application starting...');

let mainWindow;
let db;

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1280,
    minHeight: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    rtl: true,
    show: false,
    backgroundColor: '#F5F7FA'
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    log.info('Main window displayed');
  });

  const isDev = !app.isPackaged;
  
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
      .catch(() => mainWindow.loadFile(path.join(__dirname, '../dist/index.html')));
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  createMenu();
}

function createMenu() {
  const template = [
    {
      label: 'ملف',
      submenu: [
        { label: 'نسخ احتياطي', click: () => mainWindow.webContents.send('menu-backup') },
        { type: 'separator' },
        { label: 'خروج', role: 'quit' }
      ]
    },
    {
      label: 'تحرير',
      submenu: [
        { label: 'تراجع', role: 'undo' },
        { label: 'إعادة', role: 'redo' },
        { type: 'separator' },
        { label: 'قص', role: 'cut' },
        { label: 'نسخ', role: 'copy' },
        { label: 'لصق', role: 'paste' }
      ]
    },
    {
      label: 'عرض',
      submenu: [
        { label: 'إعادة تحميل', role: 'reload' },
        { label: 'تكبير', role: 'zoomIn' },
        { label: 'تصغير', role: 'zoomOut' },
        { type: 'separator' },
        { label: 'ملء الشاشة', role: 'togglefullscreen' }
      ]
    },
    {
      label: 'مساعدة',
      submenu: [
        { label: 'عن البرنامج', click: () => mainWindow.webContents.send('menu-about') }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// IPC Handlers
ipcMain.handle('db-query', (event, { method, table, data }) => {
  try {
    switch(method) {
      case 'getAll':
        return db.getAll(table);
      case 'getById':
        return db.getById(table, data.id);
      case 'insert':
        return db.insert(table, data);
      case 'update':
        return db.update(table, data);
      case 'delete':
        return db.delete(table, data.id);
      case 'search':
        return db.search(table, data.query);
      default:
        return { error: 'Unknown method' };
    }
  } catch (error) {
    log.error('Database query error:', error);
    return { error: error.message };
  }
});

ipcMain.handle('create-sale', (event, saleData) => {
  return db.createSale(saleData);
});

ipcMain.handle('get-sales', () => {
  return db.getSales();
});

ipcMain.handle('get-sale-items', (event, saleId) => {
  return db.getSaleItems(saleId);
});

ipcMain.handle('get-dashboard-stats', () => {
  return db.getDashboardStats();
});

ipcMain.handle('get-report', (event, { startDate, endDate }) => {
  return db.getReport(startDate, endDate);
});

ipcMain.handle('get-settings', () => {
  return db.getSettings();
});

ipcMain.handle('save-settings', (event, settings) => {
  return db.saveSettings(settings);
});

ipcMain.handle('get-categories', () => {
  return db.getCategories();
});

ipcMain.handle('add-category', (event, categoryData) => {
  return db.addCategory(categoryData);
});

ipcMain.handle('get-expenses', (event, { startDate, endDate }) => {
  return db.getExpenses(startDate, endDate);
});

ipcMain.handle('add-expense', (event, expenseData) => {
  return db.addExpense(expenseData);
});

ipcMain.handle('print-invoice', async (event, invoiceData) => {
  try {
    const printHtml = generateInvoiceHTML(invoiceData);
    
    const printWindow = new BrowserWindow({ width: 400, height: 600, show: false });
    printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(printHtml)}`);
    
    printWindow.webContents.once('did-finish-load', () => {
      printWindow.webContents.print({ silent: false, printBackground: true }, (success, errorType) => {
        printWindow.close();
        if (!success) log.error('Print error:', errorType);
      });
    });
    
    return { success: true };
  } catch (error) {
    log.error('Print error:', error);
    return { error: error.message };
  }
});

function generateInvoiceHTML(invoice) {
  const items = invoice.items || [];
  const itemsHTML = items.map(item => `
    <tr>
      <td>${item.productName}</td>
      <td>${item.quantity}</td>
      <td>${item.unitPrice.toFixed(2)}</td>
      <td>${item.total.toFixed(2)}</td>
    </tr>
  `).join('');
  
  return `
    <!DOCTYPE html>
    <html dir="rtl">
    <head>
      <meta charset="UTF-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, sans-serif; padding: 20px; font-size: 14px; direction: rtl; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #0066CC; padding-bottom: 15px; }
        .header h1 { color: #E63946; font-size: 24px; margin-bottom: 5px; }
        .header p { color: #666; }
        .info { margin-bottom: 15px; }
        .info p { margin: 3px 0; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { padding: 8px; text-align: right; border-bottom: 1px solid #ddd; }
        th { background: #f5f5f5; font-weight: bold; }
        .totals { margin-top: 15px; text-align: left; }
        .totals p { margin: 5px 0; font-size: 16px; }
        .totals .total { font-size: 20px; color: #E63946; font-weight: bold; }
        .footer { margin-top: 30px; text-align: center; color: #666; font-size: 12px; }
        @media print { body { padding: 0; } }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${invoice.shopName || 'كيميو فون'}</h1>
        <p>${invoice.invoiceHeader || 'نقطة بيع الهواتف المحمولة'}</p>
      </div>
      <div class="info">
        <p><strong>رقم الفاتورة:</strong> ${invoice.invoiceNumber}</p>
        <p><strong>التاريخ:</strong> ${new Date().toLocaleString('ar-SA')}</p>
        ${invoice.customerName ? `<p><strong>العميل:</strong> ${invoice.customerName}</p>` : ''}
        <p><strong>طريقة الدفع:</strong> ${getPaymentMethodLabel(invoice.paymentMethod)}</p>
      </div>
      <table>
        <thead>
          <tr>
            <th>المنتج</th>
            <th>الكمية</th>
            <th>السعر</th>
            <th>الإجمالي</th>
          </tr>
        </thead>
        <tbody>${itemsHTML}</tbody>
      </table>
      <div class="totals">
        <p>المجموع الفرعي: ${invoice.subtotal.toFixed(2)} ${invoice.currency || 'د.ع'}</p>
        <p>الضريبة (${invoice.taxRate || 15}%): ${invoice.taxAmount.toFixed(2)} ${invoice.currency || 'د.ع'}</p>
        <p class="total">الإجمالي: ${invoice.total.toFixed(2)} ${invoice.currency || 'د.ع'}</p>
      </div>
      <div class="footer">
        <p>${invoice.invoiceFooter || 'شكراً لتعاملكم معنا!'}</p>
        <p>للاستفسارات: ${invoice.shopPhone || '0501234567'}</p>
      </div>
    </body>
    </html>
  `;
}

function getPaymentMethodLabel(method) {
  const labels = {
    cash: 'نقدي',
    card: 'بطاقة',
    bank_transfer: 'تحويل بنكي'
  };
  return labels[method] || method;
}

// App lifecycle
app.whenReady().then(async () => {
  try {
    db = new Database();
    await db.init();
    log.info('Database initialized');
    await createWindow();
    log.info('Application ready');
  } catch (error) {
    log.error('Application startup error:', error);
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (db) db.close();
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.on('before-quit', () => {
  if (db) db.close();
});
