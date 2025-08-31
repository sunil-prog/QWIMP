// Utils Directory - client/src/utils/

// validation.js
export const validateField = (value, rules) => {
    // Handle required validation
    if (rules.required && (!value || value.toString().trim() === '')) {
        return 'This field is required';
    }

    // Skip other validations if field is empty and not required
    if (!value && !rules.required) {
        return null;
    }

    // Handle string length validations
    if (typeof value === 'string') {
        if (rules.minLength && value.trim().length < rules.minLength) {
            return `Minimum ${rules.minLength} characters required`;
        }

        if (rules.maxLength && value.trim().length > rules.maxLength) {
            return `Maximum ${rules.maxLength} characters allowed`;
        }
    }

    // Handle numeric validations
    if (typeof value === 'number' || (typeof value === 'string' && !isNaN(Number(value)))) {
        const numValue = Number(value);

        if (rules.min !== undefined && numValue < rules.min) {
            return `Minimum value is ${rules.min}`;
        }

        if (rules.max !== undefined && numValue > rules.max) {
            return `Maximum value is ${rules.max}`;
        }
    }

    // Handle pattern validation (regex)
    if (rules.pattern && !rules.pattern.test(value.toString())) {
        return rules.patternMessage || 'Invalid format';
    }

    // Handle email validation
    if (rules.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            return 'Invalid email address';
        }
    }

    // Handle phone number validation
    if (rules.phone) {
        const phoneRegex = /^[+]?[0-9\s\-()]{10,}$/;
        if (!phoneRegex.test(value)) {
            return 'Invalid phone number format';
        }
    }

    // Handle custom validation function
    if (rules.custom && typeof rules.custom === 'function') {
        const customError = rules.custom(value);
        if (customError) {
            return customError;
        }
    }

    return null;
};

export const validateForm = (data, rules) => {
    const errors = {};

    Object.keys(rules).forEach(fieldName => {
        const value = data[fieldName];
        const fieldRules = rules[fieldName];
        const error = validateField(value, fieldRules);

        if (error) {
            errors[fieldName] = error;
        }
    });

    return errors;
};

// Common validation rules
export const validationRules = {
    customer: {
        first_name: {
            required: true,
            minLength: 1,
            maxLength: 50,
            pattern: /^[a-zA-Z\s]+$/,
            patternMessage: 'First name should only contain letters and spaces'
        },
        last_name: {
            required: true,
            minLength: 1,
            maxLength: 50,
            pattern: /^[a-zA-Z\s]+$/,
            patternMessage: 'Last name should only contain letters and spaces'
        },
        phone_number: {
            required: true,
            pattern: /^[+]?[0-9\s\-()]+$/,
            patternMessage: 'Enter a valid phone number (e.g., +1-555-0123)'
        }
    },
    address: {
        address_details: {
            required: true,
            minLength: 5,
            maxLength: 200
        },
        city: {
            required: true,
            minLength: 2,
            maxLength: 50,
            pattern: /^[a-zA-Z\s]+$/,
            patternMessage: 'City should only contain letters and spaces'
        },
        state: {
            required: true,
            minLength: 2,
            maxLength: 50,
            pattern: /^[a-zA-Z\s]+$/,
            patternMessage: 'State should only contain letters and spaces'
        },
        pin_code: {
            required: true,
            minLength: 3,
            maxLength: 20,
            pattern: /^[0-9A-Za-z\s\-]+$/,
            patternMessage: 'Enter a valid PIN code'
        }
    }
};

