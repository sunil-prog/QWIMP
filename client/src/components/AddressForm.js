// AddressForm.js
import React, { useState, useEffect } from 'react';
import { useValidation } from '../hooks/useValidation';
import { toast } from './Toast';
import '../styles/components.css';

const AddressForm = ({ address = null, onSubmit, onCancel, isLoading = false }) => {
    const [formData, setFormData] = useState({
        address_details: '',
        city: '',
        state: '',
        pin_code: ''
    });

    const validationRules = {
        address_details: { required: true, minLength: 1, maxLength: 200 },
        city: { required: true, minLength: 1, maxLength: 50 },
        state: { required: true, minLength: 1, maxLength: 50 },
        pin_code: { required: true, minLength: 1, maxLength: 20 }
    };

    const { errors, validate, validateField, clearError } = useValidation(validationRules);

    useEffect(() => {
        if (address) {
            setFormData({
                address_details: address.address_details || '',
                city: address.city || '',
                state: address.state || '',
                pin_code: address.pin_code || ''
            });
        }
    }, [address]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        if (errors[name]) {
            clearError(name);
        }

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
            toast.error(error.message || 'Failed to save address');
        }
    };

    const isEditing = Boolean(address?.id);

    return (
        <form onSubmit={handleSubmit} className="address-form">
            <div className="form-group">
                <label htmlFor="address_details" className="form-label">
                    Address Details *
                </label>
                <textarea
                    id="address_details"
                    name="address_details"
                    value={formData.address_details}
                    onChange={handleInputChange}
                    className={`form-textarea ${errors.address_details ? 'error' : ''}`}
                    disabled={isLoading}
                    placeholder="Enter street address, apartment, suite, etc."
                    rows="3"
                />
                {errors.address_details && (
                    <span className="error-message">{errors.address_details}</span>
                )}
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label htmlFor="city" className="form-label">
                        City *
                    </label>
                    <input
                        type="text"
                        id="city"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className={`form-input ${errors.city ? 'error' : ''}`}
                        disabled={isLoading}
                        placeholder="Enter city"
                    />
                    {errors.city && (
                        <span className="error-message">{errors.city}</span>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="state" className="form-label">
                        State *
                    </label>
                    <input
                        type="text"
                        id="state"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        className={`form-input ${errors.state ? 'error' : ''}`}
                        disabled={isLoading}
                        placeholder="Enter state"
                    />
                    {errors.state && (
                        <span className="error-message">{errors.state}</span>
                    )}
                </div>

                <div className="form-group">
                    <label htmlFor="pin_code" className="form-label">
                        PIN Code *
                    </label>
                    <input
                        type="text"
                        id="pin_code"
                        name="pin_code"
                        value={formData.pin_code}
                        onChange={handleInputChange}
                        className={`form-input ${errors.pin_code ? 'error' : ''}`}
                        disabled={isLoading}
                        placeholder="Enter PIN code"
                    />
                    {errors.pin_code && (
                        <span className="error-message">{errors.pin_code}</span>
                    )}
                </div>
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
                    {isLoading ? 'Saving...' : isEditing ? 'Update Address' : 'Add Address'}
                </button>
            </div>
        </form>
    );
};
export default AddressForm;