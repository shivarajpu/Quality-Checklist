import React, { useState, useEffect } from 'react';
import {
    StyleSheet, View, Text, TouchableOpacity, ScrollView,
    Dimensions, StatusBar, ActivityIndicator, TextInput, Modal, Pressable, Image,
    Platform, KeyboardAvoidingView
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { back_icon, Camera_icon, Download_icon, Calendara_icon, Chevron_Up, Chevron_Down } from '../../../assets/svg';
import { useNavigation, useRoute } from '@react-navigation/native';
import { apiService } from '../../../api/apiService';
import { useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';

const { width } = Dimensions.get('window');

// SVGs from viewChecklist.tsx
const calendarIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3C00C6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
const cameraIcon = `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#3C00C6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
const checkCircle = `<svg width="45" height="45" viewBox="0 0 24 24" fill="none" stroke="#00ff40" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
const xCircle = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect width="24" height="24" rx="12" fill="#DC2626"/>
<path d="M10.2477 8.15744C10.7374 7.46615 11.2728 7 12 7C12.7271 7 13.2625 7.46667 13.7523 8.15744C14.2384 8.84359 14.7538 9.85897 15.4138 11.1585L15.6138 11.5528C16.1599 12.6287 16.5902 13.4759 16.8158 14.1559C17.0456 14.8472 17.0979 15.4646 16.7538 16.0138C16.4102 16.5605 15.8302 16.7887 15.1025 16.8954C14.3856 17 13.4246 17 12.202 17H11.7979C10.5754 17 9.61435 17 8.89743 16.8954C8.16975 16.7887 7.58975 16.5605 7.24617 16.0133C6.90207 15.4646 6.95437 14.8472 7.18463 14.1559C7.41027 13.4764 7.84001 12.6287 8.38667 11.5528L8.58667 11.159C9.24615 9.85897 9.7605 8.84359 10.2477 8.15744ZM12.3846 10.2051C12.3846 10.1031 12.3441 10.0053 12.2719 9.93316C12.1998 9.86103 12.102 9.82051 12 9.82051C11.898 9.82051 11.8001 9.86103 11.728 9.93316C11.6559 10.0053 11.6154 10.1031 11.6154 10.2051V13.0256C11.6154 13.1276 11.6559 13.2255 11.728 13.2976C11.8001 13.3697 11.898 13.4103 12 13.4103C12.102 13.4103 12.1998 13.3697 12.2719 13.2976C12.3441 13.2255 12.3846 13.1276 12.3846 13.0256V10.2051ZM12.3846 14.4344C12.3846 14.3324 12.3441 14.2345 12.2719 14.1624C12.1998 14.0903 12.102 14.0497 12 14.0497C11.898 14.0497 11.8001 14.0903 11.728 14.1624C11.6559 14.2345 11.6154 14.3324 11.6154 14.4344V14.6908C11.6154 14.7928 11.6559 14.8906 11.728 14.9627C11.8001 15.0349 11.898 15.0754 12 15.0754C12.102 15.0754 12.1998 15.0349 12.2719 14.9627C12.3441 14.8906 12.3846 14.7928 12.3846 14.6908V14.4344Z" fill="white"/>
</svg>`;
const clockIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect width="24" height="24" rx="12" fill="#FEF3C7"/>
<path d="M10.501 7.00049C10.7459 7.00052 10.9823 7.09044 11.1653 7.2532C11.3484 7.41596 11.4653 7.64024 11.494 7.88349L11.501 8.00049V12.5865L14.208 15.2935C14.3873 15.4734 14.4914 15.7149 14.4992 15.9689C14.507 16.2228 14.4178 16.4702 14.2497 16.6608C14.0817 16.8513 13.8474 16.9708 13.5945 16.9949C13.3416 17.019 13.089 16.9459 12.888 16.7905L12.794 16.7075L9.79398 13.7075C9.63856 13.5519 9.53874 13.3495 9.50998 13.1315L9.50098 13.0005V8.00049C9.50098 7.73527 9.60633 7.48092 9.79387 7.29338C9.98141 7.10585 10.2358 7.00049 10.501 7.00049Z" fill="#92400E"/>
</svg>`;
const chevronDown = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;
const redCrossCircle = `<svg width="45" height="45" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;

const ReviewChecklist = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const route = useRoute();
    const { id } = route.params as { id: string };

    const [loading, setLoading] = useState(true);
    const [reviewData, setReviewData] = useState<any>(null);
    const [answersLookup, setAnswersLookup] = useState<{ [key: string]: any }>({});
    const [isApprovalExpanded, setIsApprovalExpanded] = useState(true);
    const [activeSectionIndex, setActiveSectionIndex] = useState(0);
    const [isSectionExpanded, setIsSectionExpanded] = useState(true);
    const [showFeedbackView, setShowFeedbackView] = useState(false); // Logic to toggle screen UI
    const [feedbackText, setFeedbackText] = useState(''); // Store approver feedback input
    const [actionLoading, setActionLoading] = useState(false);
    const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);
    const [isErrorModalVisible, setIsErrorModalVisible] = useState(false);
    const [successTitle, setSuccessTitle] = useState('');
    const [lastActionStatus, setLastActionStatus] = useState<'Approved' | 'Rejected' | null>(null);
    const [errorMessage, setErrorMessage] = useState('');
    const token = useSelector((state: RootState) => state.auth.token);

    useEffect(() => {
        const fetchReviewDetails = async () => {
            if (!id || !token) return;
            setLoading(true);
            try {
                const response = await apiService.get(`/approver/submissions/${id}`, token);
                if (response.success) {
                    setReviewData(response.data);

                    const lookup: { [key: string]: any } = {};
                    response.data.answers?.forEach((ans: any) => {
                        lookup[ans.questionId] = ans.answer;
                        if (ans.evidence) {
                            const isImage = ans.evidence.split('?')[0].toLowerCase().match(/\.(jpeg|jpg|png|webp|gif)$/);
                            if (isImage) {
                                lookup[ans.questionId + '_image'] = ans.evidence;
                            } else {
                                lookup[ans.questionId + '_doc'] = ans.evidence;
                            }
                        }
                    });
                    setAnswersLookup(lookup);
                    setActiveSectionIndex(0);
                } else {
                    console.error("Fetch Error:", response.message);
                }
            } catch (error) {
                console.error("API Error:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchReviewDetails();
    }, [id, token]);

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#3F00B5" />
                <Text style={styles.loadingText}>Fetching details...</Text>
            </View>
        );
    }

    const isQuestionAnswered = (questionId: string): boolean => {
        return answersLookup.hasOwnProperty(questionId) && answersLookup[questionId] !== undefined && answersLookup[questionId] !== null && answersLookup[questionId] !== '';
    };

    const getSectionProgress = (section: any) => {
        const questions = section.questions;
        if (questions.length === 0) return 0;
        const answeredCount = questions.filter((q: any) => isQuestionAnswered(q._id)).length;
        return Math.round((answeredCount / questions.length) * 100);
    };

    const handleBackPress = () => {
        if (showFeedbackView) {
            setShowFeedbackView(false);
        } else {
            navigation.goBack();
        }
    };

    const handleAction = async (status: 'Approved' | 'Rejected') => {
        if (status === 'Rejected' && !feedbackText.trim()) {
            setErrorMessage('Please provide a remark for rejection.');
            setIsErrorModalVisible(true);
            return;
        }

        setActionLoading(true);
        setErrorMessage('');
        setLastActionStatus(null); // Reset before action

        try {
            const endpoint = `/approver/submissions/${id}/${status === 'Approved' ? 'approve' : 'reject'}`;
            const payload = { feedback: feedbackText };

            const response = await apiService.post(endpoint, payload, token);

            setLastActionStatus(status); // Set the status of the successful action
            if (response.success) {
                setSuccessTitle(status === 'Approved' ? "Checklist Approved" : "Checklist Rejected");
                setIsSuccessModalVisible(true);
            } else {
                setErrorMessage(response.message || `Failed to ${status.toLowerCase()} checklist`);
                setIsErrorModalVisible(true);
            }
        } catch (error: any) {
            console.error(`${status} Action Error:`, error);
            setErrorMessage(error.message || "An unexpected error occurred");
            setIsErrorModalVisible(true);
        } finally {
            setActionLoading(false);
        }
    };

    const DetailRow = ({ label, value }: { label: string, value: any }) => (
        <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{label}</Text>
            <Text style={styles.detailValue}>{value || "N/A"}</Text>
        </View>
    );

    const renderAnswerValue = (question: any) => {
        const primaryAnswer = answersLookup[question._id];
        const imageEvidence = answersLookup[question._id + '_image'];
        const docEvidence = answersLookup[question._id + '_doc'];
        const isExcelBasedDropdown = (question: any): boolean => {
            return !!(
                question?.meta?.optionSource === 'local' &&
                question?.meta?.excelKeyColumn &&
                Array.isArray(question?.meta?.excelRows) &&
                question.meta.excelRows.length > 0
            );
        };
        const hasPrimaryAnswer = primaryAnswer && primaryAnswer !== "N/A" && String(primaryAnswer).trim() !== "";
        const hasImageEvidence = imageEvidence && String(imageEvidence).trim() !== "";
        const hasDocEvidence = docEvidence && String(docEvidence).trim() !== "";

        // Case 1: Text Input with associated image/document evidence
        if (question.type === 'Text Input' && (question.meta?.allowImageUpload || question.meta?.allowDocumentUpload)) {
            return (
                <View>
                    <View style={styles.inputContainer}>
                        <TextInput style={styles.fieldInput} value={String(primaryAnswer || "N/A")} editable={false} multiline={true} />
                    </View>
                    {(hasImageEvidence || hasDocEvidence) && (
                        <View style={{ marginTop: 10 }}>
                            {hasImageEvidence ? (
                                <View style={styles.imagePreviewContainer}>
                                    <Image source={{ uri: String(imageEvidence) }} style={styles.imagePreview} resizeMode="cover" />
                                </View>
                            ) : (
                                <View style={styles.inputContainer}>
                                    <TextInput
                                        style={styles.fieldInput}
                                        value={String(docEvidence).split('?')[0].split('/').pop() || "Document"}
                                        editable={false}
                                        multiline={true}
                                    />
                                    <View style={styles.inputIcon}>
                                        <SvgXml xml={Download_icon} />
                                    </View>
                                </View>
                            )}
                        </View>
                    )}
                </View>
            );
        }

        // Case 2: Dedicated Media Questions (Image, Photo Capture, Document, File Upload)
        if (['Image', 'Photo Capture', 'Document', 'File Upload'].includes(question.type)) {
            if (hasPrimaryAnswer) {
                const isMediaAnImage = String(primaryAnswer).split('?')[0].toLowerCase().match(/\.(jpeg|jpg|png|webp|gif)$/);
                if (isMediaAnImage) {
                    return (
                        <View style={styles.imagePreviewContainer}>
                            <Image source={{ uri: String(primaryAnswer) }} style={styles.imagePreview} resizeMode="cover" />
                        </View>
                    );
                } else {
                    return (
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.fieldInput}
                                value={String(primaryAnswer).split('?')[0].split('/').pop() || "Document"}
                                editable={false}
                                multiline={true}
                            />
                            <View style={styles.inputIcon}><SvgXml xml={Download_icon} /></View>
                        </View>
                    );
                }
            } else {
                return <Text style={styles.noDataText}>No upload provided</Text>;
            }
        }

        switch (question.type) {
            case 'Checkbox':
                return (
                    <View style={styles.checkList}>
                        {question.options?.map((opt: string, oIdx: number) => {
                            const isSelected = Array.isArray(primaryAnswer) ? primaryAnswer.includes(opt) : String(primaryAnswer).includes(opt);
                            return (
                                <View key={oIdx} style={styles.checkRow}>
                                    <View style={[styles.checkbox, isSelected && styles.checkboxSelected]} />
                                    <Text style={[styles.checkText, isSelected && { fontWeight: 'bold' }]}>{opt}</Text>
                                </View>
                            );
                        })}
                    </View>
                );
            case 'Radio':
                return (
                    <View style={styles.radioList}>
                        {question.options?.map((opt: string, oIdx: number) => {
                            const isSelected = String(primaryAnswer) === String(opt);
                            return (
                                <View key={oIdx} style={styles.radioRow}>
                                    <View style={[styles.radio, isSelected && styles.radioSelected]} />
                                    <Text style={[styles.checkText, isSelected && { fontWeight: 'bold' }]}>{opt}</Text>
                                </View>
                            );
                        })}
                    </View>
                );
            case 'Date':
            case 'Dropdown':
                return (
                    <View style={styles.inputContainer}>
                        <View style={styles.answerCard}>
    <View style={styles.answerLabelRow}>
        <View style={styles.answerDot} />
        <Text style={styles.answerLabelText}>Answer</Text>
    </View>
    <Text style={styles.answerValueText}>
        {primaryAnswer ? String(primaryAnswer) : "No answer provided"}
    </Text>
</View>
                        {question.type === 'Dropdown' && isExcelBasedDropdown(question) ? null : (
                            <View style={styles.inputIcon}>
                                <SvgXml xml={question.type === 'Date' ? calendarIcon : chevronDown} />
                            </View>
                        )}

                    </View>
                );
            case 'Signature':
                return (
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={[styles.fieldInput, { fontFamily: 'MomoSignature', fontSize: 20, color: '#000' }]}
                            value={String(primaryAnswer || "N/A")}
                            editable={false}
                            multiline={true}
                        />
                    </View>
                );
            default:
                return (
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.fieldInput}
                            value={String(primaryAnswer || "N/A")}
                            editable={false}
                            multiline={true}
                        />
                    </View>
                );
        }
    };

    const currentSection = reviewData?.checklist?.sections[activeSectionIndex];

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            <StatusBar barStyle="light-content" backgroundColor="#3F00B5" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1 }}
            >
                {/* Common Header */}
                <View style={[styles.header, { paddingTop: insets.top, }]}>
                    <TouchableOpacity onPress={handleBackPress}>
                        <SvgXml xml={back_icon} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Review Checklist</Text>
                    <View style={{ width: 20 }} />
                </View>

                {/* Conditional Rendering based on review button click */}
                {!showFeedbackView ? (
                    <>
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
                            keyboardShouldPersistTaps="handled"
                        >
                            {/* Submission Info Header */}
                            <View style={styles.infoCard}>
                                <Text style={styles.infoTitle}>{reviewData?.checklist?.title || 'N/A'}</Text>
                                <Text style={styles.infoSub}>{reviewData?.checklist?.description || ''}</Text>
                                <View style={styles.metaRow}>
                                    <View style={styles.versionTag}>
                                        <Text style={styles.versionText}>V {reviewData?.checklist?.version ? `${parseFloat(reviewData.checklist.version).toFixed(1)}` : 'N/A'}</Text>
                                    </View>
                                    <Text style={styles.updatedText}>
                                        Submitted on: {reviewData?.createdAt ? new Date(reviewData.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '').replace(' at ', ' ').toLowerCase() : 'N/A'}
                                    </Text>
                                </View>
                                <View style={{ marginTop: 16 }}>
                                    <DetailRow label="Submission ID" value={reviewData?.submissionId} />
                                    <DetailRow label="Checklist ID" value={reviewData?.checklist?.checklistId} />
                                    <DetailRow label="Submitted By" value={reviewData?.submittedBy?.name} />
                                    <DetailRow label="Plant" value={reviewData?.plant ? `${reviewData.plant.plantCode} - ${reviewData.plant.plantName}` : 'N/A'} />
                                    <DetailRow label="Department" value={reviewData?.department?.departmentName} />
                                    <DetailRow label="Material" value={reviewData?.material?.materialName} />
                                    <DetailRow label="Frequency" value={reviewData?.frequency} />
                                    <DetailRow
                                        label="Date & Time"
                                        value={reviewData?.createdAt ? new Date(reviewData.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(',', '').replace(' at ', ' ').toLowerCase() : "N/A"}
                                    />
                                    <DetailRow label="Priority" value={reviewData?.priority} />

                                </View>
                            </View>


                            {/* Approval Hierarchy */}
                            <TouchableOpacity
                                style={[styles.dropdownContainer, isApprovalExpanded && styles.dropdownActive]}
                                onPress={() => setIsApprovalExpanded(!isApprovalExpanded)}
                            >
                                <Text style={styles.sectionTitleHeader}>Approval Hierarchy</Text>
                                <View style={{ transform: [{ rotate: isApprovalExpanded ? '180deg' : '0deg' }] }}>
                                    <SvgXml xml={chevronDown} />
                                </View>
                            </TouchableOpacity>

                            {isApprovalExpanded && (
                                <View style={styles.approvalList}>
                                    {reviewData?.approvals?.map((app: any, index: number) => (
                                        <ApprovalItem
                                            key={index}
                                            level={`L${app.levelNumber}`}
                                            status={app.status}
                                            approvers={app.approvers}
                                            date={app.actionDate ? new Date(app.actionDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '').replace(' at ', ' ').toLowerCase() : ""}
                                            feedback={app.feedback || "No feedback provided"}
                                            showLine={index < reviewData.approvals.length - 1}
                                        />
                                    ))}
                                </View>
                            )}

                            {/* Select Section Dropdown */}
                            <View style={styles.sectionCard}>
                                <Text style={styles.label}>Select Section</Text>
                                <TouchableOpacity
                                    style={styles.dropdown}
                                    onPress={() => setIsSectionExpanded(!isSectionExpanded)}
                                    activeOpacity={0.8}
                                >
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                        <Text style={styles.dropdownText} numberOfLines={1}>
                                            {currentSection
                                                ? `Section ${activeSectionIndex + 1}: ${currentSection.sectionName}`
                                                : 'Select a Section'}

                                            {currentSection && (
                                                <Text style={styles.sectionPercentText}>  {getSectionProgress(currentSection)}%</Text>
                                            )}
                                        </Text>
                                    </View>
                                    <SvgXml xml={isSectionExpanded ? Chevron_Down : Chevron_Up} height={12} width={12} />
                                </TouchableOpacity>
                                {isSectionExpanded && (
                                    <View style={styles.sectionOptionsContainer}>
                                        {reviewData?.checklist?.sections && reviewData.checklist.sections.length > 0 ? (
                                            reviewData.checklist.sections.map((section: any, index: number) => (
                                                <TouchableOpacity
                                                    key={section._id || index}
                                                    style={[
                                                        styles.dropdownOptionItem,
                                                        activeSectionIndex === index && styles.selectedSectionOption
                                                    ]}
                                                    onPress={() => setActiveSectionIndex(index)}
                                                >
                                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                                        <Text style={[styles.dropdownOptionText, { flex: 1 }]}>
                                                            Section {index + 1}: {section.sectionName || "Unnamed Section"}
                                                        </Text>
                                                        <Text style={styles.sectionPercentText}>{getSectionProgress(section)}%</Text>
                                                    </View>
                                                </TouchableOpacity>
                                            ))
                                        ) : (
                                            <Text style={{ textAlign: 'center', padding: 20, color: '#6A7282' }}>No sections available</Text>
                                        )}
                                    </View>
                                )}
                            </View>

                            <View style={styles.responseHeader}>
                                <Text style={styles.sectionTitleHeader}>Submitted Response</Text>
                                <Text style={styles.countText}>{currentSection?.questions?.length || 0} Questions</Text>
                            </View>

                            {/* Dynamic Form Cards for Active Section */}
                            {currentSection && (
                                <View key={currentSection._id} style={styles.formCard}>
                                    <Text style={styles.formSectionHeading}>{currentSection.sectionName}</Text>
                                    {currentSection.questions?.map((question: any, qIdx: number) => (
                                        <View key={question._id} style={styles.group}>
                                            <Text style={styles.fieldLabel}>
                                                {qIdx + 1}. {question.label} {question.required && <Text style={{ color: 'red' }}>*</Text>}
                                            </Text>
                                            <View>{renderAnswerValue(question)}</View>
                                            {reviewData?.answers?.find((a: any) => a.questionId === question._id)?.remark && (
                                                <Text style={styles.remarkText}>Note: {reviewData.answers.find((a: any) => a.questionId === question._id).remark}</Text>
                                            )}
                                        </View>
                                    ))}
                                </View>
                            )}
                            <View style={{ height: 40 }} />
                        </ScrollView>

                        {/* Fixed Bottom Footer for Checklist View */}
                        <View style={styles.footer}>
                            <TouchableOpacity style={styles.reviewBtn} onPress={() => setShowFeedbackView(true)}>
                                <Text style={styles.reviewText}>Review</Text>
                            </TouchableOpacity>
                        </View>
                    </>
                ) : (
                    <>
                        {/* Approver Feedback UI View (Replaced completely on review click) */}
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.feedbackScrollContent}
                            keyboardShouldPersistTaps="handled"
                        >
                            <View style={styles.feedbackContainerCard}>
                                <Text style={styles.feedbackMainTitle}>Approver Feedback</Text>
                                <Text style={styles.feedbackSubTitle}>Provide your feedback for your checklist</Text>
                                <Text style={styles.mandatoryText}>*Feedback is mandatory for rejected checklist</Text>

                                <TextInput
                                    style={styles.feedbackInput}
                                    placeholder="Enter your feedback here"
                                    placeholderTextColor="#98A2B3"
                                    multiline
                                    numberOfLines={6}
                                    textAlignVertical="top"
                                    value={feedbackText}
                                    onChangeText={setFeedbackText}
                                />
                            </View>
                        </ScrollView>

                        {/* Fixed Bottom Footer for Feedback (Reject / Approved split) */}
                        <View style={styles.feedbackFooter}>
                            <TouchableOpacity
                                style={[styles.actionButton, styles.rejectBtn, actionLoading && { opacity: 0.7 }]}
                                onPress={() => handleAction('Rejected')}
                                disabled={actionLoading}
                            >
                                {actionLoading ? <ActivityIndicator color="white" /> : <Text style={styles.actionBtnText}>Reject</Text>}
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.actionButton, styles.approveBtn, actionLoading && { opacity: 0.7 }]}
                                onPress={() => handleAction('Approved')}
                                disabled={actionLoading}
                            >
                                {actionLoading ? <ActivityIndicator color="white" /> : <Text style={styles.actionBtnText}>Approve</Text>}
                            </TouchableOpacity>
                        </View>
                    </>
                )}

                {/* Success Message Modal */}
                <Modal transparent visible={isSuccessModalVisible} animationType="fade">
                    <View style={styles.overlay}>
                        <View style={styles.saveModalContent}>
                            <View style={styles.saveIconWrapper}>
                                <SvgXml
                                    xml={lastActionStatus === 'Approved' ? checkCircle : redCrossCircle}
                                />
                            </View>
                            <Text style={styles.saveModalTitle}>{successTitle}</Text>
                            <Text style={styles.saveModalText}>
                                {lastActionStatus === 'Approved'
                                    ? "the checklist has been approved successfully"
                                    : "Checklist has been rejected and notification sent to the user"
                                }
                            </Text>

                            <View style={styles.saveModalButtons}>
                                <TouchableOpacity
                                    style={[styles.modalSaveBtnAction, {
                                        backgroundColor: lastActionStatus === 'Approved' ? '#16A34A' : '#DC2626',
                                        marginLeft: 0,
                                        width: '100%'
                                    }]}
                                    onPress={() => {
                                        setIsSuccessModalVisible(false);
                                        navigation.goBack();
                                    }}
                                >
                                    <Text style={styles.modalSaveBtnText}>Okay</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>

                {/* API Error Modal */}
                <Modal transparent visible={isErrorModalVisible} animationType="fade">
                    <View style={styles.overlay}>
                        <View style={styles.saveModalContent}>
                            <View style={styles.saveIconWrapper}>
                                <SvgXml
                                    xml={`<svg width="45" height="45" viewBox="0 0 24 24" fill="none" stroke="#F04438" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`}
                                />
                            </View>
                            <Text style={styles.saveModalTitle}>Remark Mandatory</Text>
                            <Text style={styles.saveModalText}>{errorMessage || "Something went wrong while processing your request."}</Text>

                            <View style={styles.saveModalButtons}>
                                <TouchableOpacity
                                    style={[styles.modalSaveBtnAction, { backgroundColor: '#F04438', marginLeft: 0, width: '100%' }]}
                                    onPress={() => {
                                        setIsErrorModalVisible(false);
                                        setErrorMessage('');
                                    }}
                                >
                                    <Text style={styles.modalSaveBtnText}>Okay</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const ApprovalItem = ({ level, status, approvers, date, feedback, showLine }: any) => {
    const isApproved = status === 'Approved';
    const isRejected = status === 'Rejected';
    const themeColor = isApproved ? '#3C00C6' : isRejected ? '#DC2626' : '#92400E';
    const bgColor = isApproved ? '#E6E2EFF2' : isRejected ? '#FFBEC1' : '#FEF3C7F2';

    return (
        <View style={styles.itemWrapper}>
            <View style={styles.itemRow}>
                <View style={[styles.statusBadge, { backgroundColor: bgColor }]}>
                    <SvgXml xml={isApproved ? checkCircle : isRejected ? xCircle : clockIcon} width={20} height={20} />
                    <Text style={[styles.badgeText, { color: themeColor }]}>{level}: {status}</Text>
                </View>
                {date && <Text style={styles.actionDate}>Actioned on: {date}</Text>}
            </View>
            <View style={styles.contentBody}>
                {showLine && <View style={styles.timelineLine} />}
                <View style={{ flex: 1 }}>
                    {approvers.map((approver: any, index: number) => (
                        <View key={index} style={[styles.userDetails, index > 0 && { marginTop: 8 }]}>
                            <Text style={styles.userName}>{approver.name}</Text>
                            <Text style={styles.userEmail}>{approver.email}</Text>
                        </View>
                    ))}
                    {feedback && feedback !== "No feedback provided" && <Text style={styles.userNote}>"{feedback}"</Text>}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FB' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    loadingText: { marginTop: 10, color: '#3F00B5', fontFamily: 'Arimo-SemiBold' },
    header: {
        backgroundColor: '#3F00B5',
        height: Platform.OS === 'ios' ? 100 : 80,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20
    },
    headerTitle: { color: '#FFFFFF', fontSize: 18, fontFamily: 'Arimo-Bold' },
    scrollContent: { padding: 16 },
    infoCard: { backgroundColor: 'white', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#E6E2EFF2', marginBottom: 16 },
    infoTitle: { fontSize: 17, color: '#1E293B', fontFamily: 'Arimo-Bold' },
    infoSub: { fontSize: 12, color: '#6A7282', marginTop: 4, fontFamily: 'Arimo-Regular' },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
    versionTag: {
        backgroundColor: '#3C00C61A',
        borderColor: '#3C00C6',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
        borderWidth: 1
    },
    versionText: { color: '#3C00C6', fontSize: 10, fontFamily: 'Arimo-Regular' },
    updatedText: { color: '#9CA3AF', fontSize: 10, fontFamily: 'Arimo-Regular' },

    dropdownContainer: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, backgroundColor: 'white', borderRadius: 10, borderWidth: 1, borderColor: '#E6E2EFF2' },
    dropdownActive: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
    sectionTitleHeader: { fontSize: 14, fontFamily: 'Arimo-Bold', color: '#1E293B' },
    approvalList: { backgroundColor: 'white', padding: 16, borderBottomLeftRadius: 12, borderBottomRightRadius: 12, borderLeftWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderColor: '#E6E2EFF2' },

    itemWrapper: { marginBottom: 10 },
    itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    badgeText: { fontSize: 11, fontWeight: 'bold', marginLeft: 6 },
    actionDate: { fontSize: 10, color: '#999' },
    contentBody: { flexDirection: 'row', marginTop: 4, marginBottom: 10 },
    timelineLine: { width: 2, backgroundColor: '#E6E2EFF2', marginLeft: 15, marginRight: 20 },
    userDetails: { flex: 1, marginLeft: 10 },
    userName: { fontSize: 13, fontWeight: 'bold', color: '#333' },
    userEmail: { fontSize: 11, color: '#888' },
    userNote: { fontSize: 11, color: '#777', fontStyle: 'italic', marginTop: 2 },

    sectionCard: { backgroundColor: 'white', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#E6E2EFF2', marginTop: 10 },
    label: { fontSize: 11, color: '#6A7282', fontFamily: 'Arimo-Regular', marginBottom: 4 },
    dropdown: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
    dropdownText: { fontSize: 13, color: '#1E293B', fontFamily: 'Arimo-SemiBold' },
    sectionPercentText: { color: '#3F00B5', fontSize: 12, fontFamily: 'Arimo-Bold' },

    responseHeader: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 25, marginBottom: 10 },
    countText: { color: '#6A7282', fontSize: 12, fontFamily: 'Arimo-Regular' },

    formCard: { backgroundColor: '#F0F0F7', padding: 16, borderRadius: 12, marginBottom: 16 },
    formSectionHeading: { fontSize: 14, fontFamily: 'Arimo-Bold', marginBottom: 20, color: '#1E293B' },
    group: { marginBottom: 16 },
    fieldLabel: { fontSize: 12, color: '#1E293B', marginBottom: 6, fontFamily: 'Inter_18pt-SemiBold' },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#DDD'
    },
    fieldInput: { flex: 1, padding: 12, color: '#333', fontSize: 13, textAlignVertical: 'top' },
    inputIcon: { paddingRight: 12 },

    checkList: { marginBottom: 5 },
    checkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    checkbox: { width: 18, height: 18, borderRadius: 4, borderWidth: 1, borderColor: '#3C00C6', marginRight: 10 },
    checkboxSelected: { backgroundColor: '#3C00C6' },
    checkText: { fontSize: 12, color: '#0A0A0A', fontFamily: 'Arimo-Regular' },
    radioList: { marginBottom: 5 },
    radioRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: '#3C00C6', marginRight: 10 },
    radioSelected: { backgroundColor: '#3C00C6', borderWidth: 4, borderColor: '#E8E0FF' },

    remarkText: { fontSize: 12, color: '#667085', marginTop: 8, fontStyle: 'italic', fontFamily: 'Arimo-Regular' },
    uploadedFileBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#3C00C6', marginBottom: 5 },
    fileNameText: { fontSize: 13, color: '#333', marginLeft: 10 },
    imagePreviewContainer: { marginBottom: 16, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: '#E6E2EFF2' },
    imagePreview: { width: '100%', height: 200 },
    noDataText: { padding: 20, textAlign: 'center', color: '#6A7282', fontFamily: 'Arimo-Regular' },

    footer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        backgroundColor: 'white',
        paddingHorizontal: 20,
        paddingVertical: 20,
        borderTopWidth: 1,
        borderColor: '#EAECF0',
    },
    reviewBtn: {
        backgroundColor: '#FF6B35',
        width: "85%",
        alignSelf: 'center',
        height: 48,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },
    reviewText: {
        color: '#FFFFFF',
        fontFamily: 'Arimo-Bold',
        fontSize: 14,
    },

    // --- New Styles Added For Image Design Match ---
    feedbackScrollContent: { padding: 16, flexGrow: 1 },
    feedbackContainerCard: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E6E2EFF2',
        marginTop: 10,
    },
    feedbackMainTitle: { fontSize: 14, fontFamily: 'Arimo-Bold', color: '#1E293B', marginBottom: 12 },
    feedbackSubTitle: { fontSize: 12, fontFamily: 'Arimo-Bold', color: '#334155', marginBottom: 4 },
    mandatoryText: { fontSize: 11, color: '#EF4444', fontStyle: 'italic', marginBottom: 16 },
    feedbackInput: {
        backgroundColor: '#E6E2EFE5',
        borderRadius: 12,
        padding: 16,
        color: '#1E293B',
        fontSize: 14,
        minHeight: 150,
        borderWidth: 1,
        borderColor: '#DDD6FE',
    },
    feedbackFooter: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        flexDirection: 'row',
        height: 56,
    },
    actionButton: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    rejectBtn: { backgroundColor: '#DC2626', width: '50%' },
    approveBtn: { backgroundColor: '#16A34A', width: '50%' },
    actionBtnText: { color: 'white', fontSize: 15, fontFamily: 'Arimo-Bold' },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 0.5,
        borderBottomColor: '#F0F0F0',
        alignItems: 'center'
    },
    detailLabel: { fontSize: 12, color: '#6A7282', fontFamily: 'Arimo-Regular' },
    detailValue: { fontSize: 12, color: '#1E293B', fontFamily: 'Arimo-Bold', flex: 1, textAlign: 'right', marginLeft: 20 },
    divider: { height: 1, backgroundColor: '#E6E2EFF2', marginVertical: 12 },
    statusBadgeSmall: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, alignSelf: 'flex-start' },

    // Modal styles
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalContainer: { width: '90%', backgroundColor: 'white', borderRadius: 20, padding: 20 },
    headermodal: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    modalTitleText: { fontSize: 18, fontFamily: 'Arimo-Bold', color: '#101828' },
    sectionListScrollView: {
        maxHeight: 250,
        borderWidth: 1,
        borderColor: '#DDD',
        borderRadius: 8,
        marginBottom: 10,
    },
    dropdownOptionItem: { paddingVertical: 12, paddingHorizontal: 15, borderBottomWidth: 1, borderBottomColor: '#EEE' },
    dropdownOptionText: { fontSize: 14, color: '#000', fontFamily: 'Arimo-Regular' },
    selectedSectionOption: { backgroundColor: '#E8EFFF' },
    cancelBtn: { backgroundColor: '#F2EFFF', borderRadius: 25, padding: 12, alignItems: 'center' },
    cancelText: { color: '#3F00B5', fontWeight: 'bold' },
    saveModalContent: { width: '90%', backgroundColor: 'white', borderRadius: 20, padding: 24, alignItems: 'center' },
    saveIconWrapper: { marginBottom: 15 },
    saveModalTitle: { fontSize: 20, fontFamily: 'Arimo-Bold', color: '#101828', marginBottom: 10 },
    saveModalText: { fontSize: 14, fontFamily: 'Arimo-Regular', color: '#667085', textAlign: 'center', marginBottom: 25 },
    saveModalButtons: { flexDirection: 'row', width: '100%', justifyContent: 'space-between' },
    modalSaveBtnAction: { flex: 1, height: 48, backgroundColor: '#F35B04', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
    modalSaveBtnText: { color: 'white', fontFamily: 'Arimo-Bold', fontSize: 16 },
    answerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderColor: '#E6E2EFF2',
    borderLeftWidth: 3,
    borderLeftColor: '#3C00C6',
    padding: 14,
},
answerLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
},
answerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#3C00C6',
    marginRight: 6,
},
answerLabelText: {
    fontSize: 11,
    color: '#3C00C6',
    fontFamily: 'Arimo-Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
},
answerValueText: {
    fontSize: 14,
    color: '#1E293B',
    fontFamily: 'Arimo-SemiBold',
    lineHeight: 20,
},
});

export default ReviewChecklist;