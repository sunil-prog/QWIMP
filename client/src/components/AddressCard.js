// AddressCard.js
import React from 'react';
import '../styles/components.css';

const AddressCard = ({ address, onEdit, onDelete, isDeleting }) => {
    const { id, address_details, city, state, pin_code } = address;

    const handleDeleteClick = () => {
        if (window.confirm('Are you sure you want to delete this address?')) {
            onDelete(id);
        }
    };

    return (
        <div className="address-card">
            <div className="address-header">
                <h4>Address</h4>
                <div className="address-actions">
                    <button
                        onClick={() => onEdit(address)}
                        className="btn btn-sm btn-outline"
                    >
                        Edit
                    </button>
                    <button
                        onClick={handleDeleteClick}
                        className="btn btn-sm btn-danger"
                        disabled={isDeleting}
                    >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                    </button>
                </div>
            </div>
            <div className="address-body">
                <p className="address-details">{address_details}</p>
                <p className="address-location">
                    {city}, {state} {pin_code}
                </p>
            </div>
        </div>
    );
};
export default AddressCard;