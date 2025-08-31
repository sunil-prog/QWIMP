// server/middleware/validation.js
const Joi = require('joi');

// Joi schemas for validation
const customerSchema = Joi.object({
  first_name: Joi.string()
    .trim()
    .min(1)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .required()
    .messages({
      'string.empty': 'First name is required',
      'string.min': 'First name must be at least 1 character long',
      'string.max': 'First name must be at most 50 characters long',
      'string.pattern.base': 'First name can only contain letters and spaces'
    }),
  
  last_name: Joi.string()
    .trim()
    .min(1)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .required()
    .messages({
      'string.empty': 'Last name is required',
      'string.min': 'Last name must be at least 1 character long',
      'string.max': 'Last name must be at most 50 characters long',
      'string.pattern.base': 'Last name can only contain letters and spaces'
    }),
  
  phone_number: Joi.string()
    .trim()
    .min(10)
    .max(20)
    .pattern(/^[+0-9\s\-()]+$/)
    .required()
    .messages({
      'string.empty': 'Phone number is required',
      'string.min': 'Phone number must be at least 10 characters long',
      'string.max': 'Phone number must be at most 20 characters long',
      'string.pattern.base': 'Phone number can only contain digits, spaces, hyphens, parentheses, and plus sign'
    })
});

const customerUpdateSchema = Joi.object({
  first_name: Joi.string()
    .trim()
    .min(1)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .messages({
      'string.empty': 'First name cannot be empty',
      'string.min': 'First name must be at least 1 character long',
      'string.max': 'First name must be at most 50 characters long',
      'string.pattern.base': 'First name can only contain letters and spaces'
    }),
  
  last_name: Joi.string()
    .trim()
    .min(1)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .messages({
      'string.empty': 'Last name cannot be empty',
      'string.min': 'Last name must be at least 1 character long',
      'string.max': 'Last name must be at most 50 characters long',
      'string.pattern.base': 'Last name can only contain letters and spaces'
    }),
  
  phone_number: Joi.string()
    .trim()
    .min(10)
    .max(20)
    .pattern(/^[+0-9\s\-()]+$/)
    .messages({
      'string.empty': 'Phone number cannot be empty',
      'string.min': 'Phone number must be at least 10 characters long',
      'string.max': 'Phone number must be at most 20 characters long',
      'string.pattern.base': 'Phone number can only contain digits, spaces, hyphens, parentheses, and plus sign'
    })
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

const addressSchema = Joi.object({
  address_details: Joi.string()
    .trim()
    .min(5)
    .max(500)
    .required()
    .messages({
      'string.empty': 'Address details are required',
      'string.min': 'Address details must be at least 5 characters long',
      'string.max': 'Address details must be at most 500 characters long'
    }),
  
  city: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .pattern(/^[a-zA-Z\s\-']+$/)
    .required()
    .messages({
      'string.empty': 'City is required',
      'string.min': 'City must be at least 2 characters long',
      'string.max': 'City must be at most 100 characters long',
      'string.pattern.base': 'City can only contain letters, spaces, hyphens, and apostrophes'
    }),
  
  state: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .pattern(/^[a-zA-Z\s\-']+$/)
    .required()
    .messages({
      'string.empty': 'State is required',
      'string.min': 'State must be at least 2 characters long',
      'string.max': 'State must be at most 100 characters long',
      'string.pattern.base': 'State can only contain letters, spaces, hyphens, and apostrophes'
    }),
  
  pin_code: Joi.string()
    .trim()
    .min(3)
    .max(20)
    .pattern(/^[0-9A-Za-z\s\-]+$/)
    .required()
    .messages({
      'string.empty': 'PIN code is required',
      'string.min': 'PIN code must be at least 3 characters long',
      'string.max': 'PIN code must be at most 20 characters long',
      'string.pattern.base': 'PIN code can only contain alphanumeric characters, spaces, and hyphens'
    })
});

const addressUpdateSchema = Joi.object({
  address_details: Joi.string()
    .trim()
    .min(5)
    .max(500)
    .messages({
      'string.empty': 'Address details cannot be empty',
      'string.min': 'Address details must be at least 5 characters long',
      'string.max': 'Address details must be at most 500 characters long'
    }),
  
  city: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .pattern(/^[a-zA-Z\s\-']+$/)
    .messages({
      'string.empty': 'City cannot be empty',
      'string.min': 'City must be at least 2 characters long',
      'string.max': 'City must be at most 100 characters long',
      'string.pattern.base': 'City can only contain letters, spaces, hyphens, and apostrophes'
    }),
  
  state: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .pattern(/^[a-zA-Z\s\-']+$/)
    .messages({
      'string.empty': 'State cannot be empty',
      'string.min': 'State must be at least 2 characters long',
      'string.max': 'State must be at most 100 characters long',
      'string.pattern.base': 'State can only contain letters, spaces, hyphens, and apostrophes'
    }),
  
  pin_code: Joi.string()
    .trim()
    .min(3)
    .max(20)
    .pattern(/^[0-9A-Za-z\s\-]+$/)
    .messages({
      'string.empty': 'PIN code cannot be empty',
      'string.min': 'PIN code must be at least 3 characters long',
      'string.max': 'PIN code must be at most 20 characters long',
      'string.pattern.base': 'PIN code can only contain alphanumeric characters, spaces, and hyphens'
    })
}).min(1).messages({
  'object.min': 'At least one field must be provided for update'
});

const idSchema = Joi.number().integer().positive().required().messages({
  'number.base': 'ID must be a number',
  'number.integer': 'ID must be an integer',
  'number.positive': 'ID must be positive',
  'any.required': 'ID is required'
});

// Pagination validation schema
const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sortBy: Joi.string().valid('id', 'first_name', 'last_name', 'phone_number', 'created_at', 'updated_at').default('updated_at'),
  sortOrder: Joi.string().valid('ASC', 'DESC').default('DESC'),
  search: Joi.string().trim().allow('').default(''),
  city: Joi.string().trim().allow('').default('')
});

// Validation middleware functions
const validateCustomer = (req, res, next) => {
  const isUpdate = req.method === 'PUT';
  const schema = isUpdate ? customerUpdateSchema : customerSchema;
  
  const { error, value } = schema.validate(req.body, { abortEarly: false });
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors
    });
  }
  
  // Replace the request body with validated and sanitized data
  req.body = value;
  next();
};

const validateAddress = (req, res, next) => {
  const isUpdate = req.method === 'PUT';
  const schema = isUpdate ? addressUpdateSchema : addressSchema;
  
  const { error, value } = schema.validate(req.body, { abortEarly: false });
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: errors
    });
  }
  
  // Replace the request body with validated and sanitized data
  req.body = value;
  next();
};

const validateId = (req, res, next) => {
  const idParam = req.params.id || req.params.addressId || req.params.customerId;
  
  if (!idParam) {
    return res.status(400).json({
      success: false,
      error: 'ID parameter is required'
    });
  }
  
  const { error } = idSchema.validate(parseInt(idParam));
  
  if (error) {
    return res.status(400).json({
      success: false,
      error: 'Invalid ID format',
      details: error.details[0].message
    });
  }
  
  next();
};

const validatePagination = (req, res, next) => {
  const { error, value } = paginationSchema.validate(req.query, { allowUnknown: true });
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      error: 'Invalid pagination parameters',
      details: errors
    });
  }
  
  // Merge validated values back into query
  Object.assign(req.query, value);
  next();
};

// Additional validation helpers
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePhoneNumber = (phone) => {
  // Remove all non-digit characters except +
  const cleanPhone = phone.replace(/[^\d+]/g, '');
  
  // Check if it's a valid format
  if (cleanPhone.length < 10 || cleanPhone.length > 15) {
    return false;
  }
  
  // Check if it starts with + (international) or is domestic
  return /^(\+\d{1,3})?\d{10,14}$/.test(cleanPhone);
};

const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  // Remove potentially dangerous characters
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove HTML brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, ''); // Remove event handlers
};

// Validation error formatter
const formatValidationError = (error) => {
  if (error.isJoi) {
    return {
      success: false,
      error: 'Validation failed',
      details: error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
        value: detail.context.value
      }))
    };
  }
  
  return {
    success: false,
    error: error.message || 'Validation failed'
  };
};

// Custom validation rules
const customValidations = {
  // Check if customer exists
  customerExists: async (customerId) => {
    const Customer = require('../models/Customer');
    try {
      const customer = await Customer.findById(customerId);
      return !!customer;
    } catch (error) {
      return false;
    }
  },
  
  // Check if phone number is unique
  phoneNumberUnique: async (phoneNumber, excludeCustomerId = null) => {
    const Customer = require('../models/Customer');
    try {
      const customer = await Customer.findByPhoneNumber(phoneNumber);
      if (!customer) return true;
      return excludeCustomerId && customer.id === excludeCustomerId;
    } catch (error) {
      return false;
    }
  }
};

module.exports = {
  validateCustomer,
  validateAddress,
  validateId,
  validatePagination,
  validateEmail,
  validatePhoneNumber,
  sanitizeInput,
  formatValidationError,
  customValidations,
  schemas: {
    customerSchema,
    customerUpdateSchema,
    addressSchema,
    addressUpdateSchema,
    idSchema,
    paginationSchema
  }
};
