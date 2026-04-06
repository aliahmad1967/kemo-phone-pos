const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const { app } = require('electron');
const log = require('electron-log');

class Database {
  constructor() {
    this.db = null;
    this.dbPath = null;
  }

  async init() {
    try {
      const SQL = await initSqlJs();
      
      const userDataPath = app.getPath('userData');
      this.dbPath = path.join(userDataPath, 'kemophone.db');
      
      log.info('Database path:', this.dbPath);
      
      if (fs.existsSync(this.dbPath)) {
        const buffer = fs.readFileSync(this.dbPath);
        this.db = new SQL.Database(buffer);
        log.info('Database loaded from file');
      } else {
        this.db = new SQL.Database();
        log.info('New database created');
      }
      
      this.createTables();
      this.seedDefaultData();
      this.save();
      
      return true;
    } catch (error) {
      log.error('Database initialization error:', error);
      throw error;
    }
  }

  createTables() {
    this.db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        nameAr TEXT NOT NULL,
        nameEn TEXT,
        barcode TEXT UNIQUE,
        category TEXT,
        purchasePrice REAL DEFAULT 0,
        salePrice REAL NOT NULL,
        quantity INTEGER DEFAULT 0,
        minStock INTEGER DEFAULT 5,
        imageUrl TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
        updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        address TEXT,
        totalPurchases REAL DEFAULT 0,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY,
        invoiceNumber TEXT UNIQUE NOT NULL,
        date TEXT DEFAULT CURRENT_TIMESTAMP,
        customerId TEXT,
        subtotal REAL NOT NULL,
        taxAmount REAL DEFAULT 0,
        total REAL NOT NULL,
        paymentMethod TEXT DEFAULT 'cash',
        status TEXT DEFAULT 'completed',
        createdBy TEXT,
        FOREIGN KEY (customerId) REFERENCES customers(id)
      )
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS sale_items (
        id TEXT PRIMARY KEY,
        saleId TEXT NOT NULL,
        productId TEXT,
        productName TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        unitPrice REAL NOT NULL,
        total REAL NOT NULL,
        FOREIGN KEY (saleId) REFERENCES sales(id),
        FOREIGN KEY (productId) REFERENCES products(id)
      )
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      )
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        nameEn TEXT,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    this.db.run(`
      CREATE TABLE IF NOT EXISTS expenses (
        id TEXT PRIMARY KEY,
        description TEXT NOT NULL,
        amount REAL NOT NULL,
        category TEXT,
        date TEXT DEFAULT CURRENT_TIMESTAMP,
        createdBy TEXT
      )
    `);

    log.info('Database tables created');
  }

  seedDefaultData() {
    const settingsCount = this.db.exec("SELECT COUNT(*) as count FROM settings")[0]?.values[0][0] || 0;
    
    if (settingsCount === 0) {
      const defaultSettings = [
        ['shopName', 'كيميو فون'],
        ['taxRate', '15'],
        ['currency', 'د.ع'],
        ['theme', 'light'],
        ['language', 'ar'],
        ['shopAddress', ''],
        ['shopPhone', ''],
        ['shopEmail', ''],
        ['invoiceHeader', 'نقطة بيع الهواتف المحمولة'],
        ['invoiceFooter', 'شكراً لتعاملكم معنا!']
      ];
      
      const stmt = this.db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)");
      defaultSettings.forEach(([key, value]) => stmt.run([key, value]));
      stmt.free();
      
      log.info('Default settings seeded');
    }

    const productCount = this.db.exec("SELECT COUNT(*) as count FROM products")[0]?.values[0][0] || 0;
    
    if (productCount === 0) {
      this.seedProducts();
      this.seedCustomers();
      this.seedCategories();
      this.seedSales();
      this.seedExpenses();
      log.info('Sample data seeded');
    }
  }

  seedProducts() {
    const products = [
      ['iphone-15-pro-max', 'آيفون 15 برو ماكس', 'iPhone 15 Pro Max', '190199000001', 'هواتف', 4500, 5299, 15, 5, 'https://picsum.photos/seed/iphone15promax/300/300'],
      ['iphone-15', 'آيفون 15', 'iPhone 15', '190199000002', 'هواتف', 3200, 3799, 20, 5, 'https://picsum.photos/seed/iphone15/300/300'],
      ['iphone-15-plus', 'آيفون 15 بلس', 'iPhone 15 Plus', '190199000006', 'هواتف', 3800, 4499, 12, 5, 'https://picsum.photos/seed/iphone15plus/300/300'],
      ['iphone-14', 'آيفون 14', 'iPhone 14', '190199000007', 'هواتف', 2800, 3399, 18, 5, 'https://picsum.photos/seed/iphone14/300/300'],
      ['samsung-s24-ultra', 'سامسونج S24 ألترا', 'Samsung S24 Ultra', '8801643000001', 'هواتف', 4200, 4999, 10, 5, 'https://picsum.photos/seed/samsung24ultra/300/300'],
      ['samsung-s24-plus', 'سامسونج S24 بلس', 'Samsung S24 Plus', '8801643000005', 'هواتف', 3200, 3899, 8, 5, 'https://picsum.photos/seed/samsung24plus/300/300'],
      ['samsung-s24', 'سامسونج S24', 'Samsung S24', '8801643000006', 'هواتف', 2500, 2999, 15, 5, 'https://picsum.photos/seed/samsung24/300/300'],
      ['samsung-a55', 'سامسونج جالكسي A55', 'Samsung Galaxy A55', '8801643000007', 'هواتف', 1400, 1699, 25, 10, 'https://picsum.photos/seed/samsunga55/300/300'],
      ['samsung-a35', 'سامسونج جالكسي A35', 'Samsung Galaxy A35', '8801643000008', 'هواتف', 1100, 1399, 20, 8, 'https://picsum.photos/seed/samsunga35/300/300'],
      ['xiaomi-14', 'شاومي 14', 'Xiaomi 14', '6901234000005', 'هواتف', 2800, 3299, 10, 5, 'https://picsum.photos/seed/xiaomi14/300/300'],
      ['xiaomi-note-13-pro', 'شاومي نوت 13 برو', 'Xiaomi Note 13 Pro', '6901234000006', 'هواتف', 1200, 1499, 25, 10, 'https://picsum.photos/seed/xiaomi13pro/300/300'],
      ['xiaomi-note-13', 'شاومي نوت 13', 'Xiaomi Note 13', '6901234000001', 'هواتف', 700, 899, 30, 10, 'https://picsum.photos/seed/xiaomi13/300/300'],
      ['poco-x6', 'بوكو X6', 'Poco X6', '6901234000007', 'هواتف', 900, 1199, 22, 8, 'https://picsum.photos/seed/pocox6/300/300'],
      ['oppo-find-x7', 'أوبو Find X7', 'Oppo Find X7', '6901234000008', 'هواتف', 3500, 4199, 7, 3, 'https://picsum.photos/seed/oppofindx7/300/300'],
      ['oppo-reno-11', 'أوبو رينو 11', 'Oppo Reno 11', '6901234000002', 'هواتف', 1100, 1349, 12, 5, 'https://picsum.photos/seed/opporeno11/300/300'],
      ['oppo-a78', 'أوبو A78', 'Oppo A78', '6901234000009', 'هواتف', 600, 799, 18, 8, 'https://picsum.photos/seed/oppoa78/300/300'],
      ['huawei-pura-70', 'هواوي Pura 70', 'Huawei Pura 70', '6901234000010', 'هواتف', 3200, 3799, 6, 3, 'https://picsum.photos/seed/huaweipura70/300/300'],
      ['huawei-nova-12i', 'هواوي نوفا 12i', 'Huawei Nova 12i', '6901234000011', 'هواتف', 800, 999, 14, 5, 'https://picsum.photos/seed/huaweinova12i/300/300'],
      ['honor-x9b', 'هونر X9b', 'Honor X9b', '6901234000012', 'هواتف', 1000, 1299, 16, 6, 'https://picsum.photos/seed/honorx9b/300/300'],
      ['realme-gt5-pro', 'ريلمي GT 5 برو', 'Realme GT 5 Pro', '6901234000013', 'هواتف', 2500, 2999, 9, 4, 'https://picsum.photos/seed/realmegt5pro/300/300'],
      ['iphone-case', 'كفر آيفون 15 سيليكون', 'iPhone Case Silicone', 'ACC000001', 'إكسسوارات', 15, 49, 50, 20, 'https://picsum.photos/seed/iphonecase/300/300'],
      ['iphone-case-clear', 'كفر آيفون شفاف', 'iPhone Clear Case', 'ACC000008', 'إكسسوارات', 10, 35, 45, 15, 'https://picsum.photos/seed/clearcase/300/300'],
      ['samsung-case', 'كفر سامسونج', 'Samsung Case', 'ACC000009', 'إكسسوارات', 12, 39, 40, 15, 'https://picsum.photos/seed/samsungcase/300/300'],
      ['fast-charger-65w', 'شاحن سريع 65 واط', '65W Fast Charger', 'ACC000002', 'إكسسوارات', 35, 79, 40, 15, 'https://picsum.photos/seed/charger65w/300/300'],
      ['fast-charger-100w', 'شاحن سريع 100 واط', '100W Fast Charger', 'ACC000010', 'إكسسوارات', 55, 129, 25, 10, 'https://picsum.photos/seed/charger100w/300/300'],
      ['wireless-charger', 'شاحن لاسلكي', 'Wireless Charger', 'ACC000011', 'إكسسوارات', 25, 69, 30, 10, 'https://picsum.photos/seed/wirelesscharger/300/300'],
      ['screen-protector', 'واقي شاشة زجاجي', 'Tempered Glass', 'ACC000003', 'إكسسوارات', 5, 25, 100, 30, 'https://picsum.photos/seed/temperedglass/300/300'],
      ['screen-protector-liquid', 'واقي شاشة سائل', 'Liquid Screen Protector', 'ACC000012', 'إكسسوارات', 3, 19, 80, 25, 'https://picsum.photos/seed/liquidprotector/300/300'],
      ['tws-earbuds', 'سماعات بلوتوث TWS', 'TWS Earbuds', 'ACC000004', 'إكسسوارات', 45, 99, 35, 10, 'https://picsum.photos/seed/twsearbuds/300/300'],
      ['tws-earbuds-pro', 'سماعات TWS برو', 'TWS Earbuds Pro', 'ACC000013', 'إكسسوارات', 85, 179, 20, 8, 'https://picsum.photos/seed/twsearbudspro/300/300'],
      ['neckband', 'سماعة رقبة بلوتوث', 'Neckband', 'ACC000014', 'إكسسوارات', 30, 69, 25, 10, 'https://picsum.photos/seed/neckband/300/300'],
      ['type-c-cable', 'كابل Type-C', 'USB-C Cable', 'ACC000005', 'إكسسوارات', 8, 29, 60, 20, 'https://picsum.photos/seed/typeccable/300/300'],
      ['lightning-cable', 'كابل Lightning', 'Lightning Cable', 'ACC000015', 'إكسسوارات', 10, 35, 40, 15, 'https://picsum.photos/seed/lightningcable/300/300'],
      ['car-mount', 'حامل سيارة مغناطيسي', 'Magnetic Car Mount', 'ACC000006', 'إكسسوارات', 20, 59, 25, 10, 'https://picsum.photos/seed/carmount/300/300'],
      ['car-holder-wireless', 'حامل سيارة لاسلكي', 'Wireless Car Holder', 'ACC000016', 'إكسسوارات', 55, 149, 15, 5, 'https://picsum.photos/seed/wirelesscarholder/300/300'],
      ['powerbank-10k', 'باور بانك 10000', '10000mAh Power Bank', 'ACC000017', 'إكسسوارات', 35, 89, 30, 10, 'https://picsum.photos/seed/powerbank10k/300/300'],
      ['powerbank-20k', 'باور بانك 20000', '20000mAh Power Bank', 'ACC000007', 'إكسسوارات', 55, 129, 18, 10, 'https://picsum.photos/seed/powerbank20k/300/300'],
      ['powerbank-30k', 'باور بانك 30000', '30000mAh Power Bank', 'ACC000018', 'إكسسوارات', 85, 199, 12, 5, 'https://picsum.photos/seed/powerbank30k/300/300'],
      ['airpods-2', 'سماعة AirPods 2', 'Apple AirPods 2', '190199000019', 'إكسسوارات', 350, 449, 15, 5, 'https://picsum.photos/seed/airpods2/300/300'],
      ['airpods-pro', 'سماعة AirPods Pro', 'Apple AirPods Pro', '190199000003', 'إكسسوارات', 750, 899, 8, 5, 'https://picsum.photos/seed/airpodspro/300/300'],
      ['airpods-pro-2', 'AirPods Pro 2', 'Apple AirPods Pro 2', '190199000020', 'إكسسوارات', 850, 999, 10, 5, 'https://picsum.photos/seed/airpodspro2/300/300'],
      ['airpods-max', 'AirPods Max', 'Apple AirPods Max', '190199000021', 'إكسسوارات', 1800, 2199, 4, 2, 'https://picsum.photos/seed/airpodsmax/300/300'],
      ['apple-watch-9', 'ساعة أبل Series 9', 'Apple Watch Series 9', '190199000004', 'ساعات', 1400, 1699, 5, 3, 'https://picsum.photos/seed/applewatch9/300/300'],
      ['apple-watch-ultra', 'ساعة أبل Ultra 2', 'Apple Watch Ultra 2', '190199000022', 'ساعات', 2500, 2999, 3, 2, 'https://picsum.photos/seed/applewatchultra/300/300'],
      ['apple-watch-se', 'ساعة أبل SE', 'Apple Watch SE', '190199000023', 'ساعات', 900, 1199, 6, 3, 'https://picsum.photos/seed/applewatchse/300/300'],
      ['samsung-watch-6', 'ساعة سامسونج Watch 6', 'Samsung Watch 6', '8801643000003', 'ساعات', 900, 1199, 4, 3, 'https://picsum.photos/seed/samsungwatch6/300/300'],
      ['samsung-watch-6-classic', 'سامسونج Watch 6 كلاسيك', 'Samsung Watch 6 Classic', '8801643000009', 'ساعات', 1200, 1499, 3, 2, 'https://picsum.photos/seed/samsungwatch6classic/300/300'],
      ['xiaomi-watch', 'ساعة شاومي', 'Xiaomi Watch', '6901234000024', 'ساعات', 400, 599, 8, 4, 'https://picsum.photos/seed/xiaomiwatch/300/300'],
      ['huawei-watch', 'ساعة هواوي', 'Huawei Watch', '6901234000025', 'ساعات', 600, 799, 6, 3, 'https://picsum.photos/seed/huaweiwatch/300/300'],
      ['ipad-pro', 'آيباد برو', 'iPad Pro', '190199000026', 'أجهزة لوحية', 3800, 4499, 4, 2, 'https://picsum.photos/seed/ipadpro/300/300'],
      ['ipad-air', 'آيباد Air', 'iPad Air', '190199000005', 'أجهزة لوحية', 2200, 2599, 7, 3, 'https://picsum.photos/seed/ipadair/300/300'],
      ['ipad-mini', 'آيباد ميني', 'iPad Mini', '190199000027', 'أجهزة لوحية', 1800, 2199, 5, 2, 'https://picsum.photos/seed/ipadmini/300/300'],
      ['ipad-10', 'آيباد 10', 'iPad 10', '190199000028', 'أجهزة لوحية', 1600, 1999, 6, 3, 'https://picsum.photos/seed/ipad10/300/300'],
      ['samsung-tab-s9', 'تابلت سامسونج Tab S9', 'Samsung Tab S9', '8801643000004', 'أجهزة لوحية', 1800, 2199, 3, 2, 'https://picsum.photos/seed/samsungtabs9/300/300'],
      ['samsung-tab-s9-fe', 'تابلت Tab S9 FE', 'Samsung Tab S9 FE', '8801643000010', 'أجهزة لوحية', 1200, 1499, 5, 2, 'https://picsum.photos/seed/samsungtabs9fe/300/300'],
      ['xiaomi-pad-6', 'تابلت شاومي Pad 6', 'Xiaomi Pad 6', '6901234000029', 'أجهزة لوحية', 1000, 1299, 8, 3, 'https://picsum.photos/seed/xiaomipad6/300/300'],
    ];

    const stmt = this.db.prepare(`
      INSERT INTO products (id, nameAr, nameEn, barcode, category, purchasePrice, salePrice, quantity, minStock, imageUrl)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    products.forEach(p => stmt.run(p));
    stmt.free();
  }

  seedCustomers() {
    const customers = [
      ['cust-001', 'أحمد محمد', '0501234567', 'ahmed@email.com', 'الرياض، حي العليا'],
      ['cust-002', 'فاطمة علي', '0559876543', 'fatima@email.com', 'جدة، حي الروضة'],
      ['cust-003', 'خالد عبدالله', '0541112233', '', 'الدمام، حي الشاطئ'],
      ['cust-004', 'نورة سعد', '0563334455', 'noura@email.com', 'المدينة، حي قباء'],
      ['cust-005', 'محمد حسن', '0533332211', 'mohammad@email.com', 'الرياض، حي الملز'],
      ['cust-006', 'سارة أحمد', '0574443322', 'sara@email.com', 'مكة، حي العزيزية'],
      ['cust-007', 'عبدالله فيصل', '0545554433', '', 'الطائف، حي الهنداوية'],
      ['cust-008', 'ريم خالد', '0556665544', 'reem@email.com', 'ينبع، حي الصناعية'],
      ['cust-009', 'يوسف عمر', '0537776655', 'yousef@email.com', 'الرياض، حي النرجس'],
      ['cust-010', 'لمى عبدالله', '0568887766', 'lama@email.com', 'الجبيل، حي الروضة'],
      ['cust-011', 'تركي ناصر', '0549998877', '', 'تبوك، حي العليا'],
      ['cust-012', 'هند محمد', '0571110099', 'hind@email.com', 'أبها، حي المنامة'],
    ];

    const stmt = this.db.prepare(`
      INSERT INTO customers (id, name, phone, email, address)
      VALUES (?, ?, ?, ?, ?)
    `);
    
    customers.forEach(c => stmt.run(c));
    stmt.free();
  }

  seedCategories() {
    const categories = [
      ['cat-001', 'هواتف', 'Phones'],
      ['cat-002', 'إكسسوارات', 'Accessories'],
      ['cat-003', 'ساعات', 'Watches'],
      ['cat-004', 'أجهزة لوحية', 'Tablets'],
    ];

    const stmt = this.db.prepare(`
      INSERT INTO categories (id, name, nameEn)
      VALUES (?, ?, ?)
    `);
    
    categories.forEach(c => stmt.run(c));
    stmt.free();
  }

  seedSales() {
    const products = this.getAll('products');
    const customers = this.getAll('customers');
    
    if (products.length === 0) return;

    const paymentMethods = ['cash', 'card', 'bank_transfer'];
    const statuses = ['completed', 'completed', 'completed', 'completed', 'returned'];
    
    const saleTemplates = [
      { items: 1, subtotal: 0, name: 'آيفون 15 برو ماكس' },
      { items: 2, subtotal: 0, name: 'كفر + شاحن' },
      { items: 3, subtotal: 0, name: 'طقم إكسسوارات' },
    ];

    for (let day = 30; day >= 0; day--) {
      const salesCount = Math.floor(Math.random() * 8) + 3;
      
      for (let i = 0; i < salesCount; i++) {
        const saleId = `sale-${day}-${i}-${Date.now()}`;
        const invoiceDate = new Date();
        invoiceDate.setDate(invoiceDate.getDate() - day);
        invoiceDate.setHours(Math.floor(Math.random() * 12) + 8);
        invoiceDate.setMinutes(Math.floor(Math.random() * 60));
        
        const customer = Math.random() > 0.3 ? customers[Math.floor(Math.random() * customers.length)] : null;
        const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        
        const itemsCount = Math.floor(Math.random() * 3) + 1;
        let subtotal = 0;
        const saleItems = [];
        
        for (let j = 0; j < itemsCount; j++) {
          const product = products[Math.floor(Math.random() * products.length)];
          const quantity = Math.floor(Math.random() * 2) + 1;
          const itemTotal = product.salePrice * quantity;
          subtotal += itemTotal;
          
          saleItems.push({
            id: `item-${saleId}-${j}`,
            saleId,
            productId: product.id,
            productName: product.nameAr,
            quantity,
            unitPrice: product.salePrice,
            total: itemTotal
          });
        }
        
        const taxRate = 0.15;
        const taxAmount = subtotal * taxRate;
        const total = subtotal + taxAmount;
        
        const invoiceNumber = `INV-${invoiceDate.toISOString().slice(0, 10).replace(/-/g, '')}-${String(i + 1).padStart(4, '0')}`;
        
        this.db.run(`
          INSERT INTO sales (id, invoiceNumber, date, customerId, subtotal, taxAmount, total, paymentMethod, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [saleId, invoiceNumber, invoiceDate.toISOString(), customer?.id || null, subtotal, taxAmount, total, paymentMethod, status]);
        
        saleItems.forEach(item => {
          this.db.run(`
            INSERT INTO sale_items (id, saleId, productId, productName, quantity, unitPrice, total)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `, [item.id, item.saleId, item.productId, item.productName, item.quantity, item.unitPrice, item.total]);
        });
        
        if (customer && status === 'completed') {
          this.db.run(`UPDATE customers SET totalPurchases = totalPurchases + ? WHERE id = ?`, [total, customer.id]);
        }
      }
    }
    
    log.info('Sample sales seeded');
  }

  seedExpenses() {
    const expenseCategories = ['إيجار', 'كهرباء', 'ماء', 'إنترنت', 'رواتب', 'نظافة', 'صيانة', 'تأمين', 'مصاريف أخرى'];
    const descriptions = {
      'إيجار': ['إيجار المحل', 'إيجار المخزن'],
      'كهرباء': ['فاتورة الكهرباء', 'استهلاك كهرباء'],
      'ماء': ['فاتورة المياه'],
      'إنترنت': ['اشتراك الإنترنت', 'تجديد الإنترنت'],
      'رواتب': ['راتب الموظف', 'مكافأة نهاية الشهر'],
      'نظافة': ['مستلزمات النظافة', 'خدمات التنظيف'],
      'صيانة': ['صيانة设备', 'إصلاح']
    };
    
    for (let day = 30; day >= 0; day--) {
      const expensesCount = Math.floor(Math.random() * 3);
      
      for (let i = 0; i < expensesCount; i++) {
        const expenseDate = new Date();
        expenseDate.setDate(expenseDate.getDate() - day);
        
        const category = expenseCategories[Math.floor(Math.random() * expenseCategories.length)];
        const descOptions = descriptions[category] || [category];
        const description = descOptions[Math.floor(Math.random() * descOptions.length)];
        const amount = Math.floor(Math.random() * 500) + 50;
        
        const expenseId = `exp-${day}-${i}-${Date.now()}`;
        
        this.db.run(`
          INSERT INTO expenses (id, description, amount, category, date)
          VALUES (?, ?, ?, ?, ?)
        `, [expenseId, description, amount, category, expenseDate.toISOString()]);
      }
    }
    
    log.info('Sample expenses seeded');
  }

  save() {
    try {
      const data = this.db.export();
      const buffer = Buffer.from(data);
      fs.writeFileSync(this.dbPath, buffer);
      log.info('Database saved');
    } catch (error) {
      log.error('Save error:', error);
    }
  }

  // Generic query methods
  getAll(table) {
    try {
      const result = this.db.exec(`SELECT * FROM ${table}`);
      if (result.length === 0) return [];
      return this.rowsToObjects(result[0]);
    } catch (error) {
      log.error('getAll error:', error);
      return [];
    }
  }

  getById(table, id) {
    try {
      const stmt = this.db.prepare(`SELECT * FROM ${table} WHERE id = ?`);
      stmt.bind([id]);
      if (stmt.step()) {
        const row = stmt.getAsObject();
        stmt.free();
        return row;
      }
      stmt.free();
      return null;
    } catch (error) {
      log.error('getById error:', error);
      return null;
    }
  }

  insert(table, data) {
    try {
      const fields = Object.keys(data);
      const values = Object.values(data);
      const placeholders = fields.map(() => '?').join(', ');
      
      const stmt = this.db.prepare(`INSERT INTO ${table} (${fields.join(', ')}) VALUES (${placeholders})`);
      stmt.run(values);
      stmt.free();
      this.save();
      return { success: true, data };
    } catch (error) {
      log.error('insert error:', error);
      return { error: error.message };
    }
  }

  update(table, data) {
    try {
      const { id, ...fields } = data;
      const setClause = Object.keys(fields).map(k => `${k} = ?`).join(', ');
      const values = [...Object.values(fields), id];
      
      const stmt = this.db.prepare(`UPDATE ${table} SET ${setClause} WHERE id = ?`);
      stmt.run(values);
      stmt.free();
      this.save();
      return { success: true };
    } catch (error) {
      log.error('update error:', error);
      return { error: error.message };
    }
  }

  delete(table, id) {
    try {
      const stmt = this.db.prepare(`DELETE FROM ${table} WHERE id = ?`);
      stmt.run([id]);
      stmt.free();
      this.save();
      return { success: true };
    } catch (error) {
      log.error('delete error:', error);
      return { error: error.message };
    }
  }

  search(table, query) {
    try {
      const searchFields = {
        products: ['nameAr', 'nameEn', 'barcode'],
        customers: ['name', 'phone', 'email']
      };
      
      const fields = searchFields[table] || ['name'];
      const conditions = fields.map(() => `${table}.${_} LIKE ?`).join(' OR ');
      const values = fields.map(() => `%${query}%`);
      
      const stmt = this.db.prepare(`SELECT * FROM ${table} WHERE ${conditions}`);
      stmt.bind(values);
      
      const results = [];
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      stmt.free();
      return results;
    } catch (error) {
      log.error('search error:', error);
      return [];
    }
  }

  // Sales specific methods
  createSale(saleData) {
    try {
      const { items, customerId, paymentMethod, subtotal, taxAmount, total } = saleData;
      const saleId = require('uuid').v4();
      const invoiceNumber = this.getNextInvoiceNumber();
      
      const date = new Date().toISOString();
      
      // Insert sale
      this.db.run(`
        INSERT INTO sales (id, invoiceNumber, date, customerId, subtotal, taxAmount, total, paymentMethod)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [saleId, invoiceNumber, date, customerId || null, subtotal, taxAmount, total, paymentMethod]);
      
      // Insert sale items and update stock
      items.forEach(item => {
        this.db.run(`
          INSERT INTO sale_items (id, saleId, productId, productName, quantity, unitPrice, total)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [require('uuid').v4(), saleId, item.productId, item.productName, item.quantity, item.unitPrice, item.total]);
        
        // Update product stock
        this.db.run(`UPDATE products SET quantity = quantity - ? WHERE id = ?`, [item.quantity, item.productId]);
      });
      
      // Update customer total purchases
      if (customerId) {
        this.db.run(`UPDATE customers SET totalPurchases = totalPurchases + ? WHERE id = ?`, [total, customerId]);
      }
      
      this.save();
      return { success: true, invoiceNumber, saleId };
    } catch (error) {
      log.error('createSale error:', error);
      return { error: error.message };
    }
  }

  getNextInvoiceNumber() {
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const result = this.db.exec(`SELECT COUNT(*) as count FROM sales WHERE date LIKE '${today}%'`);
    const count = result[0]?.values[0][0] || 0;
    return `INV-${today}-${String(count + 1).padStart(4, '0')}`;
  }

  getSales() {
    try {
      const result = this.db.exec(`
        SELECT s.*, c.name as customerName 
        FROM sales s 
        LEFT JOIN customers c ON s.customerId = c.id 
        ORDER BY s.date DESC
      `);
      if (result.length === 0) return [];
      return this.rowsToObjects(result[0]);
    } catch (error) {
      log.error('getSales error:', error);
      return [];
    }
  }

  getSaleItems(saleId) {
    try {
      const result = this.db.exec(`SELECT * FROM sale_items WHERE saleId = '${saleId}'`);
      if (result.length === 0) return [];
      return this.rowsToObjects(result[0]);
    } catch (error) {
      log.error('getSaleItems error:', error);
      return [];
    }
  }

  getDashboardStats() {
    try {
      const today = new Date().toISOString().slice(0, 10);
      
      const todaySales = this.db.exec(`
        SELECT COUNT(*) as count, COALESCE(SUM(total), 0) as amount 
        FROM sales 
        WHERE date LIKE '${today}%' AND status = 'completed'
      `);
      
      const totalProducts = this.db.exec("SELECT COUNT(*) as count FROM products");
      const totalCustomers = this.db.exec("SELECT COUNT(*) as count FROM customers");
      const lowStock = this.db.exec("SELECT COUNT(*) as count FROM products WHERE quantity <= minStock");
      
      const recentSalesResult = this.db.exec(`
        SELECT s.*, c.name as customerName 
        FROM sales s 
        LEFT JOIN customers c ON s.customerId = c.id 
        ORDER BY s.date DESC 
        LIMIT 10
      `);
      
      const lowStockProductsResult = this.db.exec(`
        SELECT * FROM products WHERE quantity <= minStock ORDER BY quantity ASC LIMIT 5
      `);
      
      return {
        todayCount: todaySales[0]?.values[0][0] || 0,
        todayAmount: todaySales[0]?.values[0][1] || 0,
        totalProducts: totalProducts[0]?.values[0][0] || 0,
        totalCustomers: totalCustomers[0]?.values[0][0] || 0,
        lowStockCount: lowStock[0]?.values[0][0] || 0,
        recentSales: recentSalesResult.length > 0 ? this.rowsToObjects(recentSalesResult[0]) : [],
        lowStockProducts: lowStockProductsResult.length > 0 ? this.rowsToObjects(lowStockProductsResult[0]) : []
      };
    } catch (error) {
      log.error('getDashboardStats error:', error);
      return null;
    }
  }

  getReport(startDate, endDate) {
    try {
      const salesResult = this.db.exec(`
        SELECT * FROM sales 
        WHERE date >= '${startDate}' AND date <= '${endDate} 23:59:59' AND status = 'completed'
        ORDER BY date DESC
      `);
      
      const sales = salesResult.length > 0 ? this.rowsToObjects(salesResult[0]) : [];
      
      const totalAmount = sales.reduce((sum, s) => sum + s.total, 0);
      const cashSales = sales.filter(s => s.paymentMethod === 'cash').reduce((sum, s) => sum + s.total, 0);
      const cardSales = sales.filter(s => s.paymentMethod === 'card').reduce((sum, s) => sum + s.total, 0);
      const bankSales = sales.filter(s => s.paymentMethod === 'bank_transfer').reduce((sum, s) => sum + s.total, 0);
      
      const topProductsResult = this.db.exec(`
        SELECT si.productName, SUM(si.quantity) as totalQty, SUM(si.total) as totalAmount
        FROM sale_items si
        JOIN sales s ON si.saleId = s.id
        WHERE s.date >= '${startDate}' AND s.date <= '${endDate} 23:59:59' AND s.status = 'completed'
        GROUP BY si.productName
        ORDER BY totalQty DESC
        LIMIT 10
      `);
      
      return {
        sales,
        totalAmount,
        transactionCount: sales.length,
        averageTransaction: sales.length ? totalAmount / sales.length : 0,
        cashSales,
        cardSales,
        bankSales,
        topProducts: topProductsResult.length > 0 ? this.rowsToObjects(topProductsResult[0]) : []
      };
    } catch (error) {
      log.error('getReport error:', error);
      return null;
    }
  }

  getSettings() {
    try {
      const result = this.db.exec("SELECT * FROM settings");
      if (result.length === 0) return {};
      
      const settings = {};
      result[0].values.forEach(([key, value]) => {
        settings[key] = value;
      });
      return settings;
    } catch (error) {
      log.error('getSettings error:', error);
      return {};
    }
  }

  saveSettings(settings) {
    try {
      Object.entries(settings).forEach(([key, value]) => {
        this.db.run(`INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`, [key, value]);
      });
      this.save();
      return { success: true };
    } catch (error) {
      log.error('saveSettings error:', error);
      return { error: error.message };
    }
  }

  // Expense methods
  getExpenses(startDate, endDate) {
    try {
      const result = this.db.exec(`
        SELECT * FROM expenses 
        WHERE date >= '${startDate}' AND date <= '${endDate} 23:59:59'
        ORDER BY date DESC
      `);
      if (result.length === 0) return [];
      return this.rowsToObjects(result[0]);
    } catch (error) {
      log.error('getExpenses error:', error);
      return [];
    }
  }

  addExpense(expenseData) {
    try {
      const { id = require('uuid').v4(), description, amount, category, createdBy } = expenseData;
      const date = new Date().toISOString();
      
      this.db.run(`
        INSERT INTO expenses (id, description, amount, category, date, createdBy)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [id, description, amount, category, date, createdBy]);
      
      this.save();
      return { success: true, id };
    } catch (error) {
      log.error('addExpense error:', error);
      return { error: error.message };
    }
  }

  // Categories methods
  getCategories() {
    try {
      const result = this.db.exec("SELECT * FROM categories ORDER BY name");
      if (result.length === 0) return [];
      return this.rowsToObjects(result[0]);
    } catch (error) {
      log.error('getCategories error:', error);
      return [];
    }
  }

  addCategory(categoryData) {
    try {
      const { id = require('uuid').v4(), name, nameEn } = categoryData;
      const date = new Date().toISOString();
      
      this.db.run(`
        INSERT INTO categories (id, name, nameEn, createdAt)
        VALUES (?, ?, ?, ?)
      `, [id, name, nameEn, date]);
      
      this.save();
      return { success: true, id };
    } catch (error) {
      log.error('addCategory error:', error);
      return { error: error.message };
    }
  }

  // Utility methods
  rowsToObjects(result) {
    if (!result || !result.values) return [];
    const columns = result.columns;
    return result.values.map(row => {
      const obj = {};
      columns.forEach((col, i) => {
        obj[col] = row[i];
      });
      return obj;
    });
  }

  close() {
    if (this.db) {
      this.save();
      this.db.close();
      log.info('Database closed');
    }
  }
}

module.exports = Database;
