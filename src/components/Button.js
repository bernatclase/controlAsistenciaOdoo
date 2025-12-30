import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

const Button = ({ title, onPress, loading, style, variant = 'primary' }) => {
    const { theme } = useTheme();

    const getButtonStyle = () => {
        switch (variant) {
            case 'primary':
                return { backgroundColor: theme.primary };
            case 'secondary':
                return {
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    borderColor: theme.primary
                };
            case 'danger':
                return { backgroundColor: theme.error };
            case 'success':
                return { backgroundColor: theme.success };
            default:
                return { backgroundColor: theme.primary };
        }
    };

    const getTextStyle = () => {
        if (variant === 'secondary') {
            return { color: theme.primary };
        }
        return { color: '#FFFFFF' };
    };

    return (
        <TouchableOpacity
            style={[
                styles.button,
                getButtonStyle(),
                style,
                loading && styles.disabled
            ]}
            onPress={onPress}
            disabled={loading}
            activeOpacity={0.8}
        >
            {loading ? (
                <ActivityIndicator color={variant === 'secondary' ? theme.primary : '#FFFFFF'} />
            ) : (
                <Text style={[styles.text, getTextStyle()]}>{title}</Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 8,
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    text: {
        fontSize: 16,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    disabled: {
        opacity: 0.6,
    },
});

export default Button;
