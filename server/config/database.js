// server/config/database.js
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

class Database {
  constructor() {
    this.db = null;
    this.init();
  }

  init() {
    // Ensure database directory exists
    const dbDir = path.join(__dirname, '..', 'database');
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    const dbPath = path.join(dbDir, 'database.db');
    
    this.db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
      if (err) {
        console.error('❌ Error opening database:', err.message);
        process.exit(1);
      } else {
        console.log('✅ Connected to SQLite database at:', dbPath);
        this.createTables();
      }
    });

    // Enable foreign keys and WAL mode for better concurrency
    this.db.run('PRAGMA foreign_keys = ON');
    this.db.run('PRAGMA journal_mode = WAL');
    this.db.run('PRAGMA synchronous = NORMAL');
    this.db.run('PRAGMA cache_size = 1000');
    this.db.run('PRAGMA temp_store = MEMORY');
  }

  createTables() {
    this.db.serialize(() => {
      // Create customers table
      this.db.run(`
        CREATE TABLE IF NOT EXISTS customers (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          first_name TEXT NOT NULL CHECK(length(first_name) > 0 AND length(first_name) <= 50),
          last_name TEXT NOT NULL CHECK(length(last_name) > 0 AND length(last_name) <= 50),
          phone_number TEXT NOT NULL UNIQUE CHECK(length(phone_number) >= 10 AND length(phone_number) <= 20),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `, (err) => {
        if (err) console.error('Error creating customers table:', err);
        else console.log('✅ Customers table ready');
      });

      // Create addresses table
      this.db.run(`
        CREATE TABLE IF NOT EXISTS addresses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          customer_id INTEGER NOT NULL,
          address_details TEXT NOT NULL CHECK(length(address_details) > 0 AND length(address_details) <= 500),
          city TEXT NOT NULL CHECK(length(city) > 0 AND length(city) <= 100),
          state TEXT NOT NULL CHECK(length(state) > 0 AND length(state) <= 100),
          pin_code TEXT NOT NULL CHECK(length(pin_code) > 0 AND length(pin_code) <= 20),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
        )
      `, (err) => {
        if (err) console.error('Error creating addresses table:', err);
        else console.log('✅ Addresses table ready');
      });

      // Create indexes for better performance
      this.db.run(`CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone_number)`);
      this.db.run(`CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(first_name, last_name)`);
      this.db.run(`CREATE INDEX IF NOT EXISTS idx_addresses_customer ON addresses(customer_id)`);
      this.db.run(`CREATE INDEX IF NOT EXISTS idx_addresses_city ON addresses(city)`);
      this.db.run(`CREATE INDEX IF NOT EXISTS idx_addresses_state ON addresses(state)`);

      // Create triggers to update updated_at timestamp
      this.db.run(`
        CREATE TRIGGER IF NOT EXISTS update_customers_timestamp 
        AFTER UPDATE ON customers 
        BEGIN
          UPDATE customers SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END
      `);

      this.db.run(`
        CREATE TRIGGER IF NOT EXISTS update_addresses_timestamp 
        AFTER UPDATE ON addresses 
        BEGIN
          UPDATE addresses SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END
      `);

      // Insert sample data if in development and tables are empty
      if (process.env.NODE_ENV === 'development') {
        this.insertSampleData();
      }
    });
  }

  insertSampleData() {
    // Check if customers table is empty
    this.db.get('SELECT COUNT(*) as count FROM customers', (err, row) => {
      if (!err && row.count === 0) {
        console.log('🌱 Inserting sample data...');
        
        const customers = [
          ['John', 'Doe', '+1-555-0123'],
          ['Jane', 'Smith', '+1-555-0124'],
          ['Robert', 'Johnson', '+1-555-0125'],
          ['Emily', 'Davis', '+1-555-0126'],
          ['Michael', 'Wilson', '+1-555-0127']
        ];

        const stmt = this.db.prepare('INSERT INTO customers (first_name, last_name, phone_number) VALUES (?, ?, ?)');
        customers.forEach(customer => {
          stmt.run(customer);
        });
        stmt.finalize();

        // Insert sample addresses
        setTimeout(() => {
          const addresses = [
            [1, '123 Main Street, Apt 4B', 'New York', 'NY', '10001'],
            [1, '456 Business Ave, Suite 200', 'New York', 'NY', '10002'],
            [2, '789 Oak Street', 'Los Angeles', 'CA', '90210'],
            [3, '321 Pine Road', 'Chicago', 'IL', '60601'],
            [4, '654 Elm Drive', 'Houston', 'TX', '77001']
          ];

          const stmtAddr = this.db.prepare('INSERT INTO addresses (customer_id, address_details, city, state, pin_code) VALUES (?, ?, ?, ?, ?)');
          addresses.forEach(address => {
            stmtAddr.run(address);
          });
          stmtAddr.finalize();
          
          console.log('✅ Sample data inserted');
        }, 100);
      }
    });
  }

  getDb() {
    return this.db;
  }

  // Utility methods for common operations
  query(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  get(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, changes: this.changes });
      });
    });
  }

  close() {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) {
          console.error('Error closing database:', err);
          reject(err);
        } else {
          console.log('Database connection closed');
          resolve();
        }
      });
    });
  }

  // Health check method
  healthCheck() {
    return new Promise((resolve, reject) => {
      this.db.get('SELECT 1 as test', (err, row) => {
        if (err) reject(err);
        else resolve(row.test === 1);
      });
    });
  }
}

// Singleton pattern
const database = new Database();

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🔄 Graceful shutdown initiated...');
  try {
    await database.close();
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
});

process.on('SIGTERM', async () => {
  console.log('\n🔄 SIGTERM received, shutting down gracefully...');
  try {
    await database.close();
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
});

module.exports = database;