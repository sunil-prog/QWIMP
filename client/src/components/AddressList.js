// AddressList.js
import React, { useState } from 'react';
import AddressCard from './AddressCard';
import Modal from './Modal';
import AddressForm from './AddressForm';
import LoadingSpinner from './LoadingSpinner';
import '../styles/components.css';

const AddressList = ({ addresses = [], onAddAddress, onEditAddress, onDeleteAddress, isLoading }) => {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [deletingAddressId, setDeletingAddressId] = useState(null);

    const handleAddAddress = async (addressData) => {
        try {
            await onAddAddress(addressData);
            setIsAddModalOpen(false);
        } catch (error) {
            // Error handling is done in the form component
            throw error;
        }
    };

    const handleEditAddress = async (addressData) => {
        try {
            await onEditAddress(editingAddress.id, addressData);
            setEditingAddress(null);
        } catch (error) {
            throw error;
        }
    };

    const handleDeleteAddress = async (addressId) => {
        setDeletingAddressId(addressId);
        try {
            await onDeleteAddress(addressId);
        } catch (error) {
            // Error is handled by parent component
        } finally {
            setDeletingAddressId(null);
        }
    };

    const openEditModal = (address) => {
        setEditingAddress(address);
    };

    const closeEditModal = () => {
        setEditingAddress(null);
    };

    if (isLoading) {
        return <LoadingSpinner text="Loading addresses..." />;
    }

    return (
        <div className="address-list">
            <div className="address-list-header">
                <h3>Addresses ({addresses.length})</h3>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="btn btn-primary"
                >
                    Add Address
                </button>
            </div>

            {addresses.length === 0 ? (
                <div className="empty-state">
                    <p>No addresses found. Add one to get started.</p>
                </div>
            ) : (
                <div className="address-grid">
                    {addresses.map(address => (
                        <AddressCard
                            key={address.id}
                            address={address}
                            onEdit={openEditModal}
                            onDelete={handleDeleteAddress}
                            isDeleting={deletingAddressId === address.id}
                        />
                    ))}
                </div>
            )}

            {/* Add Address Modal */}
            <Modal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                title="Add New Address"
                size="large"
            >
                <AddressForm
                    onSubmit={handleAddAddress}
                    onCancel={() => setIsAddModalOpen(false)}
                />
            </Modal>

            {/* Edit Address Modal */}
            <Modal
                isOpen={Boolean(editingAddress)}
                onClose={closeEditModal}
                title="Edit Address"
                size="large"
            >
                <AddressForm
                    address={editingAddress}
                    onSubmit={handleEditAddress}
                    onCancel={closeEditModal}
                />
            </Modal>
        </div>
    );
};



export default AddressList;