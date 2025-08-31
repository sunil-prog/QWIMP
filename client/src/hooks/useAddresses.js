// useAddresses.js
import { useState, useCallback } from 'react';
import ApiService from '../services/ApiService';

export const useAddresses = () => {
    const [addresses, setAddresses] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchAddresses = useCallback(async (customerId) => {
        setIsLoading(true);
        try {
            const response = await ApiService.getCustomerAddresses(customerId);
            setAddresses(response.data || []);
            setError(null);
        } catch (error) {
            setError(error.message);
            setAddresses([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const addAddress = useCallback(async (customerId, addressData) => {
        try {
            const response = await ApiService.addCustomerAddress(customerId, addressData);
            setAddresses(prev => [response.data, ...prev]);
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.error || 'Failed to add address');
        }
    }, []);

    const updateAddress = useCallback(async (addressId, addressData) => {
        try {
            await ApiService.updateAddress(addressId, addressData);
            setAddresses(prev =>
                prev.map(addr =>
                    addr.id === addressId
                        ? { ...addr, ...addressData }
                        : addr
                )
            );
        } catch (error) {
            throw new Error(error.response?.data?.error || 'Failed to update address');
        }
    }, []);

    const deleteAddress = useCallback(async (addressId) => {
        try {
            await ApiService.deleteAddress(addressId);
            setAddresses(prev => prev.filter(addr => addr.id !== addressId));
        } catch (error) {
            throw new Error(error.response?.data?.error || 'Failed to delete address');
        }
    }, []);

    return {
        addresses,
        isLoading,
        error,
        fetchAddresses,
        addAddress,
        updateAddress,
        deleteAddress
    };
};

