const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Database operations
  dbQuery: (params) => ipcRenderer.invoke('db-query', params),
  
  // Sales
  createSale: (data) => ipcRenderer.invoke('create-sale', data),
  getSales: () => ipcRenderer.invoke('get-sales'),
  getSaleItems: (saleId) => ipcRenderer.invoke('get-sale-items', saleId),
  
  // Dashboard & Reports
  getDashboardStats: () => ipcRenderer.invoke('get-dashboard-stats'),
  getReport: (params) => ipcRenderer.invoke('get-report', params),
  
  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
  
  // Categories
  getCategories: () => ipcRenderer.invoke('get-categories'),
  addCategory: (categoryData) => ipcRenderer.invoke('add-category', categoryData),
  
  // Expenses
  getExpenses: (params) => ipcRenderer.invoke('get-expenses', params),
  addExpense: (expenseData) => ipcRenderer.invoke('add-expense', expenseData),
  
  // Printing
  printInvoice: (invoiceData) => ipcRenderer.invoke('print-invoice', invoiceData),
  
  // Menu events
  onMenuAction: (callback) => ipcRenderer.on('menu-backup', () => callback('backup')),
  onMenuAbout: (callback) => ipcRenderer.on('menu-about', () => callback())
});
