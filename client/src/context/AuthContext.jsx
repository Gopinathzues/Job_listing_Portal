import React, { createContext, useContext, useState, useEffect } from 'react';

// Create the Context object
const AuthContext = createContext();

// Custom hook to use the context (cleaner syntax)
export const useAuth = () => useContext(AuthContext);

// Provider component that wraps your app and provides context values
export const AuthProvider = ({ children }) => {
    // 1. State to hold the user object and token
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // 2. Load user data from localStorage on initial load
    useEffect(() => {
        const storedToken = localStorage.getItem('authToken');
        const storedUser = localStorage.getItem('user');
        
        if (storedToken && storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    // 3. Login function
    const login = (userData, token) => {
        localStorage.setItem('authToken', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
    };

    // 4. Logout function
    const logout = () => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        setUser(null);
        // Add navigation redirect here later if needed
    };

    // 5. Context Value to be provided
    const value = {
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!user, // boolean flag: true if user is logged in
        userRole: user ? user.role : null, // expose the user's role
    };

    // Wait until loading is complete before rendering children
    if (loading) return <div>Loading authentication state...</div>;

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};