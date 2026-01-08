import React, { useState, useEffect } from 'react';

// Define fixed options for job type and salary ranges for the dropdowns
const JOB_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Internship'];
// Salary tiers can be adjusted based on your common job data
const SALARY_RANGES = [
    { label: 'Any Salary', value: '' },
    { label: '$40k+', value: 40000 },
    { label: '$60k+', value: 60000 },
    { label: '$80k+', value: 80000 },
    { label: '$100k+', value: 100000 },
];

/**
 * JobFilter component manages and outputs filter criteria for job listings.
 * @param {function} onFilterChange - Callback function to update filters in the parent component.
 */
const JobFilter = ({ onFilterChange }) => {
    const [filters, setFilters] = useState({
        location: '',
        jobType: '',
        minSalary: '',
    });

    // Update parent component whenever local filters change
    useEffect(() => {
        onFilterChange(filters);
    }, [filters, onFilterChange]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFilters((prevFilters) => ({
            ...prevFilters,
            [name]: value,
        }));
    };

    const handleClear = () => {
        setFilters({
            location: '',
            jobType: '',
            minSalary: '',
        });
    };

    return (
        <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
            <h4 className="text-lg font-semibold mb-3 text-gray-800">Filter Jobs</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Location Filter (Text Input for partial search) */}
                <div>
                    <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <input
                        type="text"
                        name="location"
                        id="location"
                        value={filters.location}
                        onChange={handleChange}
                        placeholder="e.g., New York"
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                {/* Job Type Filter (Dropdown) */}
                <div>
                    <label htmlFor="jobType" className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
                    <select
                        name="jobType"
                        id="jobType"
                        value={filters.jobType}
                        onChange={handleChange}
                        className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="">All Types</option>
                        {JOB_TYPES.map((type) => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>

                {/* Salary Filter (Dropdown for Min Salary) */}
                <div>
                    <label htmlFor="minSalary" className="block text-sm font-medium text-gray-700 mb-1">Min Salary</label>
                    <select
                        name="minSalary"
                        id="minSalary"
                        value={filters.minSalary}
                        onChange={handleChange}
                        className="w-full p-2 border border-gray-300 rounded-md bg-white focus:ring-blue-500 focus:border-blue-500"
                    >
                        {SALARY_RANGES.map((range) => (
                            <option key={range.value} value={range.value}>
                                {range.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Clear Filters Button */}
                <div className="flex items-end">
                    <button
                        onClick={handleClear}
                        className="w-full p-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition duration-150"
                    >
                        Clear Filters
                    </button>
                </div>
            </div>
        </div>
    );
};

export default JobFilter;