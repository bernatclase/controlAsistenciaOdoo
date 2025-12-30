import React, { useState, useContext, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Alert, RefreshControl, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthContext } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { toggleAttendance, checkOut, getAttendances } from '../services/OdooService';
import Button from '../components/Button';
import ThemeSelector from '../components/ThemeSelector';
import LanguageSelector from '../components/LanguageSelector';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

const HomeScreen = ({ navigation }) => {
    const { user, logout } = useContext(AuthContext);
    const { theme, currentTheme } = useTheme();
    const { t } = useLanguage();

    const [isCheckedIn, setIsCheckedIn] = useState(false);
    const [lastAttendance, setLastAttendance] = useState(null);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    const fetchStatus = useCallback(async () => {
        try {
            const attendances = await getAttendances(user.uid, user.password, user.employeeId);
            if (attendances && attendances.length > 0) {
                const last = attendances[0];
                setLastAttendance(last);
                setIsCheckedIn(!last.check_out);
            } else {
                setLastAttendance(null);
                setIsCheckedIn(false);
            }
        } catch (error) {
            console.error(error);
            Alert.alert(t('errorTitle'), t('networkError'));
        }
    }, [user, t]);

    useFocusEffect(
        useCallback(() => {
            fetchStatus();
        }, [fetchStatus])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchStatus();
        setRefreshing(false);
    };

    const handleCheckInOut = async () => {
        setLoading(true);
        try {
            if (isCheckedIn) {
                if (lastAttendance && lastAttendance.id) {
                    await checkOut(user.uid, user.password, lastAttendance.id);
                    Alert.alert(t('success'), t('checkedOut'));
                } else {
                    throw new Error("Cannot find attendance to check out.");
                }
            } else {
                await toggleAttendance(user.uid, user.password, user.employeeId);
                Alert.alert(t('success'), t('checkedIn'));
            }
            await fetchStatus();
        } catch (error) {
            Alert.alert(t('errorTitle'), error.message);
        } finally {
            setLoading(false);
        }
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleString();
    };

    const containerStyle = {
        flex: 1,
        backgroundColor: theme.background,
    };

    const renderContent = () => (
        <SafeAreaView style={containerStyle}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.card }]}>
                <View style={styles.headerLeft}>
                    <Text style={[styles.welcomeText, { color: theme.text }]}>
                        {t('welcome')}, {user.name}
                    </Text>
                    <Text style={[styles.employeeId, { color: theme.textSecondary }]}>
                        ID: {user.employeeId}
                    </Text>
                </View>
                <TouchableOpacity
                    style={[styles.settingsButton, { backgroundColor: theme.surface }]}
                    onPress={() => setShowSettings(!showSettings)}
                    activeOpacity={0.7}
                >
                    <Text style={styles.settingsIcon}>⚙️</Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={theme.primary}
                    />
                }
                showsVerticalScrollIndicator={false}
            >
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

                {/* Status Card */}
                <View style={[styles.statusCard, { backgroundColor: theme.card }]}>
                    <View style={[
                        styles.statusBadge,
                        { backgroundColor: isCheckedIn ? theme.success : theme.error }
                    ]}>
                        <Text style={styles.statusIcon}>
                            {isCheckedIn ? '✓' : '✗'}
                        </Text>
                    </View>
                    <Text style={[styles.statusLabel, { color: theme.textSecondary }]}>
                        {t('status')}
                    </Text>
                    <Text style={[
                        styles.statusValue,
                        { color: isCheckedIn ? theme.success : theme.error }
                    ]}>
                        {isCheckedIn ? t('checkedIn') : t('checkedOut')}
                    </Text>

                    {lastAttendance && (
                        <View style={styles.timeInfo}>
                            {lastAttendance.check_in && (
                                <View style={styles.timeRow}>
                                    <Text style={[styles.timeLabel, { color: theme.textSecondary }]}>
                                        {t('lastCheckIn')}:
                                    </Text>
                                    <Text style={[styles.timeValue, { color: theme.text }]}>
                                        {formatDateTime(lastAttendance.check_in)}
                                    </Text>
                                </View>
                            )}
                            {lastAttendance.check_out && (
                                <View style={styles.timeRow}>
                                    <Text style={[styles.timeLabel, { color: theme.textSecondary }]}>
                                        {t('lastCheckOut')}:
                                    </Text>
                                    <Text style={[styles.timeValue, { color: theme.text }]}>
                                        {formatDateTime(lastAttendance.check_out)}
                                    </Text>
                                </View>
                            )}
                        </View>
                    )}
                </View>

                {/* Action Buttons */}
                <View style={styles.actionContainer}>
                    <Button
                        title={isCheckedIn ? t('checkOut') : t('checkIn')}
                        onPress={handleCheckInOut}
                        loading={loading}
                        variant={isCheckedIn ? 'danger' : 'success'}
                    />
                    <Button
                        title={t('viewHistory')}
                        onPress={() => navigation.navigate('History')}
                        variant="secondary"
                    />
                </View>
            </ScrollView>

            {/* Footer */}
            <View style={[styles.footer, { backgroundColor: theme.card }]}>
                <Button
                    title={t('logout')}
                    onPress={logout}
                    variant="secondary"
                />
            </View>
        </SafeAreaView>
    );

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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
    headerLeft: {
        flex: 1,
    },
    welcomeText: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    employeeId: {
        fontSize: 14,
    },
    settingsButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    settingsIcon: {
        fontSize: 22,
    },
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    settingsPanel: {
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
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
    statusCard: {
        alignItems: 'center',
        padding: 32,
        borderRadius: 20,
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
    },
    statusBadge: {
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
    statusIcon: {
        fontSize: 40,
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    statusLabel: {
        fontSize: 14,
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    statusValue: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    timeInfo: {
        width: '100%',
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.1)',
    },
    timeRow: {
        marginBottom: 12,
    },
    timeLabel: {
        fontSize: 12,
        marginBottom: 4,
        fontWeight: '600',
    },
    timeValue: {
        fontSize: 14,
    },
    actionContainer: {
        width: '100%',
    },
    footer: {
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
});

export default HomeScreen;
