// CustomerList.js
import React from 'react';
import CustomerCard from './CustomerCard';
import LoadingSpinner from './LoadingSpinner';
import '../styles/components.css';

const CustomerList = ({ customers = [], onDeleteCustomer, isLoading, deletingCustomerId }) => {
    const handleDelete = async (customerId) => {
        try {
            await onDeleteCustomer(customerId);
        } catch (error) {
            // Error handling is done in parent component
        }
    };

    if (isLoading) {
        return (
            <div className="customer-list-loading">
                <LoadingSpinner text="Loading customers..." />
            </div>
        );
    }

    if (customers.length === 0) {
        return (
            <div className="empty-state">
                <div className="empty-state-content">
                    <h3>No customers found</h3>
                    <p>No customers match your search criteria. Try adjusting your filters or add a new customer.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="customer-list">
            <div className="customer-grid">
                {customers.map(customer => (
                    <CustomerCard
                        key={customer.id}
                        customer={customer}
                        onDelete={handleDelete}
                        isDeleting={deletingCustomerId === customer.id}
                    />
                ))}
            </div>
        </div>
    );
};
export default CustomerList;