import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';

const LanguageSelector = () => {
    const { theme } = useTheme();
    const { currentLanguage, changeLanguage, languages } = useLanguage();

    const languageInfo = {
        es: { name: 'Español', flag: '🇪🇸' },
        en: { name: 'English', flag: '🇬🇧' },
    };

    return (
        <View style={styles.container}>
            <Text style={[styles.title, { color: theme.text }]}>Idioma / Language</Text>
            <View style={styles.languagesContainer}>
                {languages.map((lang) => (
                    <TouchableOpacity
                        key={lang}
                        style={[
                            styles.languageButton,
                            {
                                backgroundColor: currentLanguage === lang
                                    ? theme.primary
                                    : theme.surface,
                                borderColor: theme.border,
                            }
                        ]}
                        onPress={() => changeLanguage(lang)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.flag}>{languageInfo[lang].flag}</Text>
                        <Text
                            style={[
                                styles.languageName,
                                {
                                    color: currentLanguage === lang
                                        ? '#FFFFFF'
                                        : theme.text
                                }
                            ]}
                        >
                            {languageInfo[lang].name}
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
    languagesContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    languageButton: {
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
    flag: {
        fontSize: 32,
        marginBottom: 8,
    },
    languageName: {
        fontSize: 14,
        fontWeight: '600',
    },
});

export default LanguageSelector;
