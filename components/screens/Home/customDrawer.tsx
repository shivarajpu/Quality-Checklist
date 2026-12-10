import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { DrawerContentComponentProps, DrawerContentScrollView } from '@react-navigation/drawer';
import { SvgXml } from 'react-native-svg';
import messaging from '@react-native-firebase/messaging';
import {
    Dashboard_icon,
    Checklist_icon,
    Setting_icon,
    Notification_icon,
    Loguot_icon,
    Chevron_Up,
    Chevron_Down,
    Help_support_icon
} from '../../../assets/svg';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
// --- REDUX IMPORTS ---
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../../redux/store'; // पाथ अपने प्रोजेक्ट के हिसाब से देख लें
import { logoutSuccess } from '../../../redux/authSlice';

const MyDrawerContent: React.FC<DrawerContentComponentProps> = (props) => {
    const [isChecklistOpen, setIsChecklistOpen] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const insets = useSafeAreaInsets();

    // Redux Store से सीधे यूज़र की डिटेल्स निकालें
    const { role: userRole, name: userName } = useSelector((state: RootState) => state.auth);

    return (
        <SafeAreaView style={{ flex: 1 }} edges={['left', 'right', 'bottom']}>
            {/* Profile Header Section */}
            <View style={[styles.header, { paddingTop: insets.top, }]}>
                <TouchableOpacity style={styles.avatarContainer} onPress={() => navigation.navigate("PersonalInformation")}>
                    <Text style={styles.avatarText}>{userName ? userName[0].toUpperCase() : 'U'}</Text>
                </TouchableOpacity>
                <View style={{ marginLeft: 15, flex: 1 }}>
                    {/* Redux से डायनामिक नाम */}
                    <Text style={styles.userName} numberOfLines={1}>{userName || 'User'}</Text>
                    {/* Redux से डायनामिक रोल */}
                    <Text style={styles.userRole}>{userRole || 'Requester'}</Text>
                </View>
            </View>

            <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 0 }}>
                <View style={styles.navContainer}>
                    <Text style={styles.sectionLabel}>NAVIGATION</Text>

                    {(userRole === 'Requester' || userRole === 'Approver') ? (
                        // ─── SHOW FOR REQUESTER & APPROVER ───
                        <>
                            {/* Dashboard */}
                            <TouchableOpacity
                                style={styles.navItem}
                                onPress={() => {
                                    props.navigation.navigate('Tabs', { screen: 'DashboardTab' });
                                    props.navigation.closeDrawer();
                                }}
                            >
                                <SvgXml xml={Dashboard_icon} width={26} height={26} />
                                <Text style={styles.navText}>Dashboard</Text>
                            </TouchableOpacity>

                            {/* Checklist */}
                            <TouchableOpacity style={styles.navItem} onPress={() => setIsChecklistOpen(!isChecklistOpen)}>
                                <SvgXml xml={Checklist_icon} width={20} height={20} color="#494456" />
                                <Text style={styles.navText}>Checklist</Text>
                                <View style={styles.arrow}>
                                    <SvgXml xml={isChecklistOpen ?  Chevron_Down : Chevron_Up } />
                                </View>
                            </TouchableOpacity>

                            {isChecklistOpen && (
                                <View style={styles.subMenu}>
                                    <TouchableOpacity style={styles.subItem} onPress={() => {
                                        props.navigation.navigate('Tabs', { // Changed to ChecklistTab
                                            screen: 'ChecklistTab',
                                            params: { statusFilter: 'All' },
                                        });
                                        props.navigation.closeDrawer();
                                    }}><Text style={styles.subText}>All Checklist</Text></TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.subItem}
                                        onPress={() => {
                                            props.navigation.navigate('Tabs', { // Changed to ChecklistTab
                                                screen: 'ChecklistTab',
                                                params: { statusFilter: 'Pending' },
                                            });
                                            props.navigation.closeDrawer();
                                        }}
                                    >
                                        <Text style={styles.subText}>Pending Checklist</Text>
                                    </TouchableOpacity>


                                    {userRole !== 'Approver' && (
                                        <TouchableOpacity
                                            style={styles.subItem}
                                            onPress={() => {
                                                props.navigation.navigate('Tabs', { // Changed to ChecklistTab
                                                    screen: 'ChecklistTab',
                                                    params: { statusFilter: 'Overdue' },
                                                });
                                                props.navigation.closeDrawer();
                                            }}
                                        >
                                            <Text style={styles.subText}>Overdue Checklist</Text>
                                        </TouchableOpacity>
                                    )}
                                    <TouchableOpacity
                                        style={styles.subItem}
                                        onPress={() => {
                                            props.navigation.navigate('Tabs', { // Changed to ChecklistTab
                                                screen: 'ChecklistTab',
                                                params: { statusFilter: 'Completed' },
                                            });
                                            props.navigation.closeDrawer();
                                        }}
                                    >
                                        <Text style={styles.subText}>Completed Checklist</Text>
                                    </TouchableOpacity>
                                </View>
                            )}

                            {/* Reports (Approver only) */}


                            {/* Notifications & Settings */}
                            <TouchableOpacity style={styles.navItem} onPress={() => {
                                navigation.navigate("Notifications");
                                props.navigation.closeDrawer();
                            }}>
                                <SvgXml xml={Notification_icon} width={24} height={24} color="#494456" />
                                <Text style={styles.navText}>Notifications</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.navItem} onPress={() => {
                                props.navigation.navigate('Tabs', { screen: 'SettingsTab' });
                                props.navigation.closeDrawer();
                            }}>
                                <SvgXml xml={Setting_icon} width={22} height={22} color="#494456" />
                                <Text style={styles.navText}>Settings</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.navItem} onPress={() => {
                                navigation.navigate("HelpCenter");
                                props.navigation.closeDrawer();
                            }}>
                                <SvgXml xml={Help_support_icon} width={22} height={22} color="#494456" />
                                <Text style={styles.navText}>Help / Supports</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        // ─── ADMIN & APPROVER DUMMY MENU ───
                        <View style={{ padding: 10 }}>
                            <Text style={{ color: '#494456', fontSize: 14, fontStyle: 'italic' }}>
                                No features available for {userRole || 'this'} role yet.
                            </Text>
                        </View>
                    )}
                </View>
            </DrawerContentScrollView>

            {/* Logout Trigger Button */}
            <TouchableOpacity style={styles.logoutContainer} onPress={() => setIsModalVisible(true)}>
                <SvgXml xml={Loguot_icon} width={22} height={22} />
                <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>

            {/* --- LOGOUT MODAL --- */}
            <Modal
                transparent={true}
                visible={isModalVisible}
                animationType="fade"
                onRequestClose={() => setIsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.handleBar} />
                        <Text style={styles.modalTitle}>Logout?</Text>
                        <Text style={styles.modalSubTitle}>Are you sure you want to logout?</Text>
                        <View style={styles.modalButtons}>
                            <TouchableOpacity style={styles.cancelButton} onPress={() => setIsModalVisible(false)}>
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.confirmLogoutButton}
                                onPress={async () => {
                                    setIsModalVisible(false);
                                    try {
                                        // Invalidate the FCM token on logout to prevent cross-user notifications
                                        await messaging().deleteToken();
                                    } catch (e) {
                                        console.error("Error clearing FCM token:", e);
                                    }
                                    // Redux Action ट्रिगर करके सब साफ़ करें, App.tsx खुद लॉगिन स्क्रीन पर ले जाएगा
                                    dispatch(logoutSuccess());
                                }}
                            >
                                <Text style={styles.confirmLogoutText}>Logout</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    header: { backgroundColor: '#3F00B5', padding: 30, flexDirection: 'row', alignItems: 'center' },
    avatarContainer: { width: 50, height: 50, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
    avatarText: { color: '#FFFFFF', fontSize: 24, fontFamily: 'Inter_18pt-SemiBold' },
    userName: { color: '#FFFFFF', fontSize: 18, fontFamily: 'Arimo-Bold' },
    userRole: { color: '#C7C7C7', fontSize: 12, fontFamily: 'Arimo-Regular' },
    navContainer: { padding: 20 },
    sectionLabel: { color: '#9CA3AF', fontSize: 12, fontFamily: 'Arimo-Bold', marginBottom: 20 },
    navItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 35 },
    navText: { flex: 1, marginLeft: 15, fontSize: 14, color: '#494456', fontFamily: 'Arimo-Regular' },
    arrow: { marginLeft: 10 },
    subMenu: { marginLeft: 40, marginBottom: 15 },
    subItem: { paddingVertical: 10 },
    subText: { color: '#4B5563', fontSize: 14, fontFamily: 'Arimo-Regular' },
    logoutContainer: { padding: 20, borderTopWidth: 1, borderTopColor: '#F0F0F0', alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
    logoutText: { color: '#DC2626', fontFamily: 'Arimo-Bold', fontSize: 16, marginLeft: 10 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
    modalContent: { backgroundColor: 'white', width: '100%', borderRadius: 24, padding: 24, alignItems: 'center' },
    handleBar: { width: 40, height: 4, backgroundColor: '#E0E0E0', borderRadius: 2, marginBottom: 20 },
    modalTitle: { fontSize: 23, color: '#171717', fontFamily: 'Arimo-Bold', marginBottom: 10 },
    modalSubTitle: { fontSize: 16, color: '#000000', textAlign: 'center', marginBottom: 30, fontFamily: 'Arimo-Regular' },
    modalButtons: { flexDirection: 'row', width: '100%', justifyContent: 'space-between' },
    cancelButton: { flex: 1, backgroundColor: '#F2EFFF', paddingVertical: 14, borderRadius: 25, marginRight: 10, alignItems: 'center' },
    cancelButtonText: { color: '#374151', fontFamily: 'Arimo-Regular', fontSize: 16 },
    confirmLogoutButton: { flex: 1, backgroundColor: '#DC2626', paddingVertical: 14, borderRadius: 25, marginLeft: 10, alignItems: 'center' },
    confirmLogoutText: { color: '#FFFFFF', fontSize: 16, fontFamily: 'Arimo-Bold' },
});

export default MyDrawerContent;