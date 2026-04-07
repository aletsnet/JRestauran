-- PuntoMX Initial SQLite Schema
-- Version: 1 (Consolidated with Categories)

-- 🔐 1. Autenticación y Usuarios
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  password TEXT NULL,
  email TEXT NULL,
  role TEXT NOT NULL, -- CASHIER | ADMIN | SUPERVISOR
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 💰 2. Caja (Cash Management)
CREATE TABLE cash_sessions (
  id TEXT PRIMARY KEY,
  opened_by TEXT NOT NULL,
  opened_at TEXT NOT NULL,
  opening_float_cents INTEGER NOT NULL,
  closed_by TEXT,
  closed_at TEXT,
  counted_cash_cents INTEGER,
  expected_cash_cents INTEGER,
  diff_cents INTEGER,
  status TEXT NOT NULL, -- OPEN | CLOSED
  FOREIGN KEY (opened_by) REFERENCES users(id),
  FOREIGN KEY (closed_by) REFERENCES users(id)
);

-- 🧾 3. Ventas (Core)
CREATE TABLE sales (
  id TEXT PRIMARY KEY,
  cash_session_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  subtotal_cents INTEGER NOT NULL,
  tax_cents INTEGER NOT NULL,
  total_cents INTEGER NOT NULL,
  status TEXT NOT NULL, -- DRAFT | COMPLETED | VOID | REFUNDED
  receipt_number INTEGER,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT NOT NULL,
  FOREIGN KEY (cash_session_id) REFERENCES cash_sessions(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE sale_items (
  id TEXT PRIMARY KEY,
  sale_id TEXT NOT NULL,
  product_id TEXT,
  name_snapshot TEXT NOT NULL,
  unit_price_cents INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  tax_rate REAL NOT NULL,
  total_line_cents INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (sale_id) REFERENCES sales(id)
);

-- 📁 4. Categorías
CREATE TABLE categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  icon TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  parent_id INTEGER NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT NOT NULL,
  FOREIGN KEY (parent_id) REFERENCES categories(id)
);

-- 🧱 5. Productos
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category_id TEXT,
  sku TEXT,
  barcode TEXT,
  price_cents INTEGER NOT NULL,
  tax_rate REAL NOT NULL,
  inventario REAL NOT NULL,
  type TEXT NOT NULL, -- Product, Ingredient, Dishes, Packages
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT NOT NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE products_items (
  parent_id TEXT NOT NULL,      -- El ID del "Paquete" o "Combo"
  child_id TEXT NOT NULL,       -- El ID del "Producto Individual"
  quantity INTEGER NOT NULL,    -- Cuántas unidades del 'child' van en el 'parent'
  PRIMARY KEY (parent_id, child_id),
  FOREIGN KEY (parent_id) REFERENCES products(id),
  FOREIGN KEY (child_id) REFERENCES products(id)
);

-- ⚙️ 6. Configuración
CREATE TABLE settings (
  setting_key TEXT PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TEXT
);

-- 🧪 7. Auditoría y Logs
CREATE TABLE audit_log (
  id TEXT PRIMARY KEY,
  at TEXT NOT NULL,
  user_id TEXT,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  meta_json TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 🧩 8. Plugins/Mesas
CREATE TABLE restaurant_tables (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  status TEXT NOT NULL -- FREE | OCCUPIED
);

CREATE TABLE table_sales (
  table_id TEXT NOT NULL,
  sale_id TEXT NOT NULL,
  PRIMARY KEY (table_id, sale_id)
);

-- Cola de Sincronización (Offline-first)
CREATE TABLE sync_queue (
  id TEXT PRIMARY KEY,
  entity TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- Índices para Performance
CREATE INDEX idx_sales_created_at ON sales(created_at);
CREATE INDEX idx_sales_status ON sales(status);
CREATE INDEX idx_products_category_active ON products(category_id, active);
CREATE INDEX idx_products_barcode ON products(barcode);
CREATE INDEX idx_products_sku ON products(sku);


-- Seed initial printing settings
MERGE INTO settings (setting_key, setting_value, updated_at) KEY (setting_key) VALUES ('printer_sales', 'MOCK_PRINTER', CURRENT_TIMESTAMP);
MERGE INTO settings (setting_key, setting_value, updated_at) KEY (setting_key) VALUES ('printer_cocktail', 'MOCK_PRINTER', CURRENT_TIMESTAMP);
MERGE INTO settings (setting_key, setting_value, updated_at) KEY (setting_key) VALUES ('printer_kitchen', 'MOCK_PRINTER', CURRENT_TIMESTAMP);
MERGE INTO settings (setting_key, setting_value, updated_at) KEY (setting_key) VALUES ('auto_print', 'true', CURRENT_TIMESTAMP);
MERGE INTO settings (setting_key, setting_value, updated_at) KEY (setting_key) VALUES ('printer_mode', 'MOCK', CURRENT_TIMESTAMP);