// Pages Directory - client/src/pages/

// CustomerListPage.js
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useCustomers } from '../hooks/useCustomers';
import SearchBar from '../components/SearchBar';
import CustomerList from '../components/CustomerList';
import Pagination from '../components/Pagination';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from '../components/Toast';
import '../styles/pages.css';

const CustomerListPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCity, setSelectedCity] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [deletingCustomerId, setDeletingCustomerId] = useState(null);

    const {
        customers,
        pagination,
        isLoading,
        error,
        cities,
        fetchCustomers,
        deleteCustomer
    } = useCustomers();

    // Fetch customers when filters or page changes
    useEffect(() => {
        fetchCustomers({
            search: searchTerm,
            city: selectedCity,
            page: currentPage
        });
    }, [searchTerm, selectedCity, currentPage, fetchCustomers]);

    const handleSearch = useCallback((term) => {
        setSearchTerm(term);
        setCurrentPage(1); // Reset to first page when searching
    }, []);

    const handleCityFilter = useCallback((city) => {
        setSelectedCity(city);
        setCurrentPage(1); // Reset to first page when filtering
    }, []);

    const handlePageChange = useCallback((page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const handleDeleteCustomer = async (customerId) => {
        setDeletingCustomerId(customerId);
        try {
            await deleteCustomer(customerId);
            toast.success('Customer deleted successfully');

            // Refresh the current page or go to previous page if current page is now empty
            const newTotalPages = Math.ceil((pagination.total - 1) / pagination.limit);
            if (currentPage > newTotalPages && newTotalPages > 0) {
                setCurrentPage(newTotalPages);
            } else {
                fetchCustomers({
                    search: searchTerm,
                    city: selectedCity,
                    page: currentPage
                });
            }
        } catch (error) {
            toast.error(error.message || 'Failed to delete customer');
        } finally {
            setDeletingCustomerId(null);
        }
    };

    if (error) {
        return (
            <div className="error-page">
                <h2>Error Loading Customers</h2>
                <p>{error}</p>
                <button onClick={() => window.location.reload()} className="btn btn-primary">
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="customer-list-page">
            <div className="page-header">
                <div className="page-title">
                    <h1>Customer Management</h1>
                    <p>Manage your customer database</p>
                </div>
                <Link to="/customers/new" className="btn btn-primary">
                    Add Customer
                </Link>
            </div>

            <div className="page-content">
                <div className="filters-section">
                    <SearchBar
                        onSearch={handleSearch}
                        onCityFilter={handleCityFilter}
                        cities={cities}
                        placeholder="Search by name or phone..."
                    />
                </div>

                {isLoading && currentPage === 1 ? (
                    <LoadingSpinner text="Loading customers..." />
                ) : (
                    <>
                        <CustomerList
                            customers={customers}
                            onDeleteCustomer={handleDeleteCustomer}
                            isLoading={isLoading && currentPage !== 1}
                            deletingCustomerId={deletingCustomerId}
                        />

                        {pagination && (
                            <Pagination
                                currentPage={pagination.page}
                                totalPages={pagination.pages}
                                totalItems={pagination.total}
                                itemsPerPage={pagination.limit}
                                onPageChange={handlePageChange}
                            />
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default CustomerListPage;