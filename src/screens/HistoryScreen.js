import React, { useState, useContext, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthContext } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { getAttendances } from '../services/OdooService';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

const HistoryScreen = () => {
    const { user } = useContext(AuthContext);
    const { theme, currentTheme } = useTheme();
    const { t } = useLanguage();

    const [attendances, setAttendances] = useState([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadAttendances = useCallback(async () => {
        try {
            const data = await getAttendances(user.uid, user.password, user.employeeId);
            setAttendances(data);
        } catch (error) {
            console.error(error);
        }
    }, [user]);

    useFocusEffect(
        useCallback(() => {
            loadAttendances();
        }, [loadAttendances])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadAttendances();
        setRefreshing(false);
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleString();
    };

    const calculateDuration = (checkIn, checkOut) => {
        if (!checkIn || !checkOut) return null;
        const start = new Date(checkIn);
        const end = new Date(checkOut);
        const diff = end - start;
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours}h ${minutes}m`;
    };

    const renderItem = ({ item, index }) => {
        const duration = calculateDuration(item.check_in, item.check_out);
        const isActive = !item.check_out;

        return (
            <View style={[styles.card, { backgroundColor: theme.card }]}>
                <View style={styles.cardHeader}>
                    <View style={[
                        styles.statusDot,
                        { backgroundColor: isActive ? theme.success : theme.textSecondary }
                    ]} />
                    <Text style={[styles.cardIndex, { color: theme.textSecondary }]}>
                        #{attendances.length - index}
                    </Text>
                </View>

                <View style={styles.cardContent}>
                    <View style={styles.timeRow}>
                        <View style={styles.timeBlock}>
                            <Text style={[styles.timeLabel, { color: theme.textSecondary }]}>
                                {t('checkInTime')}
                            </Text>
                            <Text style={[styles.timeValue, { color: theme.text }]}>
                                {formatDateTime(item.check_in)}
                            </Text>
                        </View>
                    </View>

                    <View style={[styles.divider, { backgroundColor: theme.border }]} />

                    <View style={styles.timeRow}>
                        <View style={styles.timeBlock}>
                            <Text style={[styles.timeLabel, { color: theme.textSecondary }]}>
                                {t('checkOutTime')}
                            </Text>
                            <Text style={[
                                styles.timeValue,
                                { color: isActive ? theme.success : theme.text }
                            ]}>
                                {isActive ? t('checkedIn') : formatDateTime(item.check_out)}
                            </Text>
                        </View>
                    </View>

                    {duration && (
                        <>
                            <View style={[styles.divider, { backgroundColor: theme.border }]} />
                            <View style={styles.durationContainer}>
                                <Text style={[styles.durationLabel, { color: theme.textSecondary }]}>
                                    Duración
                                </Text>
                                <Text style={[styles.durationValue, { color: theme.primary }]}>
                                    {duration}
                                </Text>
                            </View>
                        </>
                    )}
                </View>
            </View>
        );
    };

    const containerStyle = {
        flex: 1,
        backgroundColor: theme.background,
    };

    const renderContent = () => (
        <SafeAreaView style={containerStyle} edges={['bottom', 'left', 'right']}>
            <View style={[styles.header, { backgroundColor: theme.card }]}>
                <Text style={[styles.headerTitle, { color: theme.text }]}>
                    {t('attendanceHistory')}
                </Text>
                <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
                    {attendances.length} {attendances.length === 1 ? 'registro' : 'registros'}
                </Text>
            </View>

            <FlatList
                data={attendances}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={theme.primary}
                    />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>📋</Text>
                        <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                            {t('noRecords')}
                        </Text>
                    </View>
                }
                showsVerticalScrollIndicator={false}
            />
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
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 14,
    },
    list: {
        padding: 20,
        paddingBottom: 40,
    },
    card: {
        borderRadius: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        overflow: 'hidden',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        paddingBottom: 12,
    },
    statusDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 8,
    },
    cardIndex: {
        fontSize: 12,
        fontWeight: '600',
    },
    cardContent: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    timeRow: {
        marginBottom: 12,
    },
    timeBlock: {
        flex: 1,
    },
    timeLabel: {
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 6,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    timeValue: {
        fontSize: 15,
        fontWeight: '500',
    },
    divider: {
        height: 1,
        marginVertical: 12,
    },
    durationContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
    },
    durationLabel: {
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    durationValue: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: 16,
        opacity: 0.5,
    },
    emptyText: {
        fontSize: 16,
        textAlign: 'center',
    },
});

export default HistoryScreen;
