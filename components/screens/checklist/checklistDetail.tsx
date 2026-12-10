import React from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { back_icon } from '../../../assets/svg';
import { useNavigation } from '@react-navigation/native';
// --- SVGs ---
const plantIcon = `<svg width="14" height="13" viewBox="0 0 14 13" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M13.035 1.56C12.8979 1.50248 12.7467 1.48746 12.6009 1.51688C12.4551 1.5463 12.3216 1.6188 12.2175 1.725L10.5 3.4425V2.25C10.5 1.95 10.32 1.6725 10.035 1.56C9.89788 1.50248 9.74665 1.48746 9.6009 1.51688C9.45514 1.5463 9.32158 1.6188 9.2175 1.725L7.5 3.4425V2.25C7.5 1.95 7.32 1.6725 7.035 1.56C6.89788 1.50248 6.74665 1.48746 6.6009 1.51688C6.45514 1.5463 6.32158 1.6188 6.2175 1.725L4.5 3.4425V0.75C4.5 0.3375 4.1625 0 3.75 0H0.75C0.3375 0 0 0.3375 0 0.75V12C0 12.4125 0.3375 12.75 0.75 12.75H12.75C13.1625 12.75 13.5 12.4125 13.5 12V2.25C13.5 1.95 13.32 1.6725 13.035 1.56ZM4.5 10.125H3V7.875H4.5V10.125ZM7.5 10.125H6V7.875H7.5V10.125ZM10.5 10.125H9V7.875H10.5V10.125Z" fill="#3C00C6"/>
</svg>
`;
const deptIcon = `<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M6 0H9C9.39782 0 9.77935 0.158035 10.0607 0.43934C10.342 0.720644 10.5 1.10218 10.5 1.5V3H13.5C13.8978 3 14.2794 3.15804 14.5607 3.43934C14.842 3.72064 15 4.10218 15 4.5V12.75C15 13.1478 14.842 13.5294 14.5607 13.8107C14.2794 14.092 13.8978 14.25 13.5 14.25H1.5C1.10218 14.25 0.720644 14.092 0.43934 13.8107C0.158035 13.5294 0 13.1478 0 12.75V4.5C0 3.6675 0.6675 3 1.5 3H4.5V1.5C4.5 0.6675 5.1675 0 6 0ZM9 3V1.5H6V3H9Z" fill="#3C00C6"/>
</svg>
`;
const categoryIcon = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M5.56875 7.10635L8.3625 2.5501C8.4375 2.4251 8.53125 2.33435 8.64375 2.27785C8.75625 2.22135 8.875 2.19335 9 2.19385C9.125 2.19435 9.24375 2.2226 9.35625 2.2786C9.46875 2.3346 9.5625 2.4251 9.6375 2.5501L12.4313 7.10635C12.5063 7.23135 12.5438 7.3626 12.5438 7.5001C12.5438 7.6376 12.5125 7.7626 12.45 7.8751C12.3875 7.9876 12.3 8.07835 12.1875 8.14735C12.075 8.21635 11.9438 8.2506 11.7938 8.2501H6.20625C6.05625 8.2501 5.925 8.21585 5.8125 8.14735C5.7 8.07885 5.6125 7.9881 5.55 7.8751C5.4875 7.7621 5.45625 7.6371 5.45625 7.5001C5.45625 7.3631 5.49375 7.23185 5.56875 7.10635ZM13.125 16.5001C12.1875 16.5001 11.3907 16.1721 10.7347 15.5161C10.0787 14.8601 9.7505 14.0631 9.75 13.1251C9.7495 12.1871 10.0777 11.3904 10.7347 10.7349C11.3917 10.0794 12.1885 9.7511 13.125 9.7501C14.0615 9.7491 14.8585 10.0774 15.516 10.7349C16.1735 11.3924 16.5015 12.1891 16.5 13.1251C16.4985 14.0611 16.1705 14.8581 15.516 15.5161C14.8615 16.1741 14.0645 16.5021 13.125 16.5001ZM2.25 15.3751V10.8751C2.25 10.6626 2.322 10.4846 2.466 10.3411C2.61 10.1976 2.788 10.1256 3 10.1251H7.5C7.7125 10.1251 7.89075 10.1971 8.03475 10.3411C8.17875 10.4851 8.2505 10.6631 8.25 10.8751V15.3751C8.25 15.5876 8.178 15.7659 8.034 15.9099C7.89 16.0539 7.712 16.1256 7.5 16.1251H3C2.7875 16.1251 2.6095 16.0531 2.466 15.9091C2.3225 15.7651 2.2505 15.5871 2.25 15.3751Z" fill="#3C00C6"/>
</svg>
`;
const freqIcon = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M15 6.7501C15.1837 6.75013 15.361 6.81757 15.4983 6.93964C15.6356 7.06171 15.7233 7.22991 15.7448 7.41235L15.75 7.5001V11.2501C15.75 12.0198 15.4542 12.76 14.9237 13.3177C14.3932 13.8754 13.6687 14.2079 12.9 14.2464L12.75 14.2501H6.08025L6.06525 14.5614L6.03975 14.9506C6.0195 15.2101 5.77575 15.3684 5.5665 15.2581L5.337 15.1351L5.067 14.9829L4.9185 14.8951L4.596 14.6979L4.42425 14.5876L4.077 14.3551L3.9195 14.2449L3.63675 14.0401L3.4005 13.8601L3.30075 13.7821C3.12375 13.6411 3.132 13.3576 3.318 13.2106L3.528 13.0479L3.783 12.8589L4.083 12.6474L4.425 12.4186L4.7715 12.2004L5.0835 12.0136L5.35725 11.8599L5.5875 11.7361C5.79375 11.6289 6.01575 11.7631 6.036 12.0061L6.05475 12.2664L6.07275 12.5776L6.08025 12.7501H12.75C13.1284 12.7502 13.4929 12.6073 13.7704 12.35C14.0479 12.0927 14.2179 11.74 14.2463 11.3626L14.25 11.2501V7.5001C14.25 7.30119 14.329 7.11042 14.4697 6.96977C14.6103 6.82912 14.8011 6.7501 15 6.7501ZM12.4335 2.74135L12.663 2.8651L12.933 3.01735L13.0815 3.1051L13.404 3.30235L13.5758 3.4126L13.923 3.6451L14.0805 3.75535L14.3632 3.9601L14.5995 4.1401L14.6993 4.2181C14.8763 4.3591 14.868 4.6426 14.682 4.7896L14.472 4.95235L14.217 5.14135L13.917 5.35285L13.575 5.5816L13.2285 5.79985L12.9165 5.9866L12.6427 6.14035L12.4125 6.2641C12.2062 6.37135 11.9835 6.2371 11.964 5.9941L11.9452 5.73385L11.9272 5.4226L11.9198 5.2501H5.25C4.85218 5.2501 4.47064 5.40814 4.18934 5.68944C3.90804 5.97075 3.75 6.35228 3.75 6.7501V10.5001C3.75 10.699 3.67098 10.8898 3.53033 11.0304C3.38968 11.1711 3.19891 11.2501 3 11.2501C2.80109 11.2501 2.61032 11.1711 2.46967 11.0304C2.32902 10.8898 2.25 10.699 2.25 10.5001V6.7501C2.25 5.95445 2.56607 5.19139 3.12868 4.62878C3.69129 4.06617 4.45435 3.7501 5.25 3.7501H11.9198L11.9347 3.43885L11.9513 3.16885L11.9602 3.0496C11.9805 2.7901 12.2242 2.6311 12.4335 2.74135Z" fill="#3C00C6"/>
</svg>
`;

const ChecklistDetail = () => {
    const navigation = useNavigation()
    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <SvgXml xml={back_icon} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Checklist Detail</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* Main Info Card */}
                <View style={styles.card}>
                    <View style={styles.titleRow}>
                        <Text style={styles.mainTitle}>Daily Machine Inspection CNC-101</Text>
                        <View style={styles.pendingBadge}>
                            <Text style={styles.pendingText}>Pending</Text>
                        </View>
                    </View>
                    <Text style={styles.description}>
                        Comprehensive daily inspection checklist for CNC machine to ensure optimal performance and safety compliance.
                    </Text>

                    <View style={styles.divider} />

                    <DetailRow label="Checklist ID" value="#CHK200320260001" isBold={false} />
                    <DetailRow label="Created On" value="Feb 15, 2026 • 09:30 AM" isBold={false} />

                    <View style={styles.row}>
                        <Text style={styles.label}>Priority</Text>
                        <View style={styles.mediumBadge}>
                            <Text style={styles.mediumText}>Medium</Text>
                        </View>
                    </View>

                    <View style={styles.row}>
                        <Text style={styles.label}>Version</Text>
                        <View style={styles.versionBadge}>
                            <Text style={styles.versionText}>V 1.0</Text>
                        </View>
                    </View>
                </View>

                {/* Organization Context Card */}
                <View style={styles.card}>
                    <Text style={styles.sectionHeading}>Organization Context</Text>
                    <ContextRow icon={plantIcon} label="Plants/Location" value="XYZ Plants" />
                    <ContextRow icon={deptIcon} label="Department" value="Production" />
                    <ContextRow icon={categoryIcon} label="Category" value="Safety" />
                    <ContextRow icon={freqIcon} label="Frequency" value="Weekly" />
                </View>

                {/* Checklist Structure Card */}
                <View style={styles.card}>
                    <Text style={styles.sectionHeading}>Checklist Structure</Text>
                    <View style={styles.structureRow}>
                        <View style={styles.structureBox}>
                            <Text style={styles.boxNumber}>8</Text>
                            <Text style={styles.boxLabel}>Total Section</Text>
                        </View>
                        <View style={styles.structureBox}>
                            <Text style={styles.boxNumber}>32</Text>
                            <Text style={styles.boxLabel}>Questions Fields</Text>
                        </View>
                    </View>
                </View>

            </ScrollView>

            {/* Bottom Button */}
            <View style={styles.bottomContainer}>
                <TouchableOpacity style={styles.fillButton}>
                    <Text style={styles.fillButtonText}>Fill Now</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const DetailRow = ({ label, value, isBold }: any) => (
    <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.value, isBold && { fontWeight: 'bold' }]}>{value}</Text>
    </View>
);

const ContextRow = ({ icon, label, value }: any) => (
    <View style={styles.contextRow}>
        <View style={styles.contextLeft}>
            <View style={styles.iconBg}><SvgXml xml={icon} /></View>
            <Text style={styles.contextLabel}>{label}</Text>
        </View>
        <Text style={styles.contextValue}>{value}</Text>
    </View>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FB' },
    header: {
        backgroundColor: '#3C00C6',
        height: 80,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },
    headerTitle: { color: '#FFFFFF', fontSize: 18, fontFamily: 'Arimo-Bold' },
    backButton: { padding: 4 },
    scrollContent: { padding: 16, paddingBottom: 100 },
    card: {
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        elevation: 2,
    },
    titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    mainTitle: { fontSize: 16, fontFamily: 'Arimo-Bold', color: '#1E293B', flex: 0.8 },
    description: { fontSize: 12, color: '#6A7282', marginTop: 8, lineHeight: 18, fontFamily: 'Arimo-Regular' },
    divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 12 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    label: { fontSize: 12, color: '#6A7282', fontFamily: 'Arimo-Regular' },
    value: { fontSize: 12, color: '#6A7282', fontFamily: 'Arimo-Bold' },
    pendingBadge: { backgroundColor: '#FEF3C7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
    pendingText: { color: '#92400E', fontSize: 10, fontFamily: "Arimo-Regular" },
    mediumBadge: { backgroundColor: '#FFF2DC', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: '#FFE2C5' },
    mediumText: { color: '#F59E0B', fontSize: 10, fontFamily: 'Arimo-Regular' },
    versionBadge: { backgroundColor: '#3C00C61A', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: '#D8D4FF' },
    versionText: { color: '#3C00C6', fontSize: 10, fontWeight: 'bold' },
    sectionHeading: { fontSize: 16, fontFamily: 'Arimo-Bold', color: '#101828', marginBottom: 16 },
    contextRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
    contextLeft: { flexDirection: 'row', alignItems: 'center' },
    iconBg: { width: 30, height: 30, backgroundColor: '#F0EFFF', borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    contextLabel: { fontSize: 13, color: '#374151', fontFamily: 'Arimo-Regular' },
    contextValue: { fontSize: 13, color: '#374151', fontFamily: 'Arimo-Bold' },
    structureRow: { flexDirection: 'row', justifyContent: 'space-between' },
    structureBox: { flex: 0.48, backgroundColor: '#EBE3FF', borderRadius: 12, padding: 16 },
    boxNumber: { fontSize: 20, fontFamily: 'Arimo-Bold', color: '#191C1E' },
    boxLabel: { fontSize: 11, color: '#494456', marginTop: 4, fontFamily: 'Arimo-Regular' },
    bottomContainer: { position: 'absolute', bottom: 0, width: '100%', padding: 20, backgroundColor: 'white' },
    fillButton: { backgroundColor: '#FF6B35', height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center', width: '90%', alignSelf: 'center' },
    fillButtonText: { color: 'white', fontSize: 14, fontFamily: 'Arimo-Bold' },
});

export default ChecklistDetail;