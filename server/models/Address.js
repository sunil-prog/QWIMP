// server/models/Address.js
const database = require('../config/database');

class Address {
  constructor(data = {}) {
    this.id = data.id;
    this.customer_id = data.customer_id;
    this.address_details = data.address_details;
    this.city = data.city;
    this.state = data.state;
    this.pin_code = data.pin_code;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  // Static methods for database operations

  /**
   * Get all addresses for a specific customer
   * @param {number} customerId - Customer ID
   * @param {Object} options - Query options
   */
  static async findByCustomerId(customerId, options = {}) {
    const { 
      sortBy = 'created_at', 
      sortOrder = 'DESC',
      limit,
      offset = 0
    } = options;

    const db = database.getDb();
    
    let query = 'SELECT * FROM addresses WHERE customer_id = ?';
    const params = [customerId];

    // Add sorting
    const validSortFields = ['id', 'address_details', 'city', 'state', 'pin_code', 'created_at', 'updated_at'];
    const validSortOrders = ['ASC', 'DESC'];
    
    if (validSortFields.includes(sortBy) && validSortOrders.includes(sortOrder.toUpperCase())) {
      query += ` ORDER BY ${sortBy} ${sortOrder.toUpperCase()}`;
    } else {
      query += ' ORDER BY created_at DESC';
    }

    // Add pagination if specified
    if (limit) {
      query += ' LIMIT ? OFFSET ?';
      params.push(parseInt(limit), parseInt(offset));
    }

    return new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const addresses = rows.map(row => new Address(row));
          resolve(addresses);
        }
      });
    });
  }

  /**
   * Find address by ID
   * @param {number} id - Address ID
   */
  static async findById(id) {
    const db = database.getDb();
    
    return new Promise((resolve, reject) => {
      const query = 'SELECT * FROM addresses WHERE id = ?';
      db.get(query, [id], (err, row) => {
        if (err) {
          reject(err);
        } else if (row) {
          resolve(new Address(row));
        } else {
          resolve(null);
        }
      });
    });
  }

  /**
   * Find addresses by city
   * @param {string} city - City name
   * @param {Object} options - Query options
   */
  static async findByCity(city, options = {}) {
    const { 
      limit = 50, 
      offset = 0,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = options;

    const db = database.getDb();
    
    let query = `
      SELECT a.*, c.first_name, c.last_name, c.phone_number
      FROM addresses a
      JOIN customers c ON a.customer_id = c.id
      WHERE a.city LIKE ?
    `;
    
    const params = [`%${city}%`];

    // Add sorting
    if (['created_at', 'updated_at', 'address_details'].includes(sortBy)) {
      query += ` ORDER BY a.${sortBy} ${sortOrder.toUpperCase()}`;
    } else if (['first_name', 'last_name'].includes(sortBy)) {
      query += ` ORDER BY c.${sortBy} ${sortOrder.toUpperCase()}`;
    } else {
      query += ' ORDER BY a.created_at DESC';
    }

    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    return new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const addresses = rows.map(row => ({
            ...new Address(row),
            customer_name: `${row.first_name} ${row.last_name}`,
            customer_phone: row.phone_number
          }));
          resolve(addresses);
        }
      });
    });
  }

  /**
   * Find addresses by state
   * @param {string} state - State name
   * @param {Object} options - Query options
   */
  static async findByState(state, options = {}) {
    const { limit = 50, offset = 0 } = options;
    const db = database.getDb();
    
    return new Promise((resolve, reject) => {
      const query = `
        SELECT a.*, c.first_name, c.last_name 
        FROM addresses a
        JOIN customers c ON a.customer_id = c.id
        WHERE a.state LIKE ?
        ORDER BY a.city ASC, a.created_at DESC
        LIMIT ? OFFSET ?
      `;
      
      db.all(query, [`%${state}%`, parseInt(limit), parseInt(offset)], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const addresses = rows.map(row => ({
            ...new Address(row),
            customer_name: `${row.first_name} ${row.last_name}`
          }));
          resolve(addresses);
        }
      });
    });
  }

  /**
   * Create a new address
   * @param {Object} addressData - Address data
   */
  static async create(addressData) {
    const db = database.getDb();
    const { customer_id, address_details, city, state, pin_code } = addressData;
    
    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO addresses (customer_id, address_details, city, state, pin_code)
        VALUES (?, ?, ?, ?, ?)
      `;
      
      db.run(query, [customer_id, address_details, city, state, pin_code], function(err) {
        if (err) {
          reject(err);
        } else {
          // Return the created address
          Address.findById(this.lastID)
            .then(address => resolve(address))
            .catch(reject);
        }
      });
    });
  }

  /**
   * Update address
   * @param {number} id - Address ID
   * @param {Object} updateData - Data to update
   */
  static async update(id, updateData) {
    const db = database.getDb();
    
    // Build dynamic update query
    const allowedFields = ['address_details', 'city', 'state', 'pin_code'];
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
      UPDATE addresses 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    return new Promise((resolve, reject) => {
      db.run(query, values, function(err) {
        if (err) {
          reject(err);
        } else if (this.changes === 0) {
          resolve(null); // No address found
        } else {
          // Return the updated address
          Address.findById(id)
            .then(address => resolve(address))
            .catch(reject);
        }
      });
    });
  }

  /**
   * Delete address
   * @param {number} id - Address ID
   */
  static async delete(id) {
    const db = database.getDb();
    
    return new Promise((resolve, reject) => {
      const query = 'DELETE FROM addresses WHERE id = ?';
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
   * Count addresses for a customer
   * @param {number} customerId - Customer ID
   */
  static async countByCustomerId(customerId) {
    const db = database.getDb();
    
    return new Promise((resolve, reject) => {
      const query = 'SELECT COUNT(*) as count FROM addresses WHERE customer_id = ?';
      db.get(query, [customerId], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row ? row.count : 0);
        }
      });
    });
  }

  /**
   * Get all unique cities
   */
  static async getAllCities() {
    const db = database.getDb();
    
    return new Promise((resolve, reject) => {
      const query = `
        SELECT DISTINCT city, COUNT(*) as count
        FROM addresses 
        WHERE city IS NOT NULL AND city != ''
        GROUP BY city
        ORDER BY count DESC, city ASC
      `;
      
      db.all(query, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  /**
   * Get all unique states
   */
  static async getAllStates() {
    const db = database.getDb();
    
    return new Promise((resolve, reject) => {
      const query = `
        SELECT DISTINCT state, COUNT(*) as count
        FROM addresses 
        WHERE state IS NOT NULL AND state != ''
        GROUP BY state
        ORDER BY count DESC, state ASC
      `;
      
      db.all(query, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  /**
   * Search addresses by partial text
   * @param {string} searchTerm - Search term
   * @param {Object} options - Search options
   */
  static async search(searchTerm, options = {}) {
    const { limit = 20, offset = 0 } = options;
    const db = database.getDb();
    
    return new Promise((resolve, reject) => {
      const query = `
        SELECT 
          a.*,
          c.first_name,
          c.last_name,
          c.phone_number,
          (c.first_name || ' ' || c.last_name) as customer_name
        FROM addresses a
        JOIN customers c ON a.customer_id = c.id
        WHERE 
          a.address_details LIKE ? OR
          a.city LIKE ? OR
          a.state LIKE ? OR
          a.pin_code LIKE ? OR
          c.first_name LIKE ? OR
          c.last_name LIKE ? OR
          (c.first_name || ' ' || c.last_name) LIKE ?
        ORDER BY 
          CASE 
            WHEN a.city LIKE ? THEN 1
            WHEN c.first_name LIKE ? OR c.last_name LIKE ? THEN 2
            ELSE 3
          END,
          a.created_at DESC
        LIMIT ? OFFSET ?
      `;
      
      const searchPattern = `%${searchTerm}%`;
      const params = [
        searchPattern, searchPattern, searchPattern, searchPattern, // address fields
        searchPattern, searchPattern, searchPattern, // customer fields
        searchPattern, searchPattern, searchPattern, // sorting
        parseInt(limit), parseInt(offset)
      ];
      
      db.all(query, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          const addresses = rows.map(row => ({
            ...new Address(row),
            customer_name: row.customer_name,
            customer_phone: row.phone_number
          }));
          resolve(addresses);
        }
      });
    });
  }

  /**
   * Get address statistics
   */
  static async getStats() {
    const db = database.getDb();
    
    return new Promise((resolve, reject) => {
      const queries = {
        total: 'SELECT COUNT(*) as total_addresses FROM addresses',
        cities: 'SELECT COUNT(DISTINCT city) as total_cities FROM addresses WHERE city IS NOT NULL',
        states: 'SELECT COUNT(DISTINCT state) as total_states FROM addresses WHERE state IS NOT NULL',
        recent: `SELECT COUNT(*) as recent_addresses FROM addresses WHERE created_at >= datetime('now', '-7 days')`,
        top_cities: `
          SELECT city, COUNT(*) as address_count 
          FROM addresses 
          WHERE city IS NOT NULL 
          GROUP BY city 
          ORDER BY address_count DESC 
          LIMIT 5
        `,
        top_states: `
          SELECT state, COUNT(*) as address_count 
          FROM addresses 
          WHERE state IS NOT NULL 
          GROUP BY state 
          ORDER BY address_count DESC 
          LIMIT 5
        `
      };

      const results = {};
      const queryKeys = Object.keys(queries);
      let completed = 0;

      queryKeys.forEach(key => {
        if (key === 'top_cities' || key === 'top_states') {
          db.all(queries[key], [], (err, rows) => {
            if (err) {
              reject(err);
              return;
            }
            results[key] = rows;
            completed++;
            if (completed === queryKeys.length) {
              resolve(results);
            }
          });
        } else {
          db.get(queries[key], [], (err, row) => {
            if (err) {
              reject(err);
              return;
            }
            Object.assign(results, row);
            completed++;
            if (completed === queryKeys.length) {
              resolve(results);
            }
          });
        }
      });
    });
  }

  // Instance methods

  /**
   * Get the customer for this address
   */
  async getCustomer() {
    const Customer = require('./Customer');
    return await Customer.findById(this.customer_id);
  }

  /**
   * Save the current instance to database
   */
  async save() {
    if (this.id) {
      // Update existing address
      const updateData = {
        address_details: this.address_details,
        city: this.city,
        state: this.state,
        pin_code: this.pin_code
      };
      return await Address.update(this.id, updateData);
    } else {
      // Create new address
      return await Address.create({
        customer_id: this.customer_id,
        address_details: this.address_details,
        city: this.city,
        state: this.state,
        pin_code: this.pin_code
      });
    }
  }

  /**
   * Get formatted address string
   */
  getFormattedAddress() {
    const parts = [
      this.address_details,
      this.city,
      this.state,
      this.pin_code
    ].filter(part => part && part.trim());
    
    return parts.join(', ');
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
   * Validate address data
   */
  static validateData(data) {
    const errors = [];
    
    if (!data.customer_id || !Number.isInteger(Number(data.customer_id))) {
      errors.push('Customer ID is required and must be a valid integer');
    }

    if (!data.address_details || typeof data.address_details !== 'string' || data.address_details.trim().length === 0) {
      errors.push('Address details are required and must be a non-empty string');
    } else if (data.address_details.length > 500) {
      errors.push('Address details must be 500 characters or less');
    }

    if (!data.city || typeof data.city !== 'string' || data.city.trim().length === 0) {
      errors.push('City is required and must be a non-empty string');
    } else if (data.city.length > 100) {
      errors.push('City must be 100 characters or less');
    }

    if (!data.state || typeof data.state !== 'string' || data.state.trim().length === 0) {
      errors.push('State is required and must be a non-empty string');
    } else if (data.state.length > 100) {
      errors.push('State must be 100 characters or less');
    }

    if (!data.pin_code || typeof data.pin_code !== 'string' || data.pin_code.trim().length === 0) {
      errors.push('PIN code is required and must be a non-empty string');
    } else if (data.pin_code.length > 20) {
      errors.push('PIN code must be 20 characters or less');
    }

    return errors;
  }
}

module.exports = Address;