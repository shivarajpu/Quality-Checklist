import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    TextInput,
    LayoutAnimation,
    Platform,
    UIManager,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { SafeAreaView  , useSafeAreaInsets} from 'react-native-safe-area-context';
import { back_icon, Chevron_Down, Chevron_Up } from '../../../assets/svg';
import { useNavigation } from '@react-navigation/native';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

// --- SVGs ---
const searchIcon = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M7.3269 12.6562C10.2699 12.6562 12.6558 10.2704 12.6558 7.32739C12.6558 4.38434 10.2699 1.99854 7.3269 1.99854C4.38386 1.99854 1.99805 4.38434 1.99805 7.32739C1.99805 10.2704 4.38386 12.6562 7.3269 12.6562Z" stroke="#6A7282" stroke-width="1.33221" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M13.9883 13.9883L11.124 11.124" stroke="#6A7282" stroke-width="1.33221" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
const checklist_icon = `<svg width="20" height="18" viewBox="0 0 20 18" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M2 18C1.45 18 0.979167 17.8042 0.5875 17.4125C0.195833 17.0208 0 16.55 0 16V2C0 1.45 0.195833 0.979167 0.5875 0.5875C0.979167 0.195833 1.45 0 2 0H18C18.55 0 19.0208 0.195833 19.4125 0.5875C19.8042 0.979167 20 1.45 20 2V16C20 16.55 19.8042 17.0208 19.4125 17.4125C19.0208 17.8042 18.55 18 18 18H2ZM3 14H8V12H3V14ZM12.55 12L17.5 7.05L16.075 5.625L12.55 9.175L11.125 7.75L9.725 9.175L12.55 12ZM3 10H8V8H3V10ZM3 6H8V4H3V6Z" fill="#4800B2"/>
</svg>
`;

const account_security = `<svg width="16" height="20" viewBox="0 0 16 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M8 20C5.68333 19.4167 3.77083 18.0875 2.2625 16.0125C0.754167 13.9375 0 11.6333 0 9.1V3L8 0L16 3V9.1C16 11.6333 15.2458 13.9375 13.7375 16.0125C12.2292 18.0875 10.3167 19.4167 8 20ZM8 17.9C9.61667 17.4 10.9667 16.4125 12.05 14.9375C13.1333 13.4625 13.7667 11.8167 13.95 10H8V2.125L2 4.375V9.1C2 9.28333 2 9.43333 2 9.55C2 9.66667 2.01667 9.81667 2.05 10H8V17.9Z" fill="#4800B2"/>
</svg>
`
const dangour_icon = `<svg width="22" height="19" viewBox="0 0 22 19" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M0 19L11 0L22 19H0ZM11 16C11.2833 16 11.5208 15.9042 11.7125 15.7125C11.9042 15.5208 12 15.2833 12 15C12 14.7167 11.9042 14.4792 11.7125 14.2875C11.5208 14.0958 11.2833 14 11 14C10.7167 14 10.4792 14.0958 10.2875 14.2875C10.0958 14.4792 10 14.7167 10 15C10 15.2833 10.0958 15.5208 10.2875 15.7125C10.4792 15.9042 10.7167 16 11 16ZM10 13H12V8H10V13Z" fill="#4800B2"/>
</svg>
`;
const rocketIcon = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M0.275 8.19442L4.475 3.99442C4.70833 3.76109 4.98333 3.59442 5.3 3.49442C5.61667 3.39442 5.94167 3.37775 6.275 3.44442L7.575 3.71942C6.675 4.78609 5.96667 5.75275 5.45 6.61942C4.93333 7.48609 4.43333 8.53609 3.95 9.76942L0.275 8.19442ZM5.4 10.4694C5.78333 9.26942 6.30417 8.13609 6.9625 7.06942C7.62083 6.00275 8.41667 5.00275 9.35 4.06942C10.8167 2.60275 12.4917 1.50692 14.375 0.781922C16.2583 0.0569215 18.0167 -0.163912 19.65 0.119421C19.9333 1.75275 19.7167 3.51109 19 5.39442C18.2833 7.27775 17.1917 8.95275 15.725 10.4194C14.8083 11.3361 13.8083 12.1319 12.725 12.8069C11.6417 13.4819 10.5 14.0111 9.3 14.3944L5.4 10.4694ZM12.3 7.46942C12.6833 7.85275 13.1542 8.04442 13.7125 8.04442C14.2708 8.04442 14.7417 7.85275 15.125 7.46942C15.5083 7.08609 15.7 6.61525 15.7 6.05692C15.7 5.49859 15.5083 5.02775 15.125 4.64442C14.7417 4.26109 14.2708 4.06942 13.7125 4.06942C13.1542 4.06942 12.6833 4.26109 12.3 4.64442C11.9167 5.02775 11.725 5.49859 11.725 6.05692C11.725 6.61525 11.9167 7.08609 12.3 7.46942ZM11.6 19.4944L10 15.8194C11.2333 15.3361 12.2875 14.8361 13.1625 14.3194C14.0375 13.8028 15.0083 13.0944 16.075 12.1944L16.325 13.4944C16.3917 13.8278 16.375 14.1569 16.275 14.4819C16.175 14.8069 16.0083 15.0861 15.775 15.3194L11.6 19.4944ZM1.875 13.6694C2.45833 13.0861 3.16667 12.7903 4 12.7819C4.83333 12.7736 5.54167 13.0611 6.125 13.6444C6.70833 14.2278 7 14.9361 7 15.7694C7 16.6028 6.70833 17.3111 6.125 17.8944C5.70833 18.3111 5.0125 18.6694 4.0375 18.9694C3.0625 19.2694 1.71667 19.5361 0 19.7694C0.233333 18.0528 0.5 16.7111 0.8 15.7444C1.1 14.7778 1.45833 14.0861 1.875 13.6694Z" fill="#4800B2"/>
</svg>
`;
const mailIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`;

// --- Static Data for Filtering ---
const TOPICS = [
    { id: 1, title: "Getting Started", desc: "Everything you need to set up your profile and start your first audit.", icon: rocketIcon },
    { id: 2, title: "Using Checklists", desc: "Master the creation, execution, and scheduling of QMS checklists.", icon: checklist_icon },
    { id: 3, title: "Account & Security", desc: "Manage your credentials, 2FA, and workspace permissions.", icon: account_security },
    { id: 4, title: "Reporting Issues", desc: "How to log non-conformities and track resolution status.", icon: dangour_icon },
];

const FAQS = [
    { id: 0, question: "How do I export a compliance report?", answer: "You can export reports from the 'Reports' tab by selecting the desired audit and clicking the 'Export' button." },
    { id: 1, question: "Can I use the app while offline?", answer: "Yes, you can perform audits offline. Data will sync automatically once you're back online." },
    { id: 2, question: "How to invite team members?", answer: "Go to Settings > Workspace > Team and click on 'Invite Member' to send an email invitation." },
];

const HelpCenter = () => {
     const insets = useSafeAreaInsets();
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
    const navigation = useNavigation()
    // --- Search Logic ---
    const filteredTopics = TOPICS.filter(topic =>
        topic.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredFaqs = FAQS.filter(faq =>
        faq.question.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const toggleFaq = (index: number) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpandedFaq(expandedFaq === index ? null : index);
    };

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            {/* Header */}
            <View  style={[styles.header ,{paddingTop: insets.top,}]}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <SvgXml xml={back_icon} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Help Center</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <SvgXml xml={searchIcon} style={styles.searchIcon} />
                    <TextInput
                        placeholder="Search help topic"
                        placeholderTextColor="#9CA3AF"
                        style={styles.searchInput}
                        value={searchQuery}
                        onChangeText={(text) => setSearchQuery(text)}
                    />
                </View>

                {/* Filtered Topic Cards */}
                {filteredTopics.length > 0 ? (
                    filteredTopics.map((topic) => (
                        <TopicCard
                            key={topic.id}
                            icon={topic.icon}
                            title={topic.title}
                            desc={topic.desc}
                        />
                    ))
                ) : (
                    <Text style={styles.noResultText}>No topics found.</Text>
                )}

                {/* FAQs Section */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>FAQs</Text>
                    <TouchableOpacity><Text style={styles.viewAll}>View All</Text></TouchableOpacity>
                </View>

                {/* Filtered FAQs */}
                {filteredFaqs.length > 0 ? (
                    filteredFaqs.map((faq) => (
                        <FaqItem
                            key={faq.id}
                            index={faq.id}
                            question={faq.question}
                            answer={faq.answer}
                            expanded={expandedFaq === faq.id}
                            onPress={() => toggleFaq(faq.id)}
                        />
                    ))
                ) : (
                    <Text style={styles.noResultText}>No FAQs found.</Text>
                )}

                {/* Support Footer Card */}
                <View style={styles.supportCard}>
                    <Text style={styles.supportTitle}>Still need help?</Text>
                    <Text style={styles.supportDesc}>
                        Our support engineers are available 24/7 for critical enterprise issues.
                    </Text>
                    <TouchableOpacity style={styles.emailBtn}>
                        <SvgXml xml={mailIcon} style={{ marginRight: 8 }} />
                        <Text style={styles.emailBtnText}>Email Us</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const TopicCard = ({ icon, title, desc }: any) => (
    <TouchableOpacity style={styles.topicCard}>
        <View style={styles.iconCircle}>
            <SvgXml xml={icon} />
        </View>
        <View style={styles.topicText}>
            <Text style={styles.topicTitle}>{title}</Text>
            <Text style={styles.topicDesc}>{desc}</Text>
        </View>
    </TouchableOpacity>
);

const FaqItem = ({ question, answer, expanded, onPress }: any) => (
    <TouchableOpacity style={styles.faqCard} onPress={onPress} activeOpacity={0.7}>
        <View style={styles.faqHeader}>
            <Text style={styles.faqQuestion}>{question}</Text>
            <View style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}>
                <SvgXml xml={Chevron_Up} />
            </View>
        </View>
        {expanded && (
            <Text style={styles.faqAnswer}>{answer}</Text>
        )}
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFF' },
    header: {
        backgroundColor: '#3C00C6',
        height: Platform.OS === 'ios' ? 100 : 80,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },
    headerTitle: { color: '#FFFFFF', fontSize: 20, fontFamily: 'Arimo-Bold' },
    backButton: { padding: 4 },
    scrollContent: { padding: 20 },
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
    searchIcon: { marginRight: 10 },
    searchInput: { flex: 1, fontSize: 14, color: '#191C1E', fontFamily: 'Arimo-Regular' },
    topicCard: {
        padding: 16,
        backgroundColor: '#FFFFFF',
        borderRadius: 15,
        shadowOpacity: 1,
        borderColor: '#F0F0F0',
        zIndex: 1,
        marginBottom: 12,
        shadowColor: "#CBC3D91A",
        borderWidth: 0.5
    },
    iconCircle: {
        width: 45,
        height: 45,
        borderRadius: 18,
        backgroundColor: '#E8DDFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    topicText: { flex: 1, marginTop: 15 },
    topicTitle: { fontSize: 18, fontFamily: 'Arimo-Bold', color: '#191C1E', marginBottom: 4 },
    topicDesc: { fontSize: 14, color: '#494456', lineHeight: 18, fontFamily: 'Arimo-Regular' },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 15,
    },
    sectionTitle: { fontSize: 16, fontFamily: 'Arimo-Bold', color: '#191C1E' },
    viewAll: { fontSize: 14, color: '#4800B2', fontFamily: 'Arimo-Bold' },
    faqCard: {
        backgroundColor: '#F5F7FA',
        borderRadius: 12,
        padding: 16,
        marginBottom: 10,
    },
    faqHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    faqQuestion: { fontSize: 16, fontFamily: 'Arimo-Bold', color: '#191C1E', flex: 1, marginRight: 10 },
    faqAnswer: { fontSize: 14, color: '#494456', lineHeight: 22, fontFamily: 'Arimo-Regular', marginTop: 10 },
    noResultText: { textAlign: 'center', color: '#999', marginVertical: 10, fontSize: 13 },
    supportCard: {
        backgroundColor: '#3C00C6',
        borderRadius: 20,
        padding: 24,
        marginTop: 30,
        alignItems: 'flex-start',
        marginBottom: 20,
    },
    supportTitle: { color: '#FFFFFF', fontSize: 24, fontFamily: 'Arimo-Bold', marginBottom: 8 },
    supportDesc: { color: '#D0BEFF', fontSize: 14, textAlign: 'left', lineHeight: 18, marginBottom: 20, fontFamily: 'Arimo-Regular' },
    emailBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)',
        paddingVertical: 10,
        paddingHorizontal: 20,
        alignSelf: 'center',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    emailBtnText: { color: '#FFFFFF', fontSize: 16, fontFamily: 'Inter_18pt-SemiBold' },
});

export default HelpCenter;