import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage, seedDatabase } from "./storage";
import {
  insertProductSchema,
  insertCustomerSchema,
  insertSupplierSchema,
  insertInvoiceSchema,
  insertExpenseSchema,
  loginSchema,
} from "@shared/schema";

// Hardcoded admin credentials (for academic purposes)
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "admin123";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Seed the database with sample data on startup
  seedDatabase(storage);

  // ========== AUTHENTICATION ==========
  // POST /api/auth/login - Admin login with hardcoded credentials
  app.post("/api/auth/login", (req, res) => {
    try {
      const data = loginSchema.parse(req.body);
      
      // Check against hardcoded credentials
      if (data.username === ADMIN_USERNAME && data.password === ADMIN_PASSWORD) {
        res.json({ success: true, message: "Login successful" });
      } else {
        res.status(401).json({ success: false, message: "Invalid username or password" });
      }
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  });

  // ========== PRODUCTS API ==========
  // GET /api/products - Get all products
  app.get("/api/products", (req, res) => {
    try {
      const products = storage.getAllProducts();
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // GET /api/products/:id - Get product by ID
  app.get("/api/products/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const product = storage.getProductById(id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // POST /api/products - Create a new product
  app.post("/api/products", (req, res) => {
    try {
      const data = insertProductSchema.parse(req.body);
      const product = storage.createProduct(data);
      res.status(201).json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // PUT /api/products/:id - Update a product
  app.put("/api/products/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const data = insertProductSchema.parse(req.body);
      const product = storage.updateProduct(id, data);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // DELETE /api/products/:id - Delete a product
  app.delete("/api/products/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = storage.deleteProduct(id);
      if (!deleted) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json({ success: true, message: "Product deleted" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ========== CUSTOMERS API ==========
  // GET /api/customers - Get all customers
  app.get("/api/customers", (req, res) => {
    try {
      const customers = storage.getAllCustomers();
      res.json(customers);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // GET /api/customers/:id - Get customer by ID
  app.get("/api/customers/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const customer = storage.getCustomerById(id);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.json(customer);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // POST /api/customers - Create a new customer
  app.post("/api/customers", (req, res) => {
    try {
      const data = insertCustomerSchema.parse(req.body);
      const customer = storage.createCustomer(data);
      res.status(201).json(customer);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // PUT /api/customers/:id - Update a customer
  app.put("/api/customers/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const data = insertCustomerSchema.parse(req.body);
      const customer = storage.updateCustomer(id, data);
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.json(customer);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ========== SUPPLIERS API ==========
  // GET /api/suppliers - Get all suppliers
  app.get("/api/suppliers", (req, res) => {
    try {
      const suppliers = storage.getAllSuppliers();
      res.json(suppliers);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // GET /api/suppliers/:id - Get supplier by ID
  app.get("/api/suppliers/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const supplier = storage.getSupplierById(id);
      if (!supplier) {
        return res.status(404).json({ message: "Supplier not found" });
      }
      res.json(supplier);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // POST /api/suppliers - Create a new supplier
  app.post("/api/suppliers", (req, res) => {
    try {
      const data = insertSupplierSchema.parse(req.body);
      const supplier = storage.createSupplier(data);
      res.status(201).json(supplier);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // PUT /api/suppliers/:id - Update a supplier
  app.put("/api/suppliers/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const data = insertSupplierSchema.parse(req.body);
      const supplier = storage.updateSupplier(id, data);
      if (!supplier) {
        return res.status(404).json({ message: "Supplier not found" });
      }
      res.json(supplier);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ========== INVOICES API ==========
  // GET /api/invoices - Get all invoices
  app.get("/api/invoices", (req, res) => {
    try {
      const invoices = storage.getAllInvoices();
      res.json(invoices);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // GET /api/invoices/:id - Get invoice by ID
  app.get("/api/invoices/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const invoice = storage.getInvoiceById(id);
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // POST /api/invoices - Create a new invoice
  app.post("/api/invoices", (req, res) => {
    try {
      const data = insertInvoiceSchema.parse(req.body);
      const invoice = storage.createInvoice(data);
      res.status(201).json(invoice);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ========== EXPENSES API ==========
  // GET /api/expenses - Get all expenses
  app.get("/api/expenses", (req, res) => {
    try {
      const expenses = storage.getAllExpenses();
      res.json(expenses);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // POST /api/expenses - Create a new expense
  app.post("/api/expenses", (req, res) => {
    try {
      const data = insertExpenseSchema.parse(req.body);
      const expense = storage.createExpense(data);
      res.status(201).json(expense);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ========== DASHBOARD API ==========
  // GET /api/dashboard - Get dashboard statistics
  app.get("/api/dashboard", (req, res) => {
    try {
      const stats = storage.getDashboardStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
