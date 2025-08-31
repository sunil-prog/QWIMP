// server/models/Customer.js
const database = require('../config/database');

class Customer {
  constructor(data = {}) {
    this.id = data.id;
    this.first_name = data.first_name;
    this.last_name = data.last_name;
    this.phone_number = data.phone_number;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  // Static methods for database operations

  /**
   * Get all customers with optional filtering and pagination
   * @param {Object} options - Query options
   * @param {string} options.search - Search term for name or phone
   * @param {string} options.city - Filter by city
   * @param {number} options.page - Page number (1-based)
   * @param {number} options.limit - Items per page
   * @param {string} options.sortBy - Sort field (first_name, last_name, created_at)
   * @param {string} options.sortOrder - Sort order (ASC, DESC)
   */
  static async findAll(options = {}) {
    const {
      search = '',
      city = '',
      page = 1,
      limit = 10,
      sortBy = 'updated_at',
      sortOrder = 'DESC'
    } = options;

    const db = database.getDb();
    
    // Build the main query with joins to get city information
    let baseQuery = `
      SELECT 
        c.*,
        GROUP_CONCAT(DISTINCT a.city) as cities
      FROM customers c 
      LEFT JOIN addresses a ON c.id = a.customer_id
    `;
    
    const conditions = [];
    const params = [];

    // Add search conditions
    if (search && search.trim()) {
      conditions.push(`(
        c.first_name LIKE ? OR 
        c.last_name LIKE ? OR 
        c.phone_number LIKE ? OR
        (c.first_name || ' ' || c.last_name) LIKE ?
      )`);
      const searchPattern = `%${search.trim()}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }

    // Add WHERE clause if conditions exist
    if (conditions.length > 0) {
      baseQuery += ` WHERE ${conditions.join(' AND ')}`;
    }

    // Group by customer to handle the LEFT JOIN properly
    baseQuery += ' GROUP BY c.id';

    // Add city filter after grouping
    if (city && city.trim()) {
      baseQuery += ' HAVING cities LIKE ?';
      params.push(`%${city.trim()}%`);
    }

    // Add sorting
    const validSortFields = ['id', 'first_name', 'last_name', 'phone_number', 'created_at', 'updated_at'];
    const validSortOrders = ['ASC', 'DESC'];
    
    if (validSortFields.includes(sortBy) && validSortOrders.includes(sortOrder.toUpperCase())) {
      baseQuery += ` ORDER BY c.${sortBy} ${sortOrder.toUpperCase()}`;
    } else {
      baseQuery += ' ORDER BY c.updated_at DESC';
    }

    // Add pagination
    const offset = (page - 1) * limit;
    baseQuery += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    return new Promise((resolve, reject) => {
      db.all(baseQuery, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const customers = rows.map(row => new Customer(row));
          resolve(customers);
        }
      });
    });
  }

  /**
   * Get total count of customers for pagination
   */
  static async countAll(options = {}) {
    const { search = '', city = '' } = options;
    const db = database.getDb();
    
    let query = `
      SELECT COUNT(DISTINCT c.id) as total
      FROM customers c 
      LEFT JOIN addresses a ON c.id = a.customer_id
    `;
    
    const conditions = [];
    const params = [];

    if (search && search.trim()) {
      conditions.push(`(
        c.first_name LIKE ? OR 
        c.last_name LIKE ? OR 
        c.phone_number LIKE ? OR
        (c.first_name || ' ' || c.last_name) LIKE ?
      )`);
      const searchPattern = `%${search.trim()}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    // Handle city filter
    if (city && city.trim()) {
      if (conditions.length > 0) {
        query += ` AND a.city LIKE ?`;
      } else {
        query += ` WHERE a.city LIKE ?`;
      }
      params.push(`%${city.trim()}%`);
    }

    return new Promise((resolve, reject) => {
      db.get(query, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row ? row.total : 0);
        }
      });
    });
  }

  /**
   * Find customer by ID
   */
  static async findById(id) {
    const db = database.getDb();
    
    return new Promise((resolve, reject) => {
      const query = 'SELECT * FROM customers WHERE id = ?';
      db.get(query, [id], (err, row) => {
        if (err) {
          reject(err);
        } else if (row) {
          resolve(new Customer(row));
        } else {
          resolve(null);
        }
      });
    });
  }

  /**
   * Find customer by phone number
   */
  static async findByPhoneNumber(phoneNumber) {
    const db = database.getDb();
    
    return new Promise((resolve, reject) => {
      const query = 'SELECT * FROM customers WHERE phone_number = ?';
      db.get(query, [phoneNumber], (err, row) => {
        if (err) {
          reject(err);
        } else if (row) {
          resolve(new Customer(row));
        } else {
          resolve(null);
        }
      });
    });
  }

  /**
   * Create a new customer
   */
  static async create(customerData) {
    const db = database.getDb();
    const { first_name, last_name, phone_number } = customerData;
    
    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO customers (first_name, last_name, phone_number)
        VALUES (?, ?, ?)
      `;
      
      db.run(query, [first_name, last_name, phone_number], function(err) {
        if (err) {
          reject(err);
        } else {
          // Return the created customer
          Customer.findById(this.lastID)
            .then(customer => resolve(customer))
            .catch(reject);
        }
      });
    });
  }

  /**
   * Update customer
   */
  static async update(id, updateData) {
    const db = database.getDb();
    
    // Build dynamic update query
    const allowedFields = ['first_name', 'last_name', 'phone_number'];
    const fields = [];
    const values = [];
    
    allowedFields.forEach(field => {
      if (updateData.hasOwnProperty(field) && updateData[field] !== undefined) {
        fields.push(`${field} = ?`);
        values.push(updateData[field]);
      }
    });

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(id);
    const query = `
      UPDATE customers 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    return new Promise((resolve, reject) => {
      db.run(query, values, function(err) {
        if (err) {
          reject(err);
        } else if (this.changes === 0) {
          resolve(null); // No customer found
        } else {
          // Return the updated customer
          Customer.findById(id)
            .then(customer => resolve(customer))
            .catch(reject);
        }
      });
    });
  }

  /**
   * Delete customer (and all associated addresses due to CASCADE)
   */
  static async delete(id) {
    const db = database.getDb();
    
    return new Promise((resolve, reject) => {
      const query = 'DELETE FROM customers WHERE id = ?';
      db.run(query, [id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes > 0);
        }
      });
    });
  }

  /**
   * Get all unique cities from customer addresses
   */
  static async getCities() {
    const db = database.getDb();
    
    return new Promise((resolve, reject) => {
      const query = `
        SELECT DISTINCT city 
        FROM addresses 
        WHERE city IS NOT NULL AND city != ''
        ORDER BY city ASC
      `;
      
      db.all(query, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const cities = rows.map(row => row.city);
          resolve(cities);
        }
      });
    });
  }

  /**
   * Get customer statistics
   */
  static async getStats() {
    const db = database.getDb();
    
    return new Promise((resolve, reject) => {
      const queries = [
        'SELECT COUNT(*) as total_customers FROM customers',
        'SELECT COUNT(*) as total_addresses FROM addresses',
        'SELECT COUNT(DISTINCT city) as total_cities FROM addresses WHERE city IS NOT NULL',
        `SELECT 
           COUNT(CASE WHEN created_at >= datetime('now', '-7 days') THEN 1 END) as customers_this_week
         FROM customers`,
        `SELECT city, COUNT(*) as customer_count 
         FROM addresses a
         JOIN customers c ON a.customer_id = c.id
         GROUP BY city 
         ORDER BY customer_count DESC 
         LIMIT 5`
      ];

      const results = {};
      let completed = 0;

      // Execute basic stat queries
      queries.slice(0, 4).forEach((query, index) => {
        db.get(query, [], (err, row) => {
          if (err) {
            reject(err);
            return;
          }
          
          Object.assign(results, row);
          completed++;
          
          if (completed === 4) {
            // Execute the top cities query
            db.all(queries[4], [], (err, rows) => {
              if (err) {
                reject(err);
              } else {
                results.top_cities = rows;
                resolve(results);
              }
            });
          }
        });
      });
    });
  }

  // Instance methods

  /**
   * Save the current instance to database
   */
  async save() {
    if (this.id) {
      // Update existing customer
      const updateData = {
        first_name: this.first_name,
        last_name: this.last_name,
        phone_number: this.phone_number
      };
      return await Customer.update(this.id, updateData);
    } else {
      // Create new customer
      return await Customer.create({
        first_name: this.first_name,
        last_name: this.last_name,
        phone_number: this.phone_number
      });
    }
  }

  /**
   * Get full name
   */
  getFullName() {
    return `${this.first_name} ${this.last_name}`;
  }

  /**
   * Get all addresses for this customer
   */
  async getAddresses() {
    const Address = require('./Address');
    return await Address.findByCustomerId(this.id);
  }

  /**
   * Convert to JSON (remove undefined properties)
   */
  toJSON() {
    const json = {};
    Object.keys(this).forEach(key => {
      if (this[key] !== undefined) {
        json[key] = this[key];
      }
    });
    return json;
  }

  /**
   * Validate customer data
   */
  static validateData(data) {
    const errors = [];
    
    if (!data.first_name || typeof data.first_name !== 'string' || data.first_name.trim().length === 0) {
      errors.push('First name is required and must be a non-empty string');
    } else if (data.first_name.length > 50) {
      errors.push('First name must be 50 characters or less');
    }

    if (!data.last_name || typeof data.last_name !== 'string' || data.last_name.trim().length === 0) {
      errors.push('Last name is required and must be a non-empty string');
    } else if (data.last_name.length > 50) {
      errors.push('Last name must be 50 characters or less');
    }

    if (!data.phone_number || typeof data.phone_number !== 'string' || data.phone_number.trim().length === 0) {
      errors.push('Phone number is required');
    } else if (data.phone_number.length < 10 || data.phone_number.length > 20) {
      errors.push('Phone number must be between 10 and 20 characters');
    } else if (!/^[+0-9\s\-()]+$/.test(data.phone_number)) {
      errors.push('Phone number can only contain digits, spaces, hyphens, parentheses, and plus sign');
    }

    return errors;
  }
}

module.exports = Customer;