import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authenticate, getEmployee, configureOdoo } from '../services/OdooService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null); // { uid, name, employeeId, db, email, password }
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Load stored session
        loadStorageData();
    }, []);

    const loadStorageData = async () => {
        try {
            const userData = await AsyncStorage.getItem('@auth_user');
            if (userData) {
                const parsedUser = JSON.parse(userData);
                // Re-configure Odoo service
                if (parsedUser.url && parsedUser.db) {
                    configureOdoo(parsedUser.url, parsedUser.db);
                }
                setUser(parsedUser);
            }
        } catch (e) {
            console.error("Failed to load auth data", e);
        } finally {
            setLoading(false);
        }
    };

    const login = async (url, db, email, password) => {
        try {
            setLoading(true);
            configureOdoo(url, db);

            // 1. Authenticate to get UID
            const uid = await authenticate(email, password);
            console.log("Logged in UID:", uid);

            // 2. Get Employee Data
            const employee = await getEmployee(uid, password);
            if (!employee) {
                throw new Error("No employee record found for this user.");
            }
            console.log("Employee found:", employee);

            const userData = {
                uid,
                name: employee.name,
                employeeId: employee.id,
                email,
                password, // NOTE: Storing password in AsyncStorage is not secure for production. Use SecureStore.
                db,
                url
            };

            await AsyncStorage.setItem('@auth_user', JSON.stringify(userData));
            setUser(userData);
            return true;

        } catch (error) {
            console.error("Login Error", error);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        try {
            await AsyncStorage.removeItem('@auth_user');
            setUser(null);
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
