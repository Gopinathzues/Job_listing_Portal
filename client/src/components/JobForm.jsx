import React, { useState, useEffect } from 'react';

// Accept the new prop: defaultValues (which will be the job object when editing)
const JobForm = ({ onSubmit, defaultValues }) => {
    // Determine the initial state based on defaultValues.
   // Inside JobForm.jsx
const [formData, setFormData] = useState({
    position: defaultValues?.position || "", // Ensure it's "" not undefined
    company: defaultValues?.company || "",
    jobType: defaultValues?.jobType || "Full-Time"
});
    // --- EFFECT TO INITIALIZE/RESET FORM ---
    useEffect(() => {
        if (defaultValues) {
            // Load existing data for editing
            setFormData({
                position: defaultValues.position,
                company: defaultValues.company,
                jobType: defaultValues.jobType,
                status: defaultValues.status,
            });
        } else {
            // Reset to empty/default values for creation
            setFormData({
                position: '',
                company: '',
                jobType: 'Full-time',
                status: 'pending',
            });
        }
    }, [defaultValues]); // Crucial dependency array: run whenever the defaultValues prop changes
    // ---------------------------------------


    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("JobForm submitting:", formData);
        // The onSubmit prop will be either handleCreateJob or handleUpdateJob (set in Dashboard.jsx)
        onSubmit(formData); 
    };

    const handleClear = () => {
        // Reset the state back to the defaults (or editing job's data)
        setFormData(defaultValues ? {
            position: defaultValues.position,
            company: defaultValues.company,
            jobType: defaultValues.jobType,
            status: defaultValues.status,
        } : {
            position: '',
            company: '',
            jobType: 'Full-time',
            status: 'pending',
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Position Field */}
            <div>
                <label className="block text-sm font-medium text-gray-700">Position</label>
                <input
                    type="text"
                    name="position"
                    value={formData.position}
                    onChange={handleChange}
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
                />
            </div>

            {/* Company Field */}
            <div>
                <label className="block text-sm font-medium text-gray-700">Company</label>
                <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border"
                />
            </div>

            {/* Job Type Field */}
            <div>
                <label className="block text-sm font-medium text-gray-700">Job Type</label>
                <select
                    name="jobType"
                    value={formData.jobType}
                    onChange={handleChange}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border bg-white"
                >
                    <option value="full-time">Full-Time</option>
                    <option value="part-time">Part-Time</option>
                    <option value="internship">Internship</option>
                </select>
            </div>

            {/* Status Field (Only shown when editing) */}
            {defaultValues && ( // Only show status field if we are editing
                <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm p-2 border bg-white"
                    >
                        <option value="pending">Pending</option>
                        <option value="interview">Interview</option>
                        <option value="declined">Declined</option>
                    </select>
                </div>
            )}


            {/* Action Buttons */}
            <div className="flex justify-between space-x-3 pt-2">
                <button
                    type="button"
                    onClick={handleClear}
                    className="flex-1 px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition duration-150"
                >
                    {defaultValues ? "Reset" : "Clear"}
                </button>
                <button
                    type="submit"
                    className={`flex-1 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white shadow-sm ${
                        defaultValues ? "bg-green-600 hover:bg-green-700" : "bg-blue-600 hover:bg-blue-700"
                    } transition duration-150`}
                >
                    {defaultValues ? "Save Changes" : "Submit Job"}
                </button>
            </div>
        </form>
    );
};

export default JobForm;