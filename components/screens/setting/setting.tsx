import React, { useState, useEffect } from 'react';
import {
    StyleSheet, View, Text, TouchableOpacity, ScrollView,
    StatusBar, Dimensions, Image,
    Platform
} from 'react-native';
import { SafeAreaView  , useSafeAreaInsets} from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
const { width } = Dimensions.get('window');
import { Person_icon, Notify_icon, emailre_icon, Dark_mode_icon, help_center, term_services, Go_throw_link, left_chevron, Chevron_Down, Chevron_Up } from '../../../assets/svg';
import { useNavigation } from '@react-navigation/native';
import { apiService } from '../../../api/apiService';
import { useSelector } from 'react-redux';
import { RootState } from '@reduxjs/toolkit/query';
const CustomSwitch = ({ value, onValueChange }: { value: boolean, onValueChange: (val: boolean) => void }) => {
    return (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => onValueChange(!value)}
            style={[
                customSwitchStyles.switchContainer,
                { backgroundColor: value ? '#34C759' : '#D1D1D1' }
            ]}
        >
            <View style={[
                customSwitchStyles.circle,
                { alignSelf: value ? 'flex-end' : 'flex-start' }
            ]} />
        </TouchableOpacity>
    );
};

const customSwitchStyles = StyleSheet.create({
    switchContainer: {
        width: 46,
        height: 24,
        borderRadius: 15,
        padding: 2,
        justifyContent: 'center',
    },
    circle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: 'white',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1,
    }
});

const SettingsScreen = ({ navigation }: any) => {
    const insets = useSafeAreaInsets();
    const [pushEnabled, setPushEnabled] = useState(true);
    const [emailEnabled, setEmailEnabled] = useState(true);
    const navigations = useNavigation()

    const [loading, setLoading] = useState(true);
    const [ProfileData, setProfileData] = useState<any>(null);
    const { token: token, id: id } = useSelector((state: RootState) => state.auth);

    useEffect(() => {
        fetchProfileData()
    }, [])

    const fetchProfileData = async () => {
        setLoading(true);
        try {

            const resJson = await apiService.get('/settings/profile', token);

            if (resJson.success) {
                setProfileData(resJson?.data);
                console.log("it is the our profile data", ProfileData)
            } else {
                console.error("API Error Message:", resJson.message);
            }
        } catch (error) {
            console.error("Fetch Dashboard Error:", error);
        } finally {
            setLoading(false);
        }
    };


    const SettingItem = ({ icon, title, value, hasArrow = true, isSwitch = false, switchVal, onSwitchChange }: any) => (
        <TouchableOpacity
            style={styles.itemContainer}
            disabled={isSwitch} // यहाँ पहले से ही पूरे कंटेनर को डिसेबल किया हुआ है, जो कि सही है
            activeOpacity={0.7}
        >
            <View style={styles.itemLeft}>
                <View style={styles.iconBg}>
                    <SvgXml xml={icon} />
                </View>
                <Text style={styles.itemTitle}>{title}</Text>
            </View>
            <View style={styles.itemRight}>
                {value && <SvgXml xml={value} />}
                {isSwitch ? (
                    <View pointerEvents="none">
                        <CustomSwitch
                            value={switchVal}
                            onValueChange={onSwitchChange}
                            disabled={true} // अगर आपके CustomSwitch के अंदर disabled हैंडल है, तो इसे भी रख लें
                        />
                    </View>
                ) : (
                    hasArrow && (
                        title === "Theme"
                            ? <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ fontSize: 13, fontFamily: "Arimo-Regular", marginRight: 10 }}>System Default</Text>
                                <SvgXml xml={Chevron_Up} width={12} height={12} />
                            </View>
                            : <SvgXml xml={left_chevron} />
                    )
                )}
            </View>
        </TouchableOpacity>
    );
    const SectionTitle = ({ title }: { title: string }) => (
        <Text style={styles.sectionTitle}>{title}</Text>
    );
    const handleOpenDrawer = () => {
        if (navigation?.openDrawer) {
            navigation.openDrawer();
        } else {
            console.warn("Drawer Navigator is not configured!");
            // Alternative: navigation.navigate('DrawerStack') 
        }
    };
    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            <StatusBar barStyle="light-content" backgroundColor="#3F00B5" />

            {/* Header */}
            <View style={[styles.header ,{paddingTop: insets.top,}]}>
                <TouchableOpacity onPress={handleOpenDrawer}>
                    <Text style={{ color: 'white', fontSize: 24  }}>☰</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Settings</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Profile Card */}
                <View style={styles.profileCard}>
                    <View style={styles.avatar}>
                        {ProfileData?.avatar ? (
                            <Image
                                source={{ uri: ProfileData.avatar }}
                                style={styles.avatarImage}
                                resizeMode="cover"
                            />
                        ) : (
                            <Text style={styles.avatarText}>
                                {ProfileData?.name ? ProfileData.name[0] : ''}
                            </Text>
                        )}
                    </View>
                    <View style={styles.profileInfo}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={styles.userName}>{ProfileData?.name}</Text>

                        </View>
                        <Text style={styles.userRole}>{ProfileData?.role[0]}</Text>
                        <Text style={styles.userEmail}>{ProfileData?.email}</Text>
                    </View>
                    <View style={styles.empBadge}>
                        <Text style={styles.empText}>{ProfileData?.employeeId}</Text>
                    </View>
                </View>

                {/* Account Settings */}
                <SectionTitle title="Account Settings" />
                <View style={styles.sectionCard}>
                    {/* <SettingItem icon={Person_icon} title="Personal Information" /> */}

                    <TouchableOpacity
                        style={styles.itemContainer}
                        activeOpacity={0.7}
                        onPress={() => navigations.navigate("PersonalInformation")}
                    >
                        <View style={styles.itemLeft}>
                            <View style={styles.iconBg}>
                                {/* <Text style={{ fontSize: 18 }}>{icon}</Text> */}
                                <SvgXml xml={Person_icon} />
                            </View>
                            <Text style={styles.itemTitle}>Personal Information</Text>
                        </View>
                        <View style={styles.itemRight}>
                            <SvgXml xml={left_chevron} />
                        </View>
                    </TouchableOpacity>

                </View>

                {/* Notification Settings */}
                {/* <SectionTitle title="Notification Settings" />
                <View style={styles.sectionCard}>
                    <SettingItem
                        icon={Notify_icon}
                        title="Push Notifications"
                        isSwitch={true} // यहाँ true रखें ताकि यह पता चले कि यह एक स्विच आइटम है
                        switchVal={ProfileData?.notificationPreferences?.inApp} // सीधे API का डेटा यहाँ पास करें
                        onSwitchChange={() => { }} // इसे खाली छोड़ दें क्योंकि यूजर इसे चेंज नहीं कर सकता
                    />
                    <View style={styles.separator} />
                    <SettingItem
                        icon={emailre_icon}
                        title="Email Alerts"
                        isSwitch={ProfileData?.notificationPreferences?.email}
                        switchVal={emailEnabled}
                        onSwitchChange={() => { }} // इसे खाली छोड़ दें क्योंकि यूजर इसे चेंज नहीं कर सकता
                    />
                </View> */}

                {/* App Preferences */}
                {/* <SectionTitle title="App Preferences" />
                <View style={styles.sectionCard}>
                    <SettingItem icon={Dark_mode_icon} title="Theme" value="System Default" />
                </View> */}

                {/* About & Support */}
                <SectionTitle title="About & Support" />
                <View style={styles.sectionCard}>
                    <TouchableOpacity
            style={styles.itemContainer}
            activeOpacity={0.7}
            onPress={() => navigations.navigate("HelpCenter")}
        >
            <View style={styles.itemLeft}>
                <View style={styles.iconBg}>
                    <SvgXml xml={help_center} />
                </View>
                <Text style={styles.itemTitle}>Help Center</Text>
            </View>
            <View style={styles.itemRight}>
                {Go_throw_link && <SvgXml xml={Go_throw_link} />}    
                
            </View>
        </TouchableOpacity>
                    
                    <View style={styles.separator} />

                     <TouchableOpacity
            style={styles.itemContainer}
            activeOpacity={0.7}
            onPress={() => navigations.navigate("TermsOfService")}
        >
            <View style={styles.itemLeft}>
                <View style={styles.iconBg}>
                    <SvgXml xml={term_services} />
                </View>
                <Text style={styles.itemTitle}>Terms of Service</Text>
            </View>
            <View style={styles.itemRight}>
                <SvgXml xml={left_chevron} />
               
            </View>
        </TouchableOpacity>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>


        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FE' },
    header: {
        backgroundColor: '#3F00B5',
        height:Platform.OS === 'ios' ? 100 : 80,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,

    },
    headerTitle: { color: '#FFFFFF', fontSize: 20, fontFamily: 'Arimo-Bold' },
    menuIcon: { color: 'white', fontSize: 28 },
    scrollContent: { padding: 20 },

    // Profile Card
    profileCard: {
        backgroundColor: '#EBE3FF',
        borderRadius: 15,
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 25,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#3C00C6',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: '#E8E0FF',
        overflow: 'hidden', // यह सुनिश्चित करेगा कि इमेज बॉर्डर के बाहर न जाए
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 50, // इमेज को भी गोल रखने के लिए
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: 32,
        fontFamily: "Arimo-Bold"
    },
    profileInfo: { flex: 1, marginLeft: 15 },
    userName: { fontSize: 16, fontFamily: 'Arimo-Bold', color: '#191C1E' },
    userRole: { fontSize: 13, color: '#494456', marginTop: 2 },
    userEmail: { fontSize: 13, color: '#494456', fontFamily: 'Arimo-Regular' },
    empBadge: { backgroundColor: '#F35B04', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, },
    empText: { color: '#FFFFFF', fontSize: 10, fontFamily: 'Arimo-Regular' },

    // Sections
    sectionTitle: { fontSize: 14, fontFamily: 'Arimo-Bold', color: '#494456', marginBottom: 10, marginTop: 5 },
    sectionCard: {
        backgroundColor: 'white',
        borderRadius: 15,
        paddingHorizontal: 15,
        marginBottom: 20,
        elevation: 1,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 5,
    },
    itemContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
    },
    itemLeft: { flexDirection: 'row', alignItems: 'center' },
    iconBg: {
        width: 35,
        height: 35,
        backgroundColor: '#F2F4F7',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    itemTitle: { marginLeft: 12, fontSize: 14, color: '#191C1E', fontFamily: 'Arimo-Regular' },
    itemRight: { flexDirection: 'row', alignItems: 'center' },
    valueText: { marginRight: 10, color: '#667085', fontSize: 13 },
    arrow: { color: '#D0D5DD', fontSize: 18 },
    separator: { height: 1, backgroundColor: '#F2F4F7', width: '100%' },

    // Bottom Tab
    bottomTab: {
        position: 'absolute',
        bottom: 0,
        width: width,
        height: 80,
        backgroundColor: 'white',
        flexDirection: 'row',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        justifyContent: 'space-around',
        alignItems: 'center',
        elevation: 20,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    tabItem: { alignItems: 'center', justifyContent: 'center' },
    tabIcon: { fontSize: 20, color: '#98A2B3' },
    tabLabel: { fontSize: 11, color: '#98A2B3', marginTop: 4 },
    activeTabBg: { backgroundColor: '#F2EFFF', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, alignItems: 'center' },
});

export default SettingsScreen;