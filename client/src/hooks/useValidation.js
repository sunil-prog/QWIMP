// useValidation.js
import { useState, useCallback } from 'react';
import { validateField as validateFieldUtil, validateForm } from '../utils/validation';

export const useValidation = (rules) => {
    const [errors, setErrors] = useState({});

    const validateField = useCallback((fieldName, value) => {
        const fieldRules = rules[fieldName];
        if (!fieldRules) return true;

        const error = validateFieldUtil(value, fieldRules);

        setErrors(prev => ({
            ...prev,
            [fieldName]: error
        }));

        return !error;
    }, [rules]);

    const validate = useCallback((data) => {
        const validationErrors = validateForm(data, rules);
        setErrors(validationErrors);
        return Object.keys(validationErrors).length === 0;
    }, [rules]);

    const clearError = useCallback((fieldName) => {
        setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[fieldName];
            return newErrors;
        });
    }, []);

    const clearAllErrors = useCallback(() => {
        setErrors({});
    }, []);

    return {
        errors,
        validateField,
        validate,
        clearError,
        clearAllErrors
    };
};



