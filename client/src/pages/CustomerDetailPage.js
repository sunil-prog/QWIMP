// CustomerDetailPage.js
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCustomers } from '../hooks/useCustomers';
import { useAddresses } from '../hooks/useAddresses';
import AddressList from '../components/AddressList';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from '../components/Toast';
import '../styles/pages.css';

const CustomerDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [customer, setCustomer] = useState(null);
    const [isLoadingCustomer, setIsLoadingCustomer] = useState(true);

    const { getCustomer, deleteCustomer } = useCustomers();
    const {
        addresses,
        isLoading: isLoadingAddresses,
        fetchAddresses,
        addAddress,
        updateAddress,
        deleteAddress
    } = useAddresses();

    useEffect(() => {
        const loadCustomerData = async () => {
            try {
                const customerData = await getCustomer(id);
                setCustomer(customerData);
                await fetchAddresses(id);
            } catch (error) {
                toast.error('Failed to load customer details');
                navigate('/customers');
            } finally {
                setIsLoadingCustomer(false);
            }
        };

        if (id) {
            loadCustomerData();
        }
    }, [id, getCustomer, fetchAddresses, navigate]);

    const handleDeleteCustomer = async () => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${customer.first_name} ${customer.last_name}? This will also delete all their addresses.`
        );

        if (confirmed) {
            try {
                await deleteCustomer(id);
                toast.success('Customer deleted successfully');
                navigate('/customers');
            } catch (error) {
                toast.error('Failed to delete customer');
            }
        }
    };

    const handleAddAddress = async (addressData) => {
        await addAddress(id, addressData);
        toast.success('Address added successfully');
    };

    const handleEditAddress = async (addressId, addressData) => {
        await updateAddress(addressId, addressData);
        toast.success('Address updated successfully');
    };

    const handleDeleteAddress = async (addressId) => {
        try {
            await deleteAddress(addressId);
            toast.success('Address deleted successfully');
        } catch (error) {
            toast.error('Failed to delete address');
            throw error;
        }
    };

    if (isLoadingCustomer) {
        return <LoadingSpinner text="Loading customer details..." />;
    }

    if (!customer) {
        return (
            <div className="error-page">
                <h2>Customer Not Found</h2>
                <p>The customer you're looking for doesn't exist.</p>
                <Link to="/customers" className="btn btn-primary">
                    Back to Customers
                </Link>
            </div>
        );
    }

    return (
        <div className="customer-detail-page">
            <div className="breadcrumb">
                <Link to="/customers">Customers</Link>
                <span className="breadcrumb-separator">/</span>
                <span>{customer.first_name} {customer.last_name}</span>
            </div>

            <div className="customer-detail-header">
                <div className="customer-info">
                    <h1>{customer.first_name} {customer.last_name}</h1>
                    <div className="customer-meta">
                        <p><strong>Phone:</strong> {customer.phone_number}</p>
                        <p><strong>Customer ID:</strong> {customer.id}</p>
                    </div>
                </div>
                <div className="customer-actions">
                    <Link
                        to={`/customers/${customer.id}/edit`}
                        className="btn btn-outline"
                    >
                        Edit Customer
                    </Link>
                    <button
                        onClick={handleDeleteCustomer}
                        className="btn btn-danger"
                    >
                        Delete Customer
                    </button>
                </div>
            </div>

            <div className="customer-detail-content">
                <AddressList
                    addresses={addresses}
                    onAddAddress={handleAddAddress}
                    onEditAddress={handleEditAddress}
                    onDeleteAddress={handleDeleteAddress}
                    isLoading={isLoadingAddresses}
                />
            </div>
        </div>
    );
};

export default CustomerDetailPage;