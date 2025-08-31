// server/controllers/addressController.js
const Address = require('../models/Address');
const Customer = require('../models/Customer');

class AddressController {
  /**
   * GET /api/addresses/:id
   * Get a single address by ID
   */
  static async getById(req, res, next) {
    try {
      const { id, addressId } = req.params;
      const addressIdToUse = addressId || id;

      // Validate ID
      if (!addressIdToUse || !Number.isInteger(Number(addressIdToUse))) {
        return res.status(400).json({
          success: false,
          error: 'Invalid address ID'
        });
      }

      const address = await Address.findById(parseInt(addressIdToUse));
      
      if (!address) {
        return res.status(404).json({
          success: false,
          error: 'Address not found'
        });
      }

      // Optionally include customer information
      const customer = await Customer.findById(address.customer_id);

      res.json({
        success: true,
        data: {
          ...address.toJSON(),
          customer: customer ? {
            id: customer.id,
            name: customer.getFullName(),
            phone_number: customer.phone_number
          } : null
        }
      });

    } catch (error) {
      console.error('Error in AddressController.getById:', error);
      next(error);
    }
  }

  /**
   * PUT /api/addresses/:addressId
   * Update an address
   */
  static async update(req, res, next) {
    try {
      const { addressId, id } = req.params;
      const addressIdToUse = addressId || id;
      const { address_details, city, state, pin_code } = req.body;

      // Validate ID
      if (!addressIdToUse || !Number.isInteger(Number(addressIdToUse))) {
        return res.status(400).json({
          success: false,
          error: 'Invalid address ID'
        });
      }

      // Check if address exists
      const existingAddress = await Address.findById(parseInt(addressIdToUse));
      if (!existingAddress) {
        return res.status(404).json({
          success: false,
          error: 'Address not found'
        });
      }

      // Prepare update data
      const updateData = {};
      if (address_details !== undefined) updateData.address_details = address_details;
      if (city !== undefined) updateData.city = city;
      if (state !== undefined) updateData.state = state;
      if (pin_code !== undefined) updateData.pin_code = pin_code;

      // Validate update data
      const validationData = {
        customer_id: existingAddress.customer_id,
        address_details: updateData.address_details || existingAddress.address_details,
        city: updateData.city || existingAddress.city,
        state: updateData.state || existingAddress.state,
        pin_code: updateData.pin_code || existingAddress.pin_code
      };

      const validationErrors = Address.validateData(validationData);
      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: validationErrors
        });
      }

      // Trim string values
      Object.keys(updateData).forEach(key => {
        if (typeof updateData[key] === 'string') {
          updateData[key] = updateData[key].trim();
        }
      });

      // Update address
      const address = await Address.update(parseInt(addressIdToUse), updateData);
      
      if (!address) {
        return res.status(404).json({
          success: false,
          error: 'Address not found'
        });
      }

      // Get customer information
      const customer = await Customer.findById(address.customer_id);

      res.json({
        success: true,
        message: 'Address updated successfully',
        data: {
          ...address.toJSON(),
          customer: customer ? {
            id: customer.id,
            name: customer.getFullName()
          } : null
        }
      });

    } catch (error) {
      console.error('Error in AddressController.update:', error);
      next(error);
    }
  }

  /**
   * DELETE /api/addresses/:addressId
   * Delete an address
   */
  static async delete(req, res, next) {
    try {
      const { addressId, id } = req.params;
      const addressIdToUse = addressId || id;

      // Validate ID
      if (!addressIdToUse || !Number.isInteger(Number(addressIdToUse))) {
        return res.status(400).json({
          success: false,
          error: 'Invalid address ID'
        });
      }

      // Check if address exists and get customer info for response
      const existingAddress = await Address.findById(parseInt(addressIdToUse));
      if (!existingAddress) {
        return res.status(404).json({
          success: false,
          error: 'Address not found'
        });
      }

      // Get customer information before deletion
      const customer = await Customer.findById(existingAddress.customer_id);

      // Delete address
      const deleted = await Address.delete(parseInt(addressIdToUse));
      
      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'Address not found'
        });
      }

      res.json({
        success: true,
        message: 'Address deleted successfully',
        customer: customer ? {
          id: customer.id,
          name: customer.getFullName()
        } : null
      });

    } catch (error) {
      console.error('Error in AddressController.delete:', error);
      next(error);
    }
  }

  /**
   * GET /api/addresses/search
   * Search addresses by various criteria
   */
  static async search(req, res, next) {
    try {
      const {
        q: searchTerm = '',
        city = '',
        state = '',
        page = 1,
        limit = 20
      } = req.query;

      if (!searchTerm.trim() && !city.trim() && !state.trim()) {
        return res.status(400).json({
          success: false,
          error: 'At least one search parameter is required'
        });
      }

      // Validate pagination parameters
      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.min(100, Math.max(1, parseInt(limit))); // Cap at 100
      const offset = (pageNum - 1) * limitNum;

      let addresses = [];

      if (searchTerm.trim()) {
        // General search
        addresses = await Address.search(searchTerm.trim(), {
          limit: limitNum,
          offset
        });
      } else if (city.trim()) {
        // City-specific search
        addresses = await Address.findByCity(city.trim(), {
          limit: limitNum,
          offset
        });
      } else if (state.trim()) {
        // State-specific search
        addresses = await Address.findByState(state.trim(), {
          limit: limitNum,
          offset
        });
      }

      res.json({
        success: true,
        data: addresses,
        pagination: {
          page: pageNum,
          limit: limitNum,
          hasNext: addresses.length === limitNum, // Approximate
          hasPrev: pageNum > 1
        },
        search: {
          term: searchTerm.trim(),
          city: city.trim(),
          state: state.trim()
        },
        count: addresses.length
      });

    } catch (error) {
      console.error('Error in AddressController.search:', error);
      next(error);
    }
  }

  /**
   * GET /api/addresses/cities
   * Get all unique cities with address counts
   */
  static async getCities(req, res, next) {
    try {
      const cities = await Address.getAllCities();
      
      res.json({
        success: true,
        data: cities,
        count: cities.length
      });

    } catch (error) {
      console.error('Error in AddressController.getCities:', error);
      next(error);
    }
  }

  /**
   * GET /api/addresses/states
   * Get all unique states with address counts
   */
  static async getStates(req, res, next) {
    try {
      const states = await Address.getAllStates();
      
      res.json({
        success: true,
        data: states,
        count: states.length
      });

    } catch (error) {
      console.error('Error in AddressController.getStates:', error);
      next(error);
    }
  }

  /**
   * GET /api/addresses/stats
   * Get address statistics
   */
  static async getStats(req, res, next) {
    try {
      const stats = await Address.getStats();
      
      res.json({
        success: true,
        data: stats
      });

    } catch (error) {
      console.error('Error in AddressController.getStats:', error);
      next(error);
    }
  }

  /**
   * GET /api/addresses/by-city/:city
   * Get all addresses in a specific city
   */
  static async getByCity(req, res, next) {
    try {
      const { city } = req.params;
      const { page = 1, limit = 20, sortBy = 'created_at', sortOrder = 'DESC' } = req.query;

      if (!city || city.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'City name is required'
        });
      }

      // Validate pagination parameters
      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
      const offset = (pageNum - 1) * limitNum;

      const addresses = await Address.findByCity(city.trim(), {
        limit: limitNum,
        offset,
        sortBy,
        sortOrder
      });

      res.json({
        success: true,
        data: addresses,
        city: city.trim(),
        pagination: {
          page: pageNum,
          limit: limitNum,
          hasNext: addresses.length === limitNum, // Approximate
          hasPrev: pageNum > 1
        },
        count: addresses.length
      });

    } catch (error) {
      console.error('Error in AddressController.getByCity:', error);
      next(error);
    }
  }

  /**
   * GET /api/addresses/by-state/:state
   * Get all addresses in a specific state
   */
  static async getByState(req, res, next) {
    try {
      const { state } = req.params;
      const { page = 1, limit = 20 } = req.query;

      if (!state || state.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'State name is required'
        });
      }

      // Validate pagination parameters
      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
      const offset = (pageNum - 1) * limitNum;

      const addresses = await Address.findByState(state.trim(), {
        limit: limitNum,
        offset
      });

      res.json({
        success: true,
        data: addresses,
        state: state.trim(),
        pagination: {
          page: pageNum,
          limit: limitNum,
          hasNext: addresses.length === limitNum, // Approximate
          hasPrev: pageNum > 1
        },
        count: addresses.length
      });

    } catch (error) {
      console.error('Error in AddressController.getByState:', error);
      next(error);
    }
  }

  /**
   * POST /api/addresses/batch
   * Create multiple addresses at once (useful for data import)
   */
  static async createBatch(req, res, next) {
    try {
      const { addresses } = req.body;

      if (!Array.isArray(addresses) || addresses.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Addresses array is required and must not be empty'
        });
      }

      if (addresses.length > 50) {
        return res.status(400).json({
          success: false,
          error: 'Cannot create more than 50 addresses at once'
        });
      }

      // Validate all addresses first
      const validationErrors = [];
      addresses.forEach((addressData, index) => {
        const errors = Address.validateData(addressData);
        if (errors.length > 0) {
          validationErrors.push({
            index,
            errors
          });
        }
      });

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed for some addresses',
          details: validationErrors
        });
      }

      // Create all addresses
      const createdAddresses = [];
      const failures = [];

      for (let i = 0; i < addresses.length; i++) {
        try {
          // Trim string values
          const addressData = { ...addresses[i] };
          Object.keys(addressData).forEach(key => {
            if (typeof addressData[key] === 'string') {
              addressData[key] = addressData[key].trim();
            }
          });

          const address = await Address.create(addressData);
          createdAddresses.push(address);
        } catch (error) {
          failures.push({
            index: i,
            data: addresses[i],
            error: error.message
          });
        }
      }

      const response = {
        success: createdAddresses.length > 0,
        message: `Created ${createdAddresses.length} addresses successfully`,
        data: createdAddresses,
        created: createdAddresses.length,
        failed: failures.length
      };

      if (failures.length > 0) {
        response.failures = failures;
      }

      res.status(createdAddresses.length > 0 ? 201 : 400).json(response);

    } catch (error) {
      console.error('Error in AddressController.createBatch:', error);
      next(error);
    }
  }

  /**
   * GET /api/addresses/customer/:customerId/count
   * Get count of addresses for a specific customer
   */
  static async getCustomerAddressCount(req, res, next) {
    try {
      const { customerId } = req.params;

      // Validate customer ID
      if (!customerId || !Number.isInteger(Number(customerId))) {
        return res.status(400).json({
          success: false,
          error: 'Invalid customer ID'
        });
      }

      // Check if customer exists
      const customer = await Customer.findById(parseInt(customerId));
      if (!customer) {
        return res.status(404).json({
          success: false,
          error: 'Customer not found'
        });
      }

      const count = await Address.countByCustomerId(parseInt(customerId));

      res.json({
        success: true,
        data: {
          customer_id: parseInt(customerId),
          customer_name: customer.getFullName(),
          address_count: count
        }
      });

    } catch (error) {
      console.error('Error in AddressController.getCustomerAddressCount:', error);
      next(error);
    }
  }
}

module.exports = AddressController;
