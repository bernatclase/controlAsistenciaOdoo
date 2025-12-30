import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const themes = {
    light: {
        name: 'light',
        background: '#FFFFFF',
        surface: '#F5F5F5',
        card: '#FFFFFF',
        text: '#1A1A1A',
        textSecondary: '#666666',
        primary: '#6200EE',
        primaryLight: '#7C3FFF',
        primaryDark: '#4B00B8',
        accent: '#03DAC6',
        border: '#E0E0E0',
        error: '#B00020',
        success: '#4CAF50',
        inputBackground: '#F9F9F9',
        shadow: 'rgba(0, 0, 0, 0.1)',
    },
    dark: {
        name: 'dark',
        background: '#121212',
        surface: '#1E1E1E',
        card: '#2C2C2C',
        text: '#FFFFFF',
        textSecondary: '#B3B3B3',
        primary: '#BB86FC',
        primaryLight: '#D4A5FF',
        primaryDark: '#9965D4',
        accent: '#03DAC6',
        border: '#3D3D3D',
        error: '#CF6679',
        success: '#81C784',
        inputBackground: '#2C2C2C',
        shadow: 'rgba(0, 0, 0, 0.5)',
    },
    colorful: {
        name: 'colorful',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        surface: 'rgba(255, 255, 255, 0.1)',
        card: 'rgba(255, 255, 255, 0.15)',
        text: '#FFFFFF',
        textSecondary: '#E8E8E8',
        primary: '#FFD700',
        primaryLight: '#FFE44D',
        primaryDark: '#CCB000',
        accent: '#FF6B9D',
        border: 'rgba(255, 255, 255, 0.2)',
        error: '#FF5252',
        success: '#69F0AE',
        inputBackground: 'rgba(255, 255, 255, 0.2)',
        shadow: 'rgba(0, 0, 0, 0.3)',
        gradient: ['#667eea', '#764ba2'],
    },
};

export const ThemeProvider = ({ children }) => {
    const [currentTheme, setCurrentTheme] = useState('light');

    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        try {
            const savedTheme = await AsyncStorage.getItem('theme');
            if (savedTheme && themes[savedTheme]) {
                setCurrentTheme(savedTheme);
            }
        } catch (error) {
            console.error('Error loading theme:', error);
        }
    };

    const changeTheme = async (themeName) => {
        try {
            await AsyncStorage.setItem('theme', themeName);
            setCurrentTheme(themeName);
        } catch (error) {
            console.error('Error saving theme:', error);
        }
    };

    const value = {
        theme: themes[currentTheme],
        currentTheme,
        changeTheme,
        themes: Object.keys(themes),
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider');
    }
    return context;
};
