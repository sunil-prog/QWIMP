// constants.js
export const API_ENDPOINTS = {
    CUSTOMERS: '/customers',
    ADDRESSES: '/addresses',
    HEALTH: '/health'
};

export const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500
};

export const PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100
};

export const FORM_VALIDATION = {
    DEBOUNCE_DELAY: 300,
    MIN_SEARCH_LENGTH: 2
};

export const TOAST_TYPES = {
    SUCCESS: 'success',
    ERROR: 'error',
    INFO: 'info',
    WARNING: 'warning'
};

export const TOAST_DURATION = {
    SHORT: 3000,
    MEDIUM: 5000,
    LONG: 8000
};

export const LOCAL_STORAGE_KEYS = {
    AUTH_TOKEN: 'authToken',
    USER_PREFERENCES: 'userPreferences',
    THEME: 'theme'
};

export const ROUTES = {
    HOME: '/',
    CUSTOMERS: '/customers',
    CUSTOMER_DETAIL: '/customers/:id',
    CUSTOMER_NEW: '/customers/new',
    CUSTOMER_EDIT: '/customers/:id/edit'
};

export const BREAKPOINTS = {
    MOBILE: '768px',
    TABLET: '1024px',
    DESKTOP: '1200px'
};

export const COLORS = {
    PRIMARY: '#007bff',
    SECONDARY: '#6c757d',
    SUCCESS: '#28a745',
    DANGER: '#dc3545',
    WARNING: '#ffc107',
    INFO: '#17a2b8',
    LIGHT: '#f8f9fa',
    DARK: '#343a40'
};

export const REGEX_PATTERNS = {
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PHONE: /^[+]?[0-9\s\-()]+$/,
    NAME: /^[a-zA-Z\s]+$/,
    ZIP_CODE: /^[0-9A-Za-z\s\-]+$/
};

export const ERROR_MESSAGES = {
    NETWORK_ERROR: 'Network error. Please check your connection.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
    NOT_FOUND: 'The requested resource was not found.',
    SERVER_ERROR: 'Internal server error. Please try again later.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    GENERIC_ERROR: 'An unexpected error occurred.'
};

export const SUCCESS_MESSAGES = {
    CUSTOMER_CREATED: 'Customer created successfully',
    CUSTOMER_UPDATED: 'Customer updated successfully',
    CUSTOMER_DELETED: 'Customer deleted successfully',
    ADDRESS_CREATED: 'Address added successfully',
    ADDRESS_UPDATED: 'Address updated successfully',
    ADDRESS_DELETED: 'Address deleted successfully'
};

export const LOADING_MESSAGES = {
    LOADING_CUSTOMERS: 'Loading customers...',
    LOADING_CUSTOMER: 'Loading customer details...',
    LOADING_ADDRESSES: 'Loading addresses...',
    SAVING: 'Saving...',
    DELETING: 'Deleting...'
};

export const EMPTY_STATE_MESSAGES = {
    NO_CUSTOMERS: 'No customers found',
    NO_ADDRESSES: 'No addresses found',
    NO_SEARCH_RESULTS: 'No customers match your search criteria'
};

export default {
    API_ENDPOINTS,
    HTTP_STATUS,
    PAGINATION,
    FORM_VALIDATION,
    TOAST_TYPES,
    TOAST_DURATION,
    LOCAL_STORAGE_KEYS,
    ROUTES,
    BREAKPOINTS,
    COLORS,
    REGEX_PATTERNS,
    ERROR_MESSAGES,
    SUCCESS_MESSAGES,
    LOADING_MESSAGES,
    EMPTY_STATE_MESSAGES
};