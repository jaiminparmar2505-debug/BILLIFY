import Database from "better-sqlite3";
import { randomUUID } from "crypto";
import type {
  Product,
  InsertProduct,
  Customer,
  InsertCustomer,
  Supplier,
  InsertSupplier,
  Invoice,
  InvoiceItem,
  InsertInvoice,
  Expense,
  InsertExpense,
  DashboardStats,
} from "@shared/schema";

const db = new Database("database.sqlite");

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    purchasePrice REAL NOT NULL,
    sellingPrice REAL NOT NULL,
    stockQuantity INTEGER NOT NULL DEFAULT 0,
    lowStockLimit INTEGER NOT NULL DEFAULT 10
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT NOT NULL,
    address TEXT,
    outstandingAmount REAL NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contactPerson TEXT,
    email TEXT,
    phone TEXT NOT NULL,
    address TEXT
  );

  CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoiceNumber TEXT NOT NULL UNIQUE,
    customerId INTEGER NOT NULL,
    customerName TEXT NOT NULL,
    subtotal REAL NOT NULL,
    cgst REAL NOT NULL,
    sgst REAL NOT NULL,
    totalAmount REAL NOT NULL,
    createdAt TEXT NOT NULL,
    FOREIGN KEY (customerId) REFERENCES customers(id)
  );

  CREATE TABLE IF NOT EXISTS invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoiceId INTEGER NOT NULL,
    productId INTEGER NOT NULL,
    productName TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unitPrice REAL NOT NULL,
    total REAL NOT NULL,
    FOREIGN KEY (invoiceId) REFERENCES invoices(id),
    FOREIGN KEY (productId) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    amount REAL NOT NULL,
    date TEXT NOT NULL
  );
`);

export interface IStorage {
  // Products
  getAllProducts(): Product[];
  getProductById(id: number): Product | undefined;
  createProduct(product: InsertProduct): Product;
  updateProduct(id: number, product: InsertProduct): Product | undefined;
  deleteProduct(id: number): boolean;
  getLowStockProducts(): Product[];

  // Customers
  getAllCustomers(): Customer[];
  getCustomerById(id: number): Customer | undefined;
  createCustomer(customer: InsertCustomer): Customer;
  updateCustomer(id: number, customer: InsertCustomer): Customer | undefined;

  // Suppliers
  getAllSuppliers(): Supplier[];
  getSupplierById(id: number): Supplier | undefined;
  createSupplier(supplier: InsertSupplier): Supplier;
  updateSupplier(id: number, supplier: InsertSupplier): Supplier | undefined;

  // Invoices
  getAllInvoices(): Invoice[];
  getInvoiceById(id: number): Invoice | undefined;
  createInvoice(invoice: InsertInvoice): Invoice;

  // Expenses
  getAllExpenses(): Expense[];
  createExpense(expense: InsertExpense): Expense;

  // Dashboard
  getDashboardStats(): DashboardStats;
}

export class SQLiteStorage implements IStorage {
  // ========== PRODUCTS ==========
  getAllProducts(): Product[] {
    const stmt = db.prepare("SELECT * FROM products ORDER BY name");
    return stmt.all() as Product[];
  }

  getProductById(id: number): Product | undefined {
    const stmt = db.prepare("SELECT * FROM products WHERE id = ?");
    return stmt.get(id) as Product | undefined;
  }

  createProduct(product: InsertProduct): Product {
    const stmt = db.prepare(`
      INSERT INTO products (name, category, purchasePrice, sellingPrice, stockQuantity, lowStockLimit)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      product.name,
      product.category,
      product.purchasePrice,
      product.sellingPrice,
      product.stockQuantity,
      product.lowStockLimit
    );
    return { ...product, id: result.lastInsertRowid as number };
  }

  updateProduct(id: number, product: InsertProduct): Product | undefined {
    const stmt = db.prepare(`
      UPDATE products SET name = ?, category = ?, purchasePrice = ?, sellingPrice = ?, stockQuantity = ?, lowStockLimit = ?
      WHERE id = ?
    `);
    const result = stmt.run(
      product.name,
      product.category,
      product.purchasePrice,
      product.sellingPrice,
      product.stockQuantity,
      product.lowStockLimit,
      id
    );
    if (result.changes === 0) return undefined;
    return { ...product, id };
  }

  deleteProduct(id: number): boolean {
    const stmt = db.prepare("DELETE FROM products WHERE id = ?");
    const result = stmt.run(id);
    return result.changes > 0;
  }

  getLowStockProducts(): Product[] {
    const stmt = db.prepare("SELECT * FROM products WHERE stockQuantity <= lowStockLimit ORDER BY stockQuantity ASC");
    return stmt.all() as Product[];
  }

  // ========== CUSTOMERS ==========
  getAllCustomers(): Customer[] {
    const stmt = db.prepare("SELECT * FROM customers ORDER BY name");
    return stmt.all() as Customer[];
  }

  getCustomerById(id: number): Customer | undefined {
    const stmt = db.prepare("SELECT * FROM customers WHERE id = ?");
    return stmt.get(id) as Customer | undefined;
  }

  createCustomer(customer: InsertCustomer): Customer {
    const stmt = db.prepare(`
      INSERT INTO customers (name, email, phone, address, outstandingAmount)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      customer.name,
      customer.email || "",
      customer.phone,
      customer.address || "",
      customer.outstandingAmount || 0
    );
    return { ...customer, id: result.lastInsertRowid as number };
  }

  updateCustomer(id: number, customer: InsertCustomer): Customer | undefined {
    const stmt = db.prepare(`
      UPDATE customers SET name = ?, email = ?, phone = ?, address = ?, outstandingAmount = ?
      WHERE id = ?
    `);
    const result = stmt.run(
      customer.name,
      customer.email || "",
      customer.phone,
      customer.address || "",
      customer.outstandingAmount || 0,
      id
    );
    if (result.changes === 0) return undefined;
    return { ...customer, id };
  }

  // ========== SUPPLIERS ==========
  getAllSuppliers(): Supplier[] {
    const stmt = db.prepare("SELECT * FROM suppliers ORDER BY name");
    return stmt.all() as Supplier[];
  }

  getSupplierById(id: number): Supplier | undefined {
    const stmt = db.prepare("SELECT * FROM suppliers WHERE id = ?");
    return stmt.get(id) as Supplier | undefined;
  }

  createSupplier(supplier: InsertSupplier): Supplier {
    const stmt = db.prepare(`
      INSERT INTO suppliers (name, contactPerson, email, phone, address)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      supplier.name,
      supplier.contactPerson || "",
      supplier.email || "",
      supplier.phone,
      supplier.address || ""
    );
    return { ...supplier, id: result.lastInsertRowid as number };
  }

  updateSupplier(id: number, supplier: InsertSupplier): Supplier | undefined {
    const stmt = db.prepare(`
      UPDATE suppliers SET name = ?, contactPerson = ?, email = ?, phone = ?, address = ?
      WHERE id = ?
    `);
    const result = stmt.run(
      supplier.name,
      supplier.contactPerson || "",
      supplier.email || "",
      supplier.phone,
      supplier.address || "",
      id
    );
    if (result.changes === 0) return undefined;
    return { ...supplier, id };
  }

  // ========== INVOICES ==========
  getAllInvoices(): Invoice[] {
    const invoicesStmt = db.prepare("SELECT * FROM invoices ORDER BY createdAt DESC");
    const invoices = invoicesStmt.all() as Invoice[];
    
    const itemsStmt = db.prepare("SELECT * FROM invoice_items WHERE invoiceId = ?");
    return invoices.map((invoice) => ({
      ...invoice,
      items: itemsStmt.all(invoice.id) as InvoiceItem[],
    }));
  }

  getInvoiceById(id: number): Invoice | undefined {
    const invoiceStmt = db.prepare("SELECT * FROM invoices WHERE id = ?");
    const invoice = invoiceStmt.get(id) as Invoice | undefined;
    if (!invoice) return undefined;

    const itemsStmt = db.prepare("SELECT * FROM invoice_items WHERE invoiceId = ?");
    return {
      ...invoice,
      items: itemsStmt.all(id) as InvoiceItem[],
    };
  }

  createInvoice(invoiceData: InsertInvoice): Invoice {
    // Generate unique invoice number
    const countStmt = db.prepare("SELECT COUNT(*) as count FROM invoices");
    const { count } = countStmt.get() as { count: number };
    const invoiceNumber = `INV-${String(count + 1).padStart(5, "0")}`;

    // Get customer details
    const customer = this.getCustomerById(invoiceData.customerId);
    if (!customer) {
      throw new Error("Customer not found");
    }

    // Calculate invoice totals
    let subtotal = 0;
    const itemsToInsert: Array<{
      productId: number;
      productName: string;
      quantity: number;
      unitPrice: number;
      total: number;
    }> = [];

    for (const item of invoiceData.items) {
      const product = this.getProductById(item.productId);
      if (!product) {
        throw new Error(`Product with id ${item.productId} not found`);
      }
      if (product.stockQuantity < item.quantity) {
        throw new Error(`Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`);
      }

      const itemTotal = product.sellingPrice * item.quantity;
      subtotal += itemTotal;
      itemsToInsert.push({
        productId: item.productId,
        productName: product.name,
        quantity: item.quantity,
        unitPrice: product.sellingPrice,
        total: itemTotal,
      });
    }

    const gstRate = invoiceData.gstRate || 9;
    const cgst = (subtotal * gstRate) / 100;
    const sgst = (subtotal * gstRate) / 100;
    const totalAmount = subtotal + cgst + sgst;
    const createdAt = new Date().toISOString();

    // Insert invoice
    const invoiceStmt = db.prepare(`
      INSERT INTO invoices (invoiceNumber, customerId, customerName, subtotal, cgst, sgst, totalAmount, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const invoiceResult = invoiceStmt.run(
      invoiceNumber,
      invoiceData.customerId,
      customer.name,
      subtotal,
      cgst,
      sgst,
      totalAmount,
      createdAt
    );
    const invoiceId = invoiceResult.lastInsertRowid as number;

    // Insert invoice items and update stock
    const itemStmt = db.prepare(`
      INSERT INTO invoice_items (invoiceId, productId, productName, quantity, unitPrice, total)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const updateStockStmt = db.prepare("UPDATE products SET stockQuantity = stockQuantity - ? WHERE id = ?");

    const items: InvoiceItem[] = [];
    for (const item of itemsToInsert) {
      const itemResult = itemStmt.run(
        invoiceId,
        item.productId,
        item.productName,
        item.quantity,
        item.unitPrice,
        item.total
      );
      updateStockStmt.run(item.quantity, item.productId);
      items.push({
        id: itemResult.lastInsertRowid as number,
        invoiceId,
        ...item,
      });
    }

    return {
      id: invoiceId,
      invoiceNumber,
      customerId: invoiceData.customerId,
      customerName: customer.name,
      subtotal,
      cgst,
      sgst,
      totalAmount,
      createdAt,
      items,
    };
  }

  // ========== EXPENSES ==========
  getAllExpenses(): Expense[] {
    const stmt = db.prepare("SELECT * FROM expenses ORDER BY date DESC");
    return stmt.all() as Expense[];
  }

  createExpense(expense: InsertExpense): Expense {
    const stmt = db.prepare(`
      INSERT INTO expenses (description, category, amount, date)
      VALUES (?, ?, ?, ?)
    `);
    const result = stmt.run(
      expense.description,
      expense.category,
      expense.amount,
      expense.date
    );
    return { ...expense, id: result.lastInsertRowid as number };
  }

  // ========== DASHBOARD ==========
  getDashboardStats(): DashboardStats {
    // Total sales from invoices
    const salesStmt = db.prepare("SELECT COALESCE(SUM(totalAmount), 0) as total FROM invoices");
    const { total: totalSales } = salesStmt.get() as { total: number };

    // Total expenses
    const expensesStmt = db.prepare("SELECT COALESCE(SUM(amount), 0) as total FROM expenses");
    const { total: totalExpenses } = expensesStmt.get() as { total: number };

    // Net profit
    const netProfit = totalSales - totalExpenses;

    // Low stock items
    const lowStockItems = this.getLowStockProducts();

    // Monthly sales for the last 6 months
    const monthlySalesStmt = db.prepare(`
      SELECT 
        strftime('%Y-%m', createdAt) as month,
        SUM(totalAmount) as sales
      FROM invoices
      WHERE createdAt >= datetime('now', '-6 months')
      GROUP BY strftime('%Y-%m', createdAt)
      ORDER BY month ASC
    `);
    const monthlySalesRaw = monthlySalesStmt.all() as Array<{ month: string; sales: number }>;

    // Format months to readable names
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlySales = monthlySalesRaw.map((row) => {
      const [year, month] = row.month.split("-");
      return {
        month: `${monthNames[parseInt(month) - 1]} ${year}`,
        sales: row.sales,
      };
    });

    return {
      totalSales,
      totalExpenses,
      netProfit,
      lowStockItems,
      monthlySales,
    };
  }
}

// Seed data function
export function seedDatabase(storage: SQLiteStorage) {
  // Check if data already exists
  const products = storage.getAllProducts();
  if (products.length > 0) return;

  // Seed products
  const sampleProducts: InsertProduct[] = [
    { name: "Wireless Mouse", category: "Electronics", purchasePrice: 450, sellingPrice: 699, stockQuantity: 50, lowStockLimit: 10 },
    { name: "USB-C Cable", category: "Electronics", purchasePrice: 150, sellingPrice: 249, stockQuantity: 100, lowStockLimit: 20 },
    { name: "Notebook A5", category: "Stationery", purchasePrice: 30, sellingPrice: 55, stockQuantity: 200, lowStockLimit: 50 },
    { name: "Ballpoint Pen Pack", category: "Stationery", purchasePrice: 60, sellingPrice: 99, stockQuantity: 150, lowStockLimit: 30 },
    { name: "LED Desk Lamp", category: "Electronics", purchasePrice: 800, sellingPrice: 1299, stockQuantity: 25, lowStockLimit: 5 },
    { name: "Bluetooth Headphones", category: "Electronics", purchasePrice: 1200, sellingPrice: 1999, stockQuantity: 8, lowStockLimit: 10 },
    { name: "Office Chair", category: "Furniture", purchasePrice: 4500, sellingPrice: 6999, stockQuantity: 12, lowStockLimit: 5 },
    { name: "Printer Paper (500 sheets)", category: "Stationery", purchasePrice: 180, sellingPrice: 299, stockQuantity: 75, lowStockLimit: 20 },
  ];
  sampleProducts.forEach((p) => storage.createProduct(p));

  // Seed customers
  const sampleCustomers: InsertCustomer[] = [
    { name: "Rahul Sharma", email: "rahul.sharma@email.com", phone: "9876543210", address: "123 MG Road, Mumbai", outstandingAmount: 5500 },
    { name: "Priya Patel", email: "priya.patel@email.com", phone: "9876543211", address: "456 Gandhi Nagar, Delhi", outstandingAmount: 0 },
    { name: "Amit Kumar", email: "amit.kumar@email.com", phone: "9876543212", address: "789 Nehru Street, Bangalore", outstandingAmount: 2200 },
    { name: "Sneha Reddy", email: "sneha.reddy@email.com", phone: "9876543213", address: "321 Lake View, Hyderabad", outstandingAmount: 0 },
  ];
  sampleCustomers.forEach((c) => storage.createCustomer(c));

  // Seed suppliers
  const sampleSuppliers: InsertSupplier[] = [
    { name: "TechWorld Electronics", contactPerson: "Vikram Singh", email: "vikram@techworld.com", phone: "9123456780", address: "Electronics Hub, Nehru Place, Delhi" },
    { name: "Paper Palace", contactPerson: "Anita Joshi", email: "anita@paperpalace.com", phone: "9123456781", address: "Stationery Market, Chandni Chowk, Delhi" },
    { name: "FurniCraft Industries", contactPerson: "Rajesh Gupta", email: "rajesh@furnicraft.com", phone: "9123456782", address: "Industrial Area, Noida" },
  ];
  sampleSuppliers.forEach((s) => storage.createSupplier(s));

  // Seed expenses
  const sampleExpenses: InsertExpense[] = [
    { description: "Office Rent - January", category: "Rent", amount: 25000, date: "2026-01-01" },
    { description: "Electricity Bill", category: "Utilities", amount: 3500, date: "2026-01-05" },
    { description: "Internet and Phone", category: "Utilities", amount: 2200, date: "2026-01-05" },
    { description: "Staff Salaries", category: "Salaries", amount: 75000, date: "2026-01-31" },
    { description: "Marketing Campaign", category: "Marketing", amount: 15000, date: "2026-01-15" },
    { description: "Office Supplies", category: "Office Supplies", amount: 3200, date: "2026-01-10" },
  ];
  sampleExpenses.forEach((e) => storage.createExpense(e));
}

export const storage = new SQLiteStorage();
