import { createContext, useContext, useState } from "react";
import { login as loginApi, register as registerApi } from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const stored = localStorage.getItem("user");
        return stored ? JSON.parse(stored) : null;
    });

    const buildUserData = (token) => {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return {
            email: payload.sub,
            role: payload.role,
            name: payload.name,
            token
        };
    };

    const login = async (email, password) => {
        const res = await loginApi({ email, password });
        const userData = buildUserData(res.data.token);
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(userData));
        setUser(userData);
        return userData;
    };

    const register = async (name, email, password) => {
        const res = await registerApi({ name, email, password });
        const userData = buildUserData(res.data.token);
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user", JSON.stringify(userData));
        setUser(userData);
        return userData;
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
    };

    const isAdmin = user?.role === "ROLE_ADMIN";
    const isHost  = user?.role === "ROLE_HOST";

    return (
        <AuthContext.Provider value={{ user, login, register, logout, isAdmin, isHost }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
