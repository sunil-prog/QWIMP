// SearchBar.js
import React, { useState, useEffect } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import '../styles/components.css';

const SearchBar = ({ onSearch, onCityFilter, cities = [], placeholder = "Search customers..." }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCity, setSelectedCity] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    useEffect(() => {
        onSearch(debouncedSearchTerm);
    }, [debouncedSearchTerm, onSearch]);

    const handleCityChange = (e) => {
        const city = e.target.value;
        setSelectedCity(city);
        onCityFilter(city);
    };

    const clearSearch = () => {
        setSearchTerm('');
        setSelectedCity('');
        onSearch('');
        onCityFilter('');
    };

    return (
        <div className="search-bar">
            <div className="search-input-group">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={placeholder}
                    className="search-input"
                />
                {searchTerm && (
                    <button onClick={clearSearch} className="clear-search-btn">
                        ×
                    </button>
                )}
            </div>
            <select
                value={selectedCity}
                onChange={handleCityChange}
                className="city-filter"
            >
                <option value="">All Cities</option>
                {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                ))}
            </select>
            {(searchTerm || selectedCity) && (
                <button onClick={clearSearch} className="btn btn-outline">
                    Clear Filters
                </button>
            )}
        </div>
    );
};
export default SearchBar;