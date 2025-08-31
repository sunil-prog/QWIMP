// Services Directory - client/src/services/

// ApiService.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with default configuration
const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor for logging and auth
api.interceptors.request.use(
    (config) => {
        // Add auth token if available
        const token = localStorage.getItem('authToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`, config.params);
        return config;
    },
    (error) => {
        console.error('Request interceptor error:', error);
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => {
        console.log(`Response from ${response.config.url}:`, response.data);
        return response;
    },
    (error) => {
        console.error('API Error:', {
            url: error.config?.url,
            method: error.config?.method,
            status: error.response?.status,
            data: error.response?.data
        });

        // Handle specific error cases
        if (error.response?.status === 401) {
            // Handle unauthorized access
            localStorage.removeItem('authToken');
            // Redirect to login if needed
        }

        if (error.response?.status === 404) {
            // Handle not found errors
            console.warn('Resource not found');
        }

        if (error.response?.status >= 500) {
            // Handle server errors
            console.error('Server error occurred');
        }

        return Promise.reject(error);
    }
);

class ApiService {
    // Customer endpoints
    static async getCustomers(params = {}) {
        try {
            const response = await api.get('/customers', { params });
            return response.data;
        } catch (error) {
            throw this.handleApiError(error, 'Failed to fetch customers');
        }
    }

    static async getCustomer(id) {
        try {
            const response = await api.get(`/customers/${id}`);
            return response.data;
        } catch (error) {
            throw this.handleApiError(error, 'Failed to fetch customer');
        }
    }

    static async createCustomer(customerData) {
        try {
            const response = await api.post('/customers', customerData);
            return response.data;
        } catch (error) {
            throw this.handleApiError(error, 'Failed to create customer');
        }
    }

    static async updateCustomer(id, customerData) {
        try {
            const response = await api.put(`/customers/${id}`, customerData);
            return response.data;
        } catch (error) {
            throw this.handleApiError(error, 'Failed to update customer');
        }
    }

    static async deleteCustomer(id) {
        try {
            const response = await api.delete(`/customers/${id}`);
            return response.data;
        } catch (error) {
            throw this.handleApiError(error, 'Failed to delete customer');
        }
    }

    // Address endpoints
    static async getCustomerAddresses(customerId) {
        try {
            const response = await api.get(`/customers/${customerId}/addresses`);
            return response.data;
        } catch (error) {
            throw this.handleApiError(error, 'Failed to fetch addresses');
        }
    }

    static async addCustomerAddress(customerId, addressData) {
        try {
            const response = await api.post(`/customers/${customerId}/addresses`, addressData);
            return response.data;
        } catch (error) {
            throw this.handleApiError(error, 'Failed to add address');
        }
    }

    static async updateAddress(addressId, addressData) {
        try {
            const response = await api.put(`/addresses/${addressId}`, addressData);
            return response.data;
        } catch (error) {
            throw this.handleApiError(error, 'Failed to update address');
        }
    }

    static async deleteAddress(addressId) {
        try {
            const response = await api.delete(`/addresses/${addressId}`);
            return response.data;
        } catch (error) {
            throw this.handleApiError(error, 'Failed to delete address');
        }
    }

    // Utility methods
    static handleApiError(error, defaultMessage) {
        const message = error.response?.data?.error ||
            error.response?.data?.message ||
            error.message ||
            defaultMessage;

        const apiError = new Error(message);
        apiError.status = error.response?.status;
        apiError.response = error.response;

        return apiError;
    }

    // Health check
    static async checkHealth() {
        try {
            const response = await api.get('/health');
            return response.data;
        } catch (error) {
            throw this.handleApiError(error, 'Health check failed');
        }
    }

    // Generic request method for custom endpoints
    static async request(method, url, data = null, config = {}) {
        try {
            const response = await api.request({
                method,
                url,
                data,
                ...config
            });
            return response.data;
        } catch (error) {
            throw this.handleApiError(error, `Failed to ${method} ${url}`);
        }
    }
}

export default ApiService;

