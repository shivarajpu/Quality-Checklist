import React from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    Platform,
    StatusBar,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { back_icon } from '../../../assets/svg';
import { useNavigation } from '@react-navigation/native';

const TermsOfService = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();

    const sections = [
        {
            title: '1. Introduction',
            content: 'Welcome to FQM. By using our application, you agree to comply with and be bound by the following terms and conditions of use. Please review these terms carefully.',
        },
        {
            title: '2. User Eligibility',
            content: 'You must be at least 18 years of age or the age of majority in your jurisdiction to use this app. By using the app, you represent and warrant that you meet these requirements.',
        },
        {
            title: '3. User Accounts',
            content: 'When you create an account with us, you must provide accurate, complete, and current information. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account.',
        },
        {
            title: '4. Acceptable Use',
            content: 'You agree not to use the app for any unlawful purpose or any purpose prohibited under this clause. You agree not to use the app in any way that could damage the app or general business of FQM.',
        },
        {
            title: '5. Intellectual Property',
            content: 'The app and its original content, features, and functionality are and will remain the exclusive property of FQM and its licensors. Our trademarks and trade dress may not be used in connection with any product or service without the prior written consent.',
        },
        {
            title: '6. Limitation of Liability',
            content: 'In no event shall FQM, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses.',
        },
        {
            title: '7. Changes to Terms',
            content: 'We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material, we will try to provide at least 30 days notice prior to any new terms taking effect.',
        },
        {
            title: '8. Contact Us',
            content: 'If you have any questions about these Terms, please contact us at support@fqm-app.com.',
        },
    ];

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            <StatusBar barStyle="light-content" backgroundColor="#3C00C6" />
            
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top }]}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <SvgXml xml={back_icon} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Terms of Service</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={styles.lastUpdated}>Last updated: June 15, 2026</Text>
                
                {sections.map((section, index) => (
                    <View key={index} style={styles.section}>
                        <Text style={styles.sectionTitle}>{section.title}</Text>
                        <Text style={styles.sectionContent}>{section.content}</Text>
                    </View>
                ))}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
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
    lastUpdated: {
        fontSize: 14,
        color: '#64748B',
        fontFamily: 'Arimo-Regular',
        marginBottom: 24,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontFamily: 'Arimo-Bold',
        color: '#1E293B',
        marginBottom: 8,
    },
    sectionContent: {
        fontSize: 14,
        color: '#494456',
        lineHeight: 22,
        fontFamily: 'Arimo-Regular',
        textAlign: 'justify',
    },
});

export default TermsOfService;