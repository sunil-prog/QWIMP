// NotFoundPage.js
import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/pages.css';

const NotFoundPage = () => {
    return (
        <div className="not-found-page">
            <div className="not-found-content">
                <div className="not-found-icon">
                    <span>404</span>
                </div>
                <h1>Page Not Found</h1>
                <p>The page you're looking for doesn't exist or has been moved.</p>
                <div className="not-found-actions">
                    <Link to="/customers" className="btn btn-primary">
                        Go to Customers
                    </Link>
                    <button
                        onClick={() => window.history.back()}
                        className="btn btn-outline"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NotFoundPage;