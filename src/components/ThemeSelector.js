import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';

const ThemeSelector = () => {
    const { theme, currentTheme, changeTheme, themes } = useTheme();
    const { t } = useLanguage();

    const themeIcons = {
        light: '☀️',
        dark: '🌙',
        colorful: '🎨',
    };

    const themeNames = {
        light: t('lightTheme'),
        dark: t('darkTheme'),
        colorful: t('colorfulTheme'),
    };

    return (
        <View style={styles.container}>
            <Text style={[styles.title, { color: theme.text }]}>{t('theme')}</Text>
            <View style={styles.themesContainer}>
                {themes.map((themeName) => (
                    <TouchableOpacity
                        key={themeName}
                        style={[
                            styles.themeButton,
                            {
                                backgroundColor: currentTheme === themeName
                                    ? theme.primary
                                    : theme.surface,
                                borderColor: theme.border,
                            }
                        ]}
                        onPress={() => changeTheme(themeName)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.themeIcon}>{themeIcons[themeName]}</Text>
                        <Text
                            style={[
                                styles.themeName,
                                {
                                    color: currentTheme === themeName
                                        ? '#FFFFFF'
                                        : theme.text
                                }
                            ]}
                        >
                            {themeNames[themeName]}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginVertical: 16,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 12,
        letterSpacing: 0.3,
    },
    themesContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    themeButton: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    themeIcon: {
        fontSize: 28,
        marginBottom: 8,
    },
    themeName: {
        fontSize: 12,
        fontWeight: '600',
        textAlign: 'center',
    },
});

export default ThemeSelector;
