// CustomerForm.js
import React, { useState, useEffect } from 'react';
import { useValidation } from '../hooks/useValidation';
import { toast } from './Toast';
import '../styles/components.css';

const CustomerForm = ({ customer = null, onSubmit, onCancel, isLoading = false }) => {
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        phone_number: ''
    });

    const validationRules = {
        first_name: { required: true, minLength: 1, maxLength: 50 },
        last_name: { required: true, minLength: 1, maxLength: 50 },
        phone_number: { required: true, pattern: /^[+]?[0-9\s\-()]+$/ }
    };

    const { errors, validate, validateField, clearError } = useValidation(validationRules);

    useEffect(() => {
        if (customer) {
            setFormData({
                first_name: customer.first_name || '',
                last_name: customer.last_name || '',
                phone_number: customer.phone_number || ''
            });
        }
    }, [customer]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        // Clear error when user starts typing
        if (errors[name]) {
            clearError(name);
        }

        // Validate field on blur
        setTimeout(() => validateField(name, value), 0);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate(formData)) {
            toast.error('Please fix the errors before submitting');
            return;
        }

        try {
            await onSubmit(formData);
        } catch (error) {
            toast.error(error.message || 'Failed to save customer');
        }
    };

    const isEditing = Boolean(customer?.id);

    return (
        <form onSubmit={handleSubmit} className="customer-form">
            <div className="form-group">
                <label htmlFor="first_name" className="form-label">
                    First Name *
                </label>
                <input
                    type="text"
                    id="first_name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleInputChange}
                    className={`form-input ${errors.first_name ? 'error' : ''}`}
                    disabled={isLoading}
                    placeholder="Enter first name"
                />
                {errors.first_name && (
                    <span className="error-message">{errors.first_name}</span>
                )}
            </div>

            <div className="form-group">
                <label htmlFor="last_name" className="form-label">
                    Last Name *
                </label>
                <input
                    type="text"
                    id="last_name"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleInputChange}
                    className={`form-input ${errors.last_name ? 'error' : ''}`}
                    disabled={isLoading}
                    placeholder="Enter last name"
                />
                {errors.last_name && (
                    <span className="error-message">{errors.last_name}</span>
                )}
            </div>

            <div className="form-group">
                <label htmlFor="phone_number" className="form-label">
                    Phone Number *
                </label>
                <input
                    type="tel"
                    id="phone_number"
                    name="phone_number"
                    value={formData.phone_number}
                    onChange={handleInputChange}
                    className={`form-input ${errors.phone_number ? 'error' : ''}`}
                    disabled={isLoading}
                    placeholder="e.g., +1-555-0123"
                />
                {errors.phone_number && (
                    <span className="error-message">{errors.phone_number}</span>
                )}
            </div>

            <div className="form-actions">
                <button
                    type="button"
                    onClick={onCancel}
                    className="btn btn-outline"
                    disabled={isLoading}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isLoading}
                >
                    {isLoading ? 'Saving...' : isEditing ? 'Update Customer' : 'Create Customer'}
                </button>
            </div>
        </form>
    );
};



export default CustomerForm;