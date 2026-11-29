import {createContext, useContext, useEffect, useState} from 'react';
import {api} from '../api/client'

const AuthContext = createContext(null);

export function AuthProvider({children}){
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    //when the pages loads -> ask backend if we're logged in already
    useEffect(() => {
        api.get('/auth/me')
            .then(setUser)
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    const login = async(username, password) => {
        const loggedUser = await api.post('/auth/login', {username, password});
        setUser(loggedInUser);
        return loggedInUser;
    };

    const register = (data) => api.post('/auth/register', data);

    const logout = async () => {
        await api.post('/auth/logout');
        setUser(null);
    };

    return (
        <AuthContext.Provider value = {{user, loading, login, register, logout}}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(){
    return useContext(AuthContext);
}