import React, { useEffect, useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Image,
    Platform
} from 'react-native';
import { SafeAreaView ,useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { back_icon } from '../../../assets/svg';
import { useNavigation } from '@react-navigation/native';
import { apiService } from '../../../api/apiService';
import { useSelector } from 'react-redux';
import { RootState } from '@reduxjs/toolkit/query';
// SVGs
const editIcon = `<svg width="25" height="25" viewBox="0 0 25 25" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect x="1" y="1" width="22.5" height="22.5" rx="11" fill="#3C00C6"/>
<rect x="1" y="1" width="22.5" height="22.5" rx="11" stroke="white" stroke-width="2"/>
<path d="M8.16667 16.3333H8.99792L14.7 10.6312L13.8688 9.8L8.16667 15.5021V16.3333ZM7 17.5V15.0208L14.7 7.33542C14.8167 7.22847 14.9455 7.14583 15.0865 7.0875C15.2274 7.02917 15.3757 7 15.5312 7C15.6868 7 15.8375 7.02917 15.9833 7.0875C16.1292 7.14583 16.2556 7.23333 16.3625 7.35L17.1646 8.16667C17.2812 8.27361 17.3663 8.4 17.4198 8.54583C17.4733 8.69167 17.5 8.8375 17.5 8.98333C17.5 9.13889 17.4733 9.28715 17.4198 9.42812C17.3663 9.5691 17.2812 9.69792 17.1646 9.81458L9.47917 17.5H7ZM16.3333 8.98333L15.5167 8.16667L16.3333 8.98333ZM14.2771 10.2229L13.8688 9.8L14.7 10.6312L14.2771 10.2229Z" fill="white"/>
</svg>
`;
const lockIcon = `<svg width="12" height="16" viewBox="0 0 12 16" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M1.5 15.75C1.0875 15.75 0.734375 15.6031 0.440625 15.3094C0.146875 15.0156 0 14.6625 0 14.25V6.75C0 6.3375 0.146875 5.98438 0.440625 5.69063C0.734375 5.39688 1.0875 5.25 1.5 5.25H2.25V3.75C2.25 2.7125 2.61562 1.82812 3.34687 1.09687C4.07812 0.365625 4.9625 0 6 0C7.0375 0 7.92188 0.365625 8.65312 1.09687C9.38437 1.82812 9.75 2.7125 9.75 3.75V5.25H10.5C10.9125 5.25 11.2656 5.39688 11.5594 5.69063C11.8531 5.98438 12 6.3375 12 6.75V14.25C12 14.6625 11.8531 15.0156 11.5594 15.3094C11.2656 15.6031 10.9125 15.75 10.5 15.75H1.5ZM1.5 14.25H10.5V6.75H1.5V14.25ZM6 12C6.4125 12 6.76562 11.8531 7.05937 11.5594C7.35312 11.2656 7.5 10.9125 7.5 10.5C7.5 10.0875 7.35312 9.73438 7.05937 9.44063C6.76562 9.14688 6.4125 9 6 9C5.5875 9 5.23438 9.14688 4.94063 9.44063C4.64688 9.73438 4.5 10.0875 4.5 10.5C4.5 10.9125 4.64688 11.2656 4.94063 11.5594C5.23438 11.8531 5.5875 12 6 12ZM3.75 5.25H8.25V3.75C8.25 3.125 8.03125 2.59375 7.59375 2.15625C7.15625 1.71875 6.625 1.5 6 1.5C5.375 1.5 4.84375 1.71875 4.40625 2.15625C3.96875 2.59375 3.75 3.125 3.75 3.75V5.25ZM1.5 14.25V6.75V14.25Z" fill="#3C00C6"/>
</svg>
`;
const infoIcon = `<svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M4.5 7.5H5.5V4.5H4.5V7.5ZM5 3.5C5.14167 3.5 5.26042 3.45208 5.35625 3.35625C5.45208 3.26042 5.5 3.14167 5.5 3C5.5 2.85833 5.45208 2.73958 5.35625 2.64375C5.26042 2.54792 5.14167 2.5 5 2.5C4.85833 2.5 4.73958 2.54792 4.64375 2.64375C4.54792 2.73958 4.5 2.85833 4.5 3C4.5 3.14167 4.54792 3.26042 4.64375 3.35625C4.73958 3.45208 4.85833 3.5 5 3.5ZM5 10C4.30833 10 3.65833 9.86875 3.05 9.60625C2.44167 9.34375 1.9125 8.9875 1.4625 8.5375C1.0125 8.0875 0.65625 7.55833 0.39375 6.95C0.13125 6.34167 0 5.69167 0 5C0 4.30833 0.13125 3.65833 0.39375 3.05C0.65625 2.44167 1.0125 1.9125 1.4625 1.4625C1.9125 1.0125 2.44167 0.65625 3.05 0.39375C3.65833 0.13125 4.30833 0 5 0C5.69167 0 6.34167 0.13125 6.95 0.39375C7.55833 0.65625 8.0875 1.0125 8.5375 1.4625C8.9875 1.9125 9.34375 2.44167 9.60625 3.05C9.86875 3.65833 10 4.30833 10 5C10 5.69167 9.86875 6.34167 9.60625 6.95C9.34375 7.55833 8.9875 8.0875 8.5375 8.5375C8.0875 8.9875 7.55833 9.34375 6.95 9.60625C6.34167 9.86875 5.69167 10 5 10ZM5 9C6.11667 9 7.0625 8.6125 7.8375 7.8375C8.6125 7.0625 9 6.11667 9 5C9 3.88333 8.6125 2.9375 7.8375 2.1625C7.0625 1.3875 6.11667 1 5 1C3.88333 1 2.9375 1.3875 2.1625 2.1625C1.3875 2.9375 1 3.88333 1 5C1 6.11667 1.3875 7.0625 2.1625 7.8375C2.9375 8.6125 3.88333 9 5 9Z" fill="#494456" fill-opacity="0.6"/>
</svg>
`;


const PersonalInformation = () => {
    const insets = useSafeAreaInsets();
    const [loading, setLoading] = useState(true);
    const [ProfileData, setProfileData] = useState<any>(null);

    const navigation = useNavigation()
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
    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            {/* Header */}
            <View style={[styles.header ,{paddingTop: insets.top,}]}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <SvgXml xml={back_icon} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Personal Information</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Profile Section */}
                <View style={styles.profileContainer}>
                    <View style={styles.avatarWrapper}>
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
                        {/* <TouchableOpacity style={styles.editBadge}>
                            <SvgXml xml={editIcon} />
                        </TouchableOpacity> */}
                    </View>
                    <Text style={styles.userName}>{ProfileData?.name}</Text>
                    <Text style={styles.empId}>EMP ID: {ProfileData?.employeeId}</Text>
                </View>

                {/* Basic Info Card */}
                <View style={styles.card}>
                    <LabelInput label="Full Name" value={ProfileData?.name} />
                    <LabelInput label="Email Address" value={ProfileData?.email} />
                </View>

                {/* Work Info Card */}
                <View style={styles.card}>
                    <LabelInput label="Company" value={ProfileData?.company?.companyName} />

                    <View style={styles.row}>
                        <View style={{ flex: 1, marginRight: 10 }}>
                            <LabelInput label="Plant" value={ProfileData?.plant ? ` ${ProfileData.plant.plantCode} - ${ProfileData.plant.plantName}` : ''} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Department</Text>
                                <TextInput
                                    style={[styles.inputBox, { height: 'auto', minHeight: 48, paddingTop: 14, paddingBottom: 14 }]}
                                    value={
                                        Array.isArray(ProfileData?.department)
                                            ? ProfileData.department.map((dept: any) => dept.departmentName).join(', ')
                                            : ''
                                    } editable={false} multiline />
                            </View>
                        </View>
                    </View>

                    {/* Read Only Role Field */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Role</Text>
                        <View style={[styles.inputBox, styles.readOnlyInput]}>
                            <Text style={styles.roleText}>{ProfileData?.role[0]}</Text>
                            <SvgXml xml={lockIcon} />
                        </View>
                    </View>

                    <View style={styles.infoRow}>
                        <SvgXml xml={infoIcon} />
                        <Text style={styles.infoText}>Read-only field. Contact administrator to change.</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const LabelInput = ({ label, value }: { label: string; value: string }) => (
    <View style={styles.inputGroup}>
        <Text style={styles.label}>{label}</Text>
        <TextInput style={styles.inputBox} value={value} editable={false} />
    </View>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    header: {
        backgroundColor: '#3C00C6',
        height:Platform.OS === 'ios' ? 100 : 80,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },
    headerTitle: { color: '#FFFFFF', fontSize: 20, fontFamily: 'Arimo-Bold' },
    backButton: { padding: 4 },
    scrollContent: { paddingHorizontal: 16, paddingBottom: 30 },
    profileContainer: { alignItems: 'center', marginTop: 24, marginBottom: 20 },
    avatarWrapper: { position: 'relative', marginBottom: 12 },


    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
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
    editBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#3C00C6',
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'white',
    },
    userName: { fontSize: 20, fontFamily: 'Arimo-Bold', color: '#0A172A' },
    empId: { fontSize: 12, color: '#3C00C6', fontFamily: 'Arimo-Regular', marginTop: 4, },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        // Shadow for iOS
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        // Shadow for Android
        elevation: 3,
    },
    inputGroup: { marginBottom: 16 },
    label: { fontSize: 12, color: '#64748B', marginBottom: 8, fontFamily: 'Arimo-Bold' },
    inputBox: {
        height: 48,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 10,
        paddingHorizontal: 16,
        color: '#191C1E',
        fontFamily: 'Arimo-Regular',
        fontSize: 14,
        backgroundColor: '#FFF',
        justifyContent: 'center',
    },
    row: { flexDirection: 'row', justifyContent: 'space-between', },
    readOnlyInput: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderColor: '#F0EFFF',
    },
    roleText: { color: '#3C00C6', fontFamily: 'Arimo-Bold' },
    infoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: -4 },
    infoText: { fontSize: 10, color: '#49445699', marginLeft: 6, fontFamily: 'Arimo-Regular' },
});

export default PersonalInformation;