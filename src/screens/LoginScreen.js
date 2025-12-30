import React, { useState, useContext } from 'react';
import {
    View,
    StyleSheet,
    Alert,
    Text,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    TouchableOpacity,
    Animated
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthContext } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import Input from '../components/Input';
import Button from '../components/Button';
import ThemeSelector from '../components/ThemeSelector';
import LanguageSelector from '../components/LanguageSelector';
import { SafeAreaView } from 'react-native-safe-area-context';

const LoginScreen = () => {
    const { login } = useContext(AuthContext);
    const { theme, currentTheme } = useTheme();
    const { t } = useLanguage();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    const getAutoServerUrl = () => {
        if (Platform.OS === 'android') {
            return 'http://10.0.2.2:8090';
        }
        return 'http://localhost:8090';
    };

    const SERVER_URL = getAutoServerUrl();
    const DATABASE_NAME = 'odoo_db';

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert(t('errorTitle'), t('fillAllFields'));
            return;
        }

        setLoading(true);
        try {
            console.log(`Attempting login to ${SERVER_URL} DB: ${DATABASE_NAME} with ${email}`);
            await login(SERVER_URL, DATABASE_NAME, email.trim(), password);
        } catch (error) {
            console.error("Login Error:", error);
            Alert.alert(t('loginError'), error.message);
        } finally {
            setLoading(false);
        }
    };

    const containerStyle = {
        flex: 1,
        backgroundColor: theme.background,
    };

    const renderContent = () => (
        <SafeAreaView style={containerStyle}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Settings Toggle */}
                    <TouchableOpacity
                        style={[styles.settingsButton, { backgroundColor: theme.surface }]}
                        onPress={() => setShowSettings(!showSettings)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.settingsIcon}>⚙️</Text>
                    </TouchableOpacity>

                    {/* Header */}
                    <View style={styles.header}>
                        <View style={[styles.logoContainer, { backgroundColor: theme.primary }]}>
                            <Text style={styles.logoIcon}>👤</Text>
                        </View>
                        <Text style={[styles.title, { color: theme.text }]}>
                            {t('appTitle')}
                        </Text>
                        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                            {t('loginSubtitle')}
                        </Text>
                    </View>

                    {/* Settings Panel */}
                    {showSettings && (
                        <View style={[styles.settingsPanel, { backgroundColor: theme.card }]}>
                            <Text style={[styles.settingsTitle, { color: theme.text }]}>
                                {t('settings')}
                            </Text>
                            <LanguageSelector />
                            <ThemeSelector />
                        </View>
                    )}

                    {/* Login Form */}
                    <View style={[styles.formCard, { backgroundColor: theme.card }]}>
                        <Input
                            label={t('email')}
                            value={email}
                            onChangeText={setEmail}
                            placeholder={t('emailPlaceholder')}
                            autoCapitalize="none"
                        />
                        <Input
                            label={t('password')}
                            value={password}
                            onChangeText={setPassword}
                            placeholder={t('passwordPlaceholder')}
                            secureTextEntry
                        />

                        <Button
                            title={t('login')}
                            onPress={handleLogin}
                            loading={loading}
                            style={{ marginTop: 8 }}
                        />
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <Text style={[styles.footerText, { color: theme.textSecondary }]}>
                            Powered by Odoo
                        </Text>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );

    // Use gradient for colorful theme
    if (currentTheme === 'colorful' && theme.gradient) {
        return (
            <LinearGradient
                colors={theme.gradient}
                style={{ flex: 1 }}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                {renderContent()}
            </LinearGradient>
        );
    }

    return renderContent();
};

const styles = StyleSheet.create({
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: 24,
        justifyContent: 'center',
    },
    settingsButton: {
        position: 'absolute',
        top: 16,
        right: 24,
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
        zIndex: 10,
    },
    settingsIcon: {
        fontSize: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 32,
        marginTop: 40,
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    logoIcon: {
        fontSize: 40,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 8,
        letterSpacing: 0.5,
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    settingsPanel: {
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    settingsTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    formCard: {
        borderRadius: 16,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 6,
    },
    footer: {
        marginTop: 32,
        alignItems: 'center',
    },
    footerText: {
        fontSize: 12,
        fontWeight: '500',
    },
});

export default LoginScreen;
