import React from 'react';
import { TextInput, View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

const Input = ({
    label,
    value,
    onChangeText,
    placeholder,
    secureTextEntry,
    autoCapitalize = 'none',
    icon
}) => {
    const { theme } = useTheme();

    const dynamicStyles = {
        label: {
            color: theme.text,
        },
        input: {
            borderColor: theme.border,
            backgroundColor: theme.inputBackground,
            color: theme.text,
        },
    };

    return (
        <View style={styles.container}>
            {label && <Text style={[styles.label, dynamicStyles.label]}>{label}</Text>}
            <View style={styles.inputContainer}>
                <TextInput
                    style={[styles.input, dynamicStyles.input]}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    secureTextEntry={secureTextEntry}
                    autoCapitalize={autoCapitalize}
                    placeholderTextColor={theme.textSecondary}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
        width: '100%',
    },
    label: {
        marginBottom: 8,
        fontWeight: '600',
        fontSize: 14,
        letterSpacing: 0.3,
    },
    inputContainer: {
        position: 'relative',
    },
    input: {
        borderWidth: 1.5,
        borderRadius: 12,
        padding: 14,
        fontSize: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
});

export default Input;
