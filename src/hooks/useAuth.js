// src/hooks/useAuth.js
import { useState, useEffect } from 'react';
import { autoLogin, logout} from '../utils/auth';

const useAuth = () => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const initAuth = async () => {
            try {
                const userData = await autoLogin();
                setUser(userData);
                setIsAuthenticated(true);
            } catch (error) {
                setIsAuthenticated(false);
            }
        };
        initAuth();
    }, []);

    const handleLogout = () => {
        logout();
        setUser(null);
        setIsAuthenticated(false);
    };

    return {
        user,
        isAuthenticated,
        logout: handleLogout
    };
};

export default useAuth;