import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    TextInput,
    FlatList,
    LayoutAnimation,
    ActivityIndicator,
    Alert,
    Platform,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { SafeAreaView , useSafeAreaInsets } from 'react-native-safe-area-context';
import { back_icon, Notification_icon, Notify_icon } from '../../../assets/svg';
import { useNavigation } from '@react-navigation/native';
import { apiService } from '../../../api/apiService';
import { useSelector } from 'react-redux';
import { Swipeable, GestureHandlerRootView } from 'react-native-gesture-handler';

// --- SVGs ---
const searchIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
const checkIcon = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M8.6 14.6L15.65 7.55L14.25 6.15L8.6 11.8L5.75 8.95L4.35 10.35L8.6 14.6ZM10 20C8.61667 20 7.31667 19.7375 6.1 19.2125C4.88333 18.6875 3.825 17.975 2.925 17.075C2.025 16.175 1.3125 15.1167 0.7875 13.9C0.2625 12.6833 0 11.3833 0 10C0 8.61667 0.2625 7.31667 0.7875 6.1C1.3125 4.88333 2.025 3.825 2.925 2.925C3.825 2.025 4.88333 1.3125 6.1 0.7875C7.31667 0.2625 8.61667 0 10 0C11.3833 0 12.6833 0.2625 13.9 0.7875C15.1167 1.3125 16.175 2.025 17.075 2.925C17.975 3.825 18.6875 4.88333 19.2125 6.1C19.7375 7.31667 20 8.61667 20 10C20 11.3833 19.7375 12.6833 19.2125 13.9C18.6875 15.1167 17.975 16.175 17.075 17.075C16.175 17.975 15.1167 18.6875 13.9 19.2125C12.6833 19.7375 11.3833 20 10 20Z" fill="#006E2A"/>
</svg>
`;
const alertIcon = `<svg width="22" height="19" viewBox="0 0 22 19" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M0 19L11 0L22 19H0ZM11 16C11.2833 16 11.5208 15.9042 11.7125 15.7125C11.9042 15.5208 12 15.2833 12 15C12 14.7167 11.9042 14.4792 11.7125 14.2875C11.5208 14.0958 11.2833 14 11 14C10.7167 14 10.4792 14.0958 10.2875 14.2875C10.0958 14.4792 10 14.7167 10 15C10 15.2833 10.0958 15.5208 10.2875 15.7125C10.4792 15.9042 10.7167 16 11 16ZM10 13H12V8H10V13Z" fill="#800000"/>
</svg>
`;
const delete_icon = `<svg width="16" height="18" viewBox="0 0 16 18" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M3 18C2.45 18 1.97933 17.8043 1.588 17.413C1.19667 17.0217 1.00067 16.5507 1 16V3H0V1H5V0H11V1H16V3H15V16C15 16.55 14.8043 17.021 14.413 17.413C14.0217 17.805 13.5507 18.0007 13 18H3ZM5 14H7V5H5V14ZM9 14H11V5H9V14Z" fill="white"/>
</svg>
`

// --- Interfaces ---
interface Notification {
    _id: string;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    createdAt: string;
    targetId?: string;
    link?: string;
}

const Notifications = () => {
    const insets = useSafeAreaInsets();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isMarkAllReadLoading, setIsMarkAllReadLoading] = useState(false);
    const navigation = useNavigation();
    const token = useSelector((state: any) => state.auth?.token);

    // --- Functions ---
    useEffect(() => {
        const fetchNotifications = async () => {
            if (!token) return;
            setLoading(true);
            try {
                const response = await apiService.get('/notification', token);
                if (response.success) {
                    setNotifications(response.data.notifications);
                }
            } catch (error) {
                console.error("Fetch Notifications Error:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchNotifications();
    }, [token]);

    const timeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (seconds < 60) return `${seconds}S AGO`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}M AGO`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}H AGO`;
        const days = Math.floor(hours / 24);
        if (days < 30) return `${days}D AGO`;

        return date.toLocaleDateString();
    };

    const deleteNotification = async (id: string) => {
        if (!token) return;
        try {
            const response = await apiService.delete(`/notification/${id}`, token);
            if (response.success) {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setNotifications(prev => prev.filter(item => item._id !== id));
            } else {
                Alert.alert("Error", response.message || "Failed to delete notification");
            }
        } catch (error) {
            console.error("Delete Notification Error:", error);
            Alert.alert("Error", "Network error. Please try again.");
        }
    };

    const markAsRead = async (notification: Notification) => {
        // Always navigate if there's a targetId, regardless of read status.
        if (notification.link) {
            const parts = notification.link.split('/').filter(Boolean); // e.g., ['checklist', 'review', 'someId']
            const id = parts[parts.length - 1];

            if (notification.link.startsWith('/checklist/review/')) {
                navigation.navigate('ViewChecklist', { submissionId: id });
            } else if (notification.link.startsWith('/checklist/view/')) {
                navigation.navigate('ViewChecklist', { submissionId: id });
            } else if (notification.link === '/checklist' && notification.targetId) {
                // Navigate directly to FillChecklist using the targetId
                navigation.navigate('FillChecklist', { id: notification.targetId });
            } else if (notification.targetId) {
                // Fallback to old logic if link is not specific
                navigation.navigate('ViewChecklist', { submissionId: notification.targetId });
            }
        }

        // Only mark as read if it's currently unread.
        if (!token || notification.isRead) {
            return;
        }

        try {
            const response = await apiService.update(`/notification/${notification._id}/read`, {}, token, 'PATCH');
            if (response.success) {
                // Update the local state to reflect the change
                setNotifications(prev => prev.map(item => (item._id === notification._id ? { ...item, isRead: true } : item)));
            }
        } catch (error) {
            console.error("Mark as Read Error:", error);
        }
    };

    const handleMarkAllRead = async () => {
        if (!token) return;
        setIsMarkAllReadLoading(true);
        try {
            const response = await apiService.update('/notification/mark-all-read', {}, token, 'PATCH');
            if (response.success) {
                setNotifications(prev => prev.map(item => ({ ...item, isRead: true })));
                // Alert.alert("Success", "All notifications marked as read.");
                // Alert.alert("Success", "All notifications marked as read.");
            } else {
                // Alert.alert("Error", response.message || "Failed to mark all as read.");
                // Alert.alert("Error", response.message || "Failed to mark all as read.");
            }
        } catch (error) {
            console.error("Mark All Read Error:", error);
            Alert.alert("Error", "Network error. Please try again.");
        } finally {
            setIsMarkAllReadLoading(false);
        }
    };

    const hasUnread = notifications.some(item => !item.isRead);

    const filteredData = notifications.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) ||
            item.message.toLowerCase().includes(search.toLowerCase());
        return matchesSearch;
    }).map(item => ({
        ...item,
        time: timeAgo(item.createdAt),
    }));

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            {/* Header */}
            <View style={[styles.header ,{paddingTop: insets.top,}]}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}><SvgXml xml={back_icon} /></TouchableOpacity>
                <Text style={styles.headerTitle}>Notification</Text>
                <View style={styles.headerRight}>
                    <SvgXml xml={Notify_icon} width={20} height={20} />
                </View>
            </View>

            <GestureHandlerRootView style={styles.content}>
                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <SvgXml xml={searchIcon} style={{ marginRight: 10 }} />
                    <TextInput
                        placeholder="Search notifications"
                        placeholderTextColor="#9CA3AF"
                        style={styles.searchInput}
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>

                <View style={styles.tabRow}>
                    <Text style={styles.tabText}>Notification</Text>
                </View>

                {loading ? (
                    <ActivityIndicator size="large" color="#3C00C6" style={{ marginTop: 50 }} />
                ) : (
                    <FlatList
                        contentContainerStyle={styles.flatListContent}
                        data={filteredData}
                        keyExtractor={item => item._id}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => (
                            <NotificationItem
                                item={item}
                                onDelete={() => deleteNotification(item._id)}
                                onPress={() => markAsRead(item)}
                            />
                        )}
                        ListEmptyComponent={<Text style={styles.emptyText}>No notifications found</Text>}
                    />
                )}
            </GestureHandlerRootView>

            {/* Mark All Read Button */}
            <View style={styles.bottomFixedContainer}>
                <TouchableOpacity
                    style={styles.markAllReadButton}
                    onPress={handleMarkAllRead}
                    disabled={isMarkAllReadLoading || !hasUnread}
                >
                    {isMarkAllReadLoading ? (
                        <ActivityIndicator color="#3C00C6" />
                    ) : (
                        <>
                            {/* <SvgXml xml={checkIcon} width={18} height={18} style={{ marginLeft: 8, marginRight: 10 }} /> */}

                            <Text style={[styles.markAllReadButtonText, { color: hasUnread ? '#3C00C6' : '#9CA3AF' }]}>Mark all as read</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

// --- Single Notification Component ---
const NotificationItem = ({ item, onDelete, onPress }: any) => {
    const isSuccess = item.type.toLowerCase() === 'success';

    const renderRightActions = () => (
        <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
            <SvgXml xml={delete_icon} />
        </TouchableOpacity>
    );

    return (
        <Swipeable renderRightActions={renderRightActions}>
            <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={styles.card}>
                <View style={[
                    styles.iconBox,
                    { backgroundColor: isSuccess ? '#E8F5E9' : item.type.toLowerCase() === 'info' ? '#E8F1FF' : '#FFEBEE' }
                ]}>
                    <SvgXml xml={isSuccess ? checkIcon : Notification_icon} height={22} width={22} />
                </View>

                <View style={styles.textContainer}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>{item.title}</Text>
                        <Text style={styles.cardTime}>{item.time}</Text>
                    </View>
                    <Text style={styles.cardDesc} >{item.message}</Text>
                </View>

                {!item.isRead && <View style={styles.unreadDot} />}
            </TouchableOpacity>
        </Swipeable>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFF' },
    header: {
        backgroundColor: '#3C00C6',
         height:Platform.OS === 'ios' ? 100 : 80,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerActionText: { color: '#FFFFFF', fontSize: 11, fontFamily: 'Arimo-Bold' },
    headerTitle: { color: '#FFFFFF', fontSize: 20, fontFamily: 'Arimo-Bold' },
    backButton: { padding: 4 },
    content: { flex: 1, padding: 20 },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 45,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    searchInput: { flex: 1, fontSize: 14, color: '#494456', fontFamily: 'Arimo-Regular' },
    tabRow: { flexDirection: 'row', marginBottom: 20, },
    tab: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F2F4F7',
        marginRight: 10,
    },
    activeTab: { backgroundColor: '#4800B2' },
    tabText: { fontSize: 15, color: 'black', fontFamily: 'Arimo-Bold' },
    activeTabText: { color: '#FFFFFF', fontFamily: 'Arimo-Bold', fontSize: 13 },
    todayText: { fontSize: 16, fontFamily: 'Arimo-Regular', color: '#494456', marginBottom: 15 },
    swipeContainer: { position: 'relative', marginBottom: 12 },
    card: {
        flexDirection: 'row',
        backgroundColor: 'white',
        padding: 16,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    textContainer: { flex: 1 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4, alignItems: 'center' },
    cardTitle: { fontSize: 14, color: '#191C1E', fontFamily: 'Arimo-Bold' },
    cardTime: { fontSize: 10, color: '#494456B2', fontFamily: "Arimo-Regular", marginLeft: 10 },
    cardDesc: { fontSize: 14, color: '#494456', lineHeight: 18, fontFamily: "Arimo-Regular" },
    unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#3C00C6', marginLeft: 8, alignSelf: 'center' },
    deleteButton: {
        width: 60,
        height: '100%',
        backgroundColor: '#DC2626',
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: { textAlign: 'center', marginTop: 50, color: '#999' },
    bottomFixedContainer: {
        paddingHorizontal: 20,
        paddingBottom: 10,
        backgroundColor: '#FFF',
        borderTopWidth: 1,
        borderColor: '#F0F0F0',
    },
    markAllReadButton: {
        backgroundColor: '#E8F1FF', // Light blue background
        paddingVertical: 15,
        borderRadius: 10,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
    },
    markAllReadButtonText: {
        color: '#3C00C6', // Requested text color
        fontFamily: 'Arimo-Bold',
        fontSize: 14,
    },
    flatListContent: {
        paddingBottom: 80, // Adjust this value based on the height of your fixed footer
    },
});

export default Notifications;