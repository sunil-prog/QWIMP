import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/components.css';

const CustomerCard = ({ customer, onDelete, isDeleting }) => {
    const { id, first_name, last_name, phone_number } = customer;

    const handleDeleteClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (window.confirm(`Are you sure you want to delete ${first_name} ${last_name}?`)) {
            onDelete(id);
        }
    };

    return (
        <div className="customer-card">
            <div className="card-header">
                <h3 className="customer-name">
                    {first_name} {last_name}
                </h3>
                <div className="card-actions">
                    <Link
                        to={`/customers/${id}`}
                        className="btn btn-sm btn-secondary"
                    >
                        View
                    </Link>
                    <Link
                        to={`/customers/${id}/edit`}
                        className="btn btn-sm btn-outline"
                    >
                        Edit
                    </Link>
                    <button
                        onClick={handleDeleteClick}
                        className="btn btn-sm btn-danger"
                        disabled={isDeleting}
                    >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                    </button>
                </div>
            </div>
            <div className="card-body">
                <p className="customer-phone">
                    <strong>Phone:</strong> {phone_number}
                </p>
                <p className="customer-id">
                    <strong>ID:</strong> {id}
                </p>
            </div>
        </div>
    );
};

export default CustomerCard;