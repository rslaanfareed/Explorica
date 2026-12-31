
import {
    createContext,
    useContext,
    useState,
    useEffect
} from 'react';

import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore authentication after page refresh
    useEffect(() => {
        const token = localStorage.getItem('token');

        if (!token) {
            setLoading(false);
            return;
        }

        api.defaults.headers.common.Authorization = `Bearer ${token}`;

        api.get('/auth/me')
            .then(response => {
                setUser(response.data.user);
            })
            .catch(() => {
                localStorage.removeItem('token');
                delete api.defaults.headers.common.Authorization;
                setUser(null);
            })
            .finally(() => {
                setLoading(false);
            });

    }, []);

    // Save authentication information
    const saveAuth = (data) => {
        localStorage.setItem('token', data.token);

        api.defaults.headers.common.Authorization =
            `Bearer ${data.token}`;

        setUser(data.user);
    };

    // Register new user
    const register = async (userData) => {
        const response = await api.post('/auth/register', userData);

        saveAuth(response.data);

        return response.data;
    };

    // Login existing user
    const login = async (credentials) => {
        const response = await api.post('/auth/login', credentials);

        saveAuth(response.data);

        return response.data;
    };

    // Logout user
    const logout = () => {
        localStorage.removeItem('token');

        delete api.defaults.headers.common.Authorization;

        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                register,
                login,
                logout,
                isAuthenticated: !!user
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Custom authentication hook
export const useAuth = () => useContext(AuthContext);
