// CustomerFormPage.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCustomers } from '../hooks/useCustomers';
import CustomerForm from '../components/CustomerForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from '../components/Toast';
import '../styles/pages.css';

const CustomerFormPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [customer, setCustomer] = useState(null);
    const [isLoadingCustomer, setIsLoadingCustomer] = useState(!!id);
    const [isSaving, setIsSaving] = useState(false);

    const { getCustomer, createCustomer, updateCustomer } = useCustomers();
    const isEditing = Boolean(id);

    useEffect(() => {
        if (isEditing) {
            const loadCustomer = async () => {
                try {
                    const customerData = await getCustomer(id);
                    setCustomer(customerData);
                } catch (error) {
                    toast.error('Failed to load customer details');
                    navigate('/customers');
                } finally {
                    setIsLoadingCustomer(false);
                }
            };

            loadCustomer();
        }
    }, [id, isEditing, getCustomer, navigate]);

    const handleSubmit = async (formData) => {
        setIsSaving(true);
        try {
            if (isEditing) {
                await updateCustomer(id, formData);
                toast.success('Customer updated successfully');
                navigate(`/customers/${id}`);
            } else {
                const newCustomer = await createCustomer(formData);
                toast.success('Customer created successfully');
                navigate(`/customers/${newCustomer.id}`);
            }
        } catch (error) {
            const errorMessage = error.response?.data?.error || error.message || 'Failed to save customer';
            toast.error(errorMessage);
            throw error;
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        if (isEditing) {
            navigate(`/customers/${id}`);
        } else {
            navigate('/customers');
        }
    };

    if (isLoadingCustomer) {
        return <LoadingSpinner text="Loading customer details..." />;
    }

    return (
        <div className="customer-form-page">
            <div className="breadcrumb">
                <Link to="/customers">Customers</Link>
                {isEditing && (
                    <>
                        <span className="breadcrumb-separator">/</span>
                        <Link to={`/customers/${id}`}>
                            {customer ? `${customer.first_name} ${customer.last_name}` : 'Customer'}
                        </Link>
                    </>
                )}
                <span className="breadcrumb-separator">/</span>
                <span>{isEditing ? 'Edit' : 'Add Customer'}</span>
            </div>

            <div className="page-header">
                <h1>{isEditing ? 'Edit Customer' : 'Add New Customer'}</h1>
                <p>
                    {isEditing
                        ? 'Update customer information below.'
                        : 'Enter customer details to add them to your database.'
                    }
                </p>
            </div>

            <div className="page-content">
                <div className="form-container">
                    <CustomerForm
                        customer={customer}
                        onSubmit={handleSubmit}
                        onCancel={handleCancel}
                        isLoading={isSaving}
                    />
                </div>
            </div>
        </div>
    );
};

export default CustomerFormPage;