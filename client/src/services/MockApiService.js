// mockData.js - For development/testing when backend is not available
export const mockCustomers = [
    {
        id: 1,
        first_name: "John",
        last_name: "Doe",
        phone_number: "+1-555-0123",
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-15T10:30:00Z"
    },
    {
        id: 2,
        first_name: "Jane",
        last_name: "Smith",
        phone_number: "+1-555-0124",
        created_at: "2024-01-16T14:20:00Z",
        updated_at: "2024-01-16T14:20:00Z"
    },
    {
        id: 3,
        first_name: "Robert",
        last_name: "Johnson",
        phone_number: "+1-555-0125",
        created_at: "2024-01-17T09:15:00Z",
        updated_at: "2024-01-17T09:15:00Z"
    },
    {
        id: 4,
        first_name: "Emily",
        last_name: "Davis",
        phone_number: "+1-555-0126",
        created_at: "2024-01-18T16:45:00Z",
        updated_at: "2024-01-18T16:45:00Z"
    },
    {
        id: 5,
        first_name: "Michael",
        last_name: "Wilson",
        phone_number: "+1-555-0127",
        created_at: "2024-01-19T11:30:00Z",
        updated_at: "2024-01-19T11:30:00Z"
    }
];

export const mockAddresses = [
    {
        id: 1,
        customer_id: 1,
        address_details: "123 Main Street, Apt 4B",
        city: "New York",
        state: "NY",
        pin_code: "10001",
        created_at: "2024-01-15T10:30:00Z",
        updated_at: "2024-01-15T10:30:00Z"
    },
    {
        id: 2,
        customer_id: 1,
        address_details: "456 Business Ave, Suite 200",
        city: "New York",
        state: "NY",
        pin_code: "10002",
        created_at: "2024-01-15T10:35:00Z",
        updated_at: "2024-01-15T10:35:00Z"
    },
    {
        id: 3,
        customer_id: 2,
        address_details: "789 Oak Street",
        city: "Los Angeles",
        state: "CA",
        pin_code: "90210",
        created_at: "2024-01-16T14:25:00Z",
        updated_at: "2024-01-16T14:25:00Z"
    },
    {
        id: 4,
        customer_id: 3,
        address_details: "321 Pine Road",
        city: "Chicago",
        state: "IL",
        pin_code: "60601",
        created_at: "2024-01-17T09:20:00Z",
        updated_at: "2024-01-17T09:20:00Z"
    },
    {
        id: 5,
        customer_id: 4,
        address_details: "654 Elm Drive",
        city: "Houston",
        state: "TX",
        pin_code: "77001",
        created_at: "2024-01-18T16:50:00Z",
        updated_at: "2024-01-18T16:50:00Z"
    }
];

// Mock API Service for development
class MockApiService {
    static delay(ms = 800) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    static async getCustomers({ search = '', city = '', page = 1, limit = 10 } = {}) {
        await this.delay();

        let filtered = [...mockCustomers];

        if (search) {
            const searchLower = search.toLowerCase();
            filtered = filtered.filter(customer =>
                customer.first_name.toLowerCase().includes(searchLower) ||
                customer.last_name.toLowerCase().includes(searchLower) ||
                customer.phone_number.includes(search)
            );
        }

        if (city) {
            const customerAddresses = mockAddresses.filter(addr => addr.city === city);
            const customerIds = customerAddresses.map(addr => addr.customer_id);
            filtered = filtered.filter(customer => customerIds.includes(customer.id));
        }

        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedData = filtered.slice(startIndex, endIndex);

        return {
            data: paginatedData,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: filtered.length,
                pages: Math.ceil(filtered.length / limit)
            }
        };
    }

    static async getCustomer(id) {
        await this.delay();
        const customer = mockCustomers.find(c => c.id === parseInt(id));
        if (!customer) {
            throw new Error('Customer not found');
        }
        return { data: customer };
    }

    static async createCustomer(customerData) {
        await this.delay();
        const newCustomer = {
            id: Math.max(...mockCustomers.map(c => c.id)) + 1,
            ...customerData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
        mockCustomers.push(newCustomer);
        return { data: newCustomer };
    }

    static async getCustomerAddresses(customerId) {
        await this.delay();
        const addresses = mockAddresses.filter(addr => addr.customer_id === parseInt(customerId));
        return { data: addresses };
    }

    static async addCustomerAddress(customerId, addressData) {
        await this.delay();
        const newAddress = {
            id: Math.max(...mockAddresses.map(a => a.id)) + 1,
            customer_id: parseInt(customerId),
            ...addressData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
        mockAddresses.push(newAddress);
        return { data: newAddress };
    }
}

// Export mock service for development
export default MockApiService;