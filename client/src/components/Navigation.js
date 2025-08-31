import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/components.css';

const Navigation = () => {
    const location = useLocation();

    const isActive = (path) => {
        return location.pathname === path;
    };

    return (
        <nav className="navigation">
            <div className="nav-container">
                <div className="nav-brand">
                    <Link to="/" className="brand-link">
                        <h2>Customer Management</h2>
                    </Link>
                </div>
                <div className="nav-links">
                    <Link
                        to="/customers"
                        className={`nav-link ${isActive('/customers') ? 'active' : ''}`}
                    >
                        Customers
                    </Link>
                    <Link
                        to="/customers/new"
                        className={`nav-link btn-primary ${isActive('/customers/new') ? 'active' : ''}`}
                    >
                        Add Customer
                    </Link>
                </div>
            </div>
        </nav>
    );
};

export default Navigation;