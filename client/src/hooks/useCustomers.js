// useCustomers.js
import { useState, useCallback, useReducer } from 'react';
import ApiService from '../services/ApiService';

const initialState = {
    customers: [],
    pagination: null,
    cities: [],
    isLoading: false,
    error: null
};

const customerReducer = (state, action) => {
    switch (action.type) {
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };
        case 'SET_ERROR':
            return { ...state, error: action.payload, isLoading: false };
        case 'SET_CUSTOMERS':
            return {
                ...state,
                customers: action.payload.data || [],
                pagination: action.payload.pagination,
                isLoading: false,
                error: null
            };
        case 'SET_CITIES':
            return { ...state, cities: action.payload };
        case 'RESET':
            return initialState;
        default:
            return state;
    }
};

export const useCustomers = () => {
    const [state, dispatch] = useReducer(customerReducer, initialState);

    const fetchCustomers = useCallback(async (params = {}) => {
        dispatch({ type: 'SET_LOADING', payload: true });
        try {
            const response = await ApiService.getCustomers(params);
            dispatch({ type: 'SET_CUSTOMERS', payload: response });

            // Extract unique cities for filtering
            const allCities = response.data?.reduce((cities, customer) => {
                if (customer.cities) {
                    const customerCities = customer.cities.split(',').filter(Boolean);
                    return [...new Set([...cities, ...customerCities])];
                }
                return cities;
            }, []) || [];

            dispatch({ type: 'SET_CITIES', payload: allCities.sort() });
        } catch (error) {
            dispatch({ type: 'SET_ERROR', payload: error.message });
        }
    }, []);

    const getCustomer = useCallback(async (id) => {
        try {
            const response = await ApiService.getCustomer(id);
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.error || 'Failed to fetch customer');
        }
    }, []);

    const createCustomer = useCallback(async (customerData) => {
        try {
            const response = await ApiService.createCustomer(customerData);
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.error || 'Failed to create customer');
        }
    }, []);

    const updateCustomer = useCallback(async (id, customerData) => {
        try {
            const response = await ApiService.updateCustomer(id, customerData);
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.error || 'Failed to update customer');
        }
    }, []);

    const deleteCustomer = useCallback(async (id) => {
        try {
            await ApiService.deleteCustomer(id);
        } catch (error) {
            throw new Error(error.response?.data?.error || 'Failed to delete customer');
        }
    }, []);

    return {
        ...state,
        fetchCustomers,
        getCustomer,
        createCustomer,
        updateCustomer,
        deleteCustomer
    };
};

