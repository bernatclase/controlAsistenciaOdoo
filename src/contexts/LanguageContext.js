import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LanguageContext = createContext();

export const translations = {
    es: {
        // Login Screen
        appTitle: 'Control de Asistencia',
        loginSubtitle: 'Ingresa tus credenciales para continuar',
        email: 'Email',
        password: 'Contraseña',
        login: 'Iniciar Sesión',
        emailPlaceholder: 'usuario@ejemplo.com',
        passwordPlaceholder: '********',

        // Home Screen
        welcome: 'Bienvenido',
        checkIn: 'Registrar Entrada',
        checkOut: 'Registrar Salida',
        lastCheckIn: 'Última Entrada',
        lastCheckOut: 'Última Salida',
        viewHistory: 'Ver Historial',
        logout: 'Cerrar Sesión',
        status: 'Estado',
        checkedIn: 'Dentro',
        checkedOut: 'Fuera',

        // History Screen
        attendanceHistory: 'Historial de Asistencia',
        checkInTime: 'Entrada',
        checkOutTime: 'Salida',
        noRecords: 'No hay registros disponibles',

        // Errors
        errorTitle: 'Error',
        loginError: 'Error de Inicio de Sesión',
        fillAllFields: 'Por favor ingresa email y contraseña',
        networkError: 'Error de conexión',

        // Success
        success: 'Éxito',

        // Settings
        settings: 'Configuración',
        theme: 'Tema',
        language: 'Idioma',
        lightTheme: 'Claro',
        darkTheme: 'Oscuro',
        colorfulTheme: 'Colorido',
    },
    en: {
        // Login Screen
        appTitle: 'Attendance Control',
        loginSubtitle: 'Enter your credentials to continue',
        email: 'Email',
        password: 'Password',
        login: 'Login',
        emailPlaceholder: 'user@example.com',
        passwordPlaceholder: '********',

        // Home Screen
        welcome: 'Welcome',
        checkIn: 'Check In',
        checkOut: 'Check Out',
        lastCheckIn: 'Last Check In',
        lastCheckOut: 'Last Check Out',
        viewHistory: 'View History',
        logout: 'Logout',
        status: 'Status',
        checkedIn: 'Checked In',
        checkedOut: 'Checked Out',

        // History Screen
        attendanceHistory: 'Attendance History',
        checkInTime: 'Check In',
        checkOutTime: 'Check Out',
        noRecords: 'No records available',

        // Errors
        errorTitle: 'Error',
        loginError: 'Login Error',
        fillAllFields: 'Please enter email and password',
        networkError: 'Connection error',

        // Success
        success: 'Success',

        // Settings
        settings: 'Settings',
        theme: 'Theme',
        language: 'Language',
        lightTheme: 'Light',
        darkTheme: 'Dark',
        colorfulTheme: 'Colorful',
    },
};

export const LanguageProvider = ({ children }) => {
    const [currentLanguage, setCurrentLanguage] = useState('es');

    useEffect(() => {
        loadLanguage();
    }, []);

    const loadLanguage = async () => {
        try {
            const savedLanguage = await AsyncStorage.getItem('language');
            if (savedLanguage && translations[savedLanguage]) {
                setCurrentLanguage(savedLanguage);
            }
        } catch (error) {
            console.error('Error loading language:', error);
        }
    };

    const changeLanguage = async (lang) => {
        try {
            await AsyncStorage.setItem('language', lang);
            setCurrentLanguage(lang);
        } catch (error) {
            console.error('Error saving language:', error);
        }
    };

    const t = (key) => {
        return translations[currentLanguage][key] || key;
    };

    const value = {
        currentLanguage,
        changeLanguage,
        t,
        languages: Object.keys(translations),
    };

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within LanguageProvider');
    }
    return context;
};
