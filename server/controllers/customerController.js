// server/controllers/customerController.js
const Customer = require('../models/Customer');
const Address = require('../models/Address');

class CustomerController {
  /**
   * GET /api/customers
   * Get all customers with optional filtering, searching, and pagination
   */
  static async getAll(req, res, next) {
    try {
      const {
        search = '',
        city = '',
        page = 1,
        limit = 10,
        sortBy = 'updated_at',
        sortOrder = 'DESC'
      } = req.query;

      // Validate pagination parameters
      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.min(100, Math.max(1, parseInt(limit))); // Cap at 100
      
      // Get customers and total count in parallel
      const [customers, totalCount] = await Promise.all([
        Customer.findAll({
          search: search.trim(),
          city: city.trim(),
          page: pageNum,
          limit: limitNum,
          sortBy,
          sortOrder
        }),
        Customer.countAll({
          search: search.trim(),
          city: city.trim()
        })
      ]);

      // Calculate pagination info
      const totalPages = Math.ceil(totalCount / limitNum);
      const hasNextPage = pageNum < totalPages;
      const hasPrevPage = pageNum > 1;

      res.json({
        success: true,
        data: customers,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: totalCount,
          pages: totalPages,
          hasNext: hasNextPage,
          hasPrev: hasPrevPage
        },
        filters: {
          search: search.trim(),
          city: city.trim(),
          sortBy,
          sortOrder
        }
      });

    } catch (error) {
      console.error('Error in CustomerController.getAll:', error);
      next(error);
    }
  }

  /**
   * GET /api/customers/:id
   * Get a single customer by ID
   */
  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      
      // Validate ID
      if (!id || !Number.isInteger(Number(id))) {
        return res.status(400).json({
          success: false,
          error: 'Invalid customer ID'
        });
      }

      const customer = await Customer.findById(parseInt(id));
      
      if (!customer) {
        return res.status(404).json({
          success: false,
          error: 'Customer not found'
        });
      }

      res.json({
        success: true,
        data: customer
      });

    } catch (error) {
      console.error('Error in CustomerController.getById:', error);
      next(error);
    }
  }

  /**
   * POST /api/customers
   * Create a new customer
   */
  static async create(req, res, next) {
    try {
      const { first_name, last_name, phone_number } = req.body;

      // Validate input data
      const validationErrors = Customer.validateData({
        first_name,
        last_name,
        phone_number
      });

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors
        });
      }

      // Check if phone number already exists
      const existingCustomer = await Customer.findByPhoneNumber(phone_number.trim());
      if (existingCustomer) {
        return res.status(409).json({
          success: false,
          error: 'Phone number already exists',
          field: 'phone_number'
        });
      }

      // Create customer
      const customer = await Customer.create({
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        phone_number: phone_number.trim()
      });

      res.status(201).json({
        success: true,
        message: 'Customer created successfully',
        data: customer
      });

    } catch (error) {
      console.error('Error in CustomerController.create:', error);
      
      // Handle SQLite unique constraint error
      if (error.message && error.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({
          success: false,
          error: 'Phone number already exists',
          field: 'phone_number'
        });
      }
      
      next(error);
    }
  }

  /**
   * PUT /api/customers/:id
   * Update a customer
   */
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const { first_name, last_name, phone_number } = req.body;

      // Validate ID
      if (!id || !Number.isInteger(Number(id))) {
        return res.status(400).json({
          success: false,
          error: 'Invalid customer ID'
        });
      }

      // Validate input data
      const updateData = {};
      if (first_name !== undefined) updateData.first_name = first_name;
      if (last_name !== undefined) updateData.last_name = last_name;
      if (phone_number !== undefined) updateData.phone_number = phone_number;

      const validationErrors = Customer.validateData({
        first_name: updateData.first_name || 'valid',
        last_name: updateData.last_name || 'valid',
        phone_number: updateData.phone_number || '+1234567890'
      });

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors
        });
      }

      // Check if phone number already exists (if being updated)
      if (phone_number) {
        const existingCustomer = await Customer.findByPhoneNumber(phone_number.trim());
        if (existingCustomer && existingCustomer.id !== parseInt(id)) {
          return res.status(409).json({
            success: false,
            error: 'Phone number already exists',
            field: 'phone_number'
          });
        }
      }

      // Trim string values
      Object.keys(updateData).forEach(key => {
        if (typeof updateData[key] === 'string') {
          updateData[key] = updateData[key].trim();
        }
      });

      // Update customer
      const customer = await Customer.update(parseInt(id), updateData);
      
      if (!customer) {
        return res.status(404).json({
          success: false,
          error: 'Customer not found'
        });
      }

      res.json({
        success: true,
        message: 'Customer updated successfully',
        data: customer
      });

    } catch (error) {
      console.error('Error in CustomerController.update:', error);
      
      // Handle SQLite unique constraint error
      if (error.message && error.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({
          success: false,
          error: 'Phone number already exists',
          field: 'phone_number'
        });
      }
      
      next(error);
    }
  }

  /**
   * DELETE /api/customers/:id
   * Delete a customer (and all their addresses)
   */
  static async delete(req, res, next) {
    try {
      const { id } = req.params;

      // Validate ID
      if (!id || !Number.isInteger(Number(id))) {
        return res.status(400).json({
          success: false,
          error: 'Invalid customer ID'
        });
      }

      // Check if customer exists
      const customer = await Customer.findById(parseInt(id));
      if (!customer) {
        return res.status(404).json({
          success: false,
          error: 'Customer not found'
        });
      }

      // Get address count for logging
      const addressCount = await Address.countByCustomerId(parseInt(id));

      // Delete customer (CASCADE will delete addresses)
      const deleted = await Customer.delete(parseInt(id));
      
      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'Customer not found'
        });
      }

      res.json({
        success: true,
        message: `Customer deleted successfully${addressCount > 0 ? ` (including ${addressCount} address${addressCount > 1 ? 'es' : ''})` : ''}`,
        deleted_addresses: addressCount
      });

    } catch (error) {
      console.error('Error in CustomerController.delete:', error);
      next(error);
    }
  }

  /**
   * GET /api/customers/:id/addresses
   * Get all addresses for a specific customer
   */
  static async getAddresses(req, res, next) {
    try {
      const { id } = req.params;
      const { sortBy = 'created_at', sortOrder = 'DESC' } = req.query;

      // Validate ID
      if (!id || !Number.isInteger(Number(id))) {
        return res.status(400).json({
          success: false,
          error: 'Invalid customer ID'
        });
      }

      // Check if customer exists
      const customer = await Customer.findById(parseInt(id));
      if (!customer) {
        return res.status(404).json({
          success: false,
          error: 'Customer not found'
        });
      }

      // Get addresses
      const addresses = await Address.findByCustomerId(parseInt(id), {
        sortBy,
        sortOrder
      });

      res.json({
        success: true,
        data: addresses,
        customer: {
          id: customer.id,
          name: customer.getFullName()
        },
        count: addresses.length
      });

    } catch (error) {
      console.error('Error in CustomerController.getAddresses:', error);
      next(error);
    }
  }

  /**
   * POST /api/customers/:id/addresses
   * Add a new address to a customer
   */
  static async addAddress(req, res, next) {
    try {
      const { id } = req.params;
      const { address_details, city, state, pin_code } = req.body;

      // Validate customer ID
      if (!id || !Number.isInteger(Number(id))) {
        return res.status(400).json({
          success: false,
          error: 'Invalid customer ID'
        });
      }

      // Check if customer exists
      const customer = await Customer.findById(parseInt(id));
      if (!customer) {
        return res.status(404).json({
          success: false,
          error: 'Customer not found'
        });
      }

      // Validate address data
      const addressData = {
        customer_id: parseInt(id),
        address_details,
        city,
        state,
        pin_code
      };

      const validationErrors = Address.validateData(addressData);
      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors
        });
      }

      // Trim string values
      Object.keys(addressData).forEach(key => {
        if (typeof addressData[key] === 'string') {
          addressData[key] = addressData[key].trim();
        }
      });

      // Create address
      const address = await Address.create(addressData);

      res.status(201).json({
        success: true,
        message: 'Address added successfully',
        data: address,
        customer: {
          id: customer.id,
          name: customer.getFullName()
        }
      });

    } catch (error) {
      console.error('Error in CustomerController.addAddress:', error);
      next(error);
    }
  }

  /**
   * GET /api/customers/cities
   * Get all unique cities from customer addresses
   */
  static async getCities(req, res, next) {
    try {
      const cities = await Customer.getCities();
      
      res.json({
        success: true,
        data: cities,
        count: cities.length
      });

    } catch (error) {
      console.error('Error in CustomerController.getCities:', error);
      next(error);
    }
  }

  /**
   * GET /api/customers/stats
   * Get customer statistics
   */
  static async getStats(req, res, next) {
    try {
      const stats = await Customer.getStats();
      
      res.json({
        success: true,
        data: stats
      });

    } catch (error) {
      console.error('Error in CustomerController.getStats:', error);
      next(error);
    }
  }

  /**
   * GET /api/customers/search
   * Search customers by various criteria
   */
  static async search(req, res, next) {
    try {
      const {
        q: searchTerm = '',
        city = '',
        state = '',
        page = 1,
        limit = 10
      } = req.query;

      if (!searchTerm.trim() && !city.trim() && !state.trim()) {
        return res.status(400).json({
          success: false,
          error: 'At least one search parameter is required'
        });
      }

      // Use the existing getAll method with search parameters
      req.query = {
        search: searchTerm,
        city,
        page,
        limit
      };

      await CustomerController.getAll(req, res, next);

    } catch (error) {
      console.error('Error in CustomerController.search:', error);
      next(error);
    }
  }
}

module.exports = CustomerController;