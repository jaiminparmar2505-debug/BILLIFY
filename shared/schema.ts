import { z } from "zod";

// ========== PRODUCTS ==========
export const productSchema = z.object({
  id: z.number(),
  name: z.string().min(1, "Product name is required"),
  category: z.string().min(1, "Category is required"),
  purchasePrice: z.number().min(0, "Purchase price must be positive"),
  sellingPrice: z.number().min(0, "Selling price must be positive"),
  stockQuantity: z.number().int().min(0, "Stock quantity must be non-negative"),
  lowStockLimit: z.number().int().min(0, "Low stock limit must be non-negative"),
});

export const insertProductSchema = productSchema.omit({ id: true });

export type Product = z.infer<typeof productSchema>;
export type InsertProduct = z.infer<typeof insertProductSchema>;

// ========== CUSTOMERS ==========
export const customerSchema = z.object({
  id: z.number(),
  name: z.string().min(1, "Customer name is required"),
  email: z.string().email("Valid email is required").optional().or(z.literal("")),
  phone: z.string().min(1, "Phone number is required"),
  address: z.string().optional(),
  outstandingAmount: z.number().default(0),
});

export const insertCustomerSchema = customerSchema.omit({ id: true });

export type Customer = z.infer<typeof customerSchema>;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;

// ========== SUPPLIERS ==========
export const supplierSchema = z.object({
  id: z.number(),
  name: z.string().min(1, "Supplier name is required"),
  contactPerson: z.string().optional(),
  email: z.string().email("Valid email is required").optional().or(z.literal("")),
  phone: z.string().min(1, "Phone number is required"),
  address: z.string().optional(),
});

export const insertSupplierSchema = supplierSchema.omit({ id: true });

export type Supplier = z.infer<typeof supplierSchema>;
export type InsertSupplier = z.infer<typeof insertSupplierSchema>;

// ========== INVOICES ==========
export const invoiceItemSchema = z.object({
  id: z.number(),
  invoiceId: z.number(),
  productId: z.number(),
  productName: z.string(),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
  unitPrice: z.number().min(0, "Unit price must be positive"),
  total: z.number(),
});

export const invoiceSchema = z.object({
  id: z.number(),
  invoiceNumber: z.string(),
  customerId: z.number(),
  customerName: z.string(),
  subtotal: z.number(),
  cgst: z.number(),
  sgst: z.number(),
  totalAmount: z.number(),
  createdAt: z.string(),
  items: z.array(invoiceItemSchema).optional(),
});

export const insertInvoiceItemSchema = z.object({
  productId: z.number(),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
});

export const insertInvoiceSchema = z.object({
  customerId: z.number(),
  items: z.array(insertInvoiceItemSchema).min(1, "At least one item is required"),
  gstRate: z.number().default(9),
});

export type Invoice = z.infer<typeof invoiceSchema>;
export type InvoiceItem = z.infer<typeof invoiceItemSchema>;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type InsertInvoiceItem = z.infer<typeof insertInvoiceItemSchema>;

// ========== EXPENSES ==========
export const expenseSchema = z.object({
  id: z.number(),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  amount: z.number().min(0, "Amount must be positive"),
  date: z.string(),
});

export const insertExpenseSchema = expenseSchema.omit({ id: true });

export type Expense = z.infer<typeof expenseSchema>;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;

// ========== DASHBOARD ==========
export const dashboardStatsSchema = z.object({
  totalSales: z.number(),
  totalExpenses: z.number(),
  netProfit: z.number(),
  lowStockItems: z.array(productSchema),
  monthlySales: z.array(z.object({
    month: z.string(),
    sales: z.number(),
  })),
});

export type DashboardStats = z.infer<typeof dashboardStatsSchema>;

// ========== AUTH ==========
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export type LoginCredentials = z.infer<typeof loginSchema>;
