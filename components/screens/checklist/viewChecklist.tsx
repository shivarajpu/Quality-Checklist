import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Modal,
    ActivityIndicator,
    FlatList,
    Pressable,
    Image,
    Dimensions,
    Platform,
    Linking,
} from 'react-native';
import { SafeAreaView  , useSafeAreaInsets} from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { back_icon, Camera_icon, Download_icon, Chevron_Up, Chevron_Down } from '../../../assets/svg';
import { useNavigation, useRoute } from '@react-navigation/native';
import { apiService } from '../../../api/apiService';
import { useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';

// SVGs
const calendarIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3C00C6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
const chevronDown = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;
const cameraIcon = `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#3C00C6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
const galleryIcon = `<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#3C00C6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;
const uploadIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`;
const checkCircle = `<svg width="24" height="25" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect width="24" height="24.25" rx="12" fill="#16A34A"/>
<path d="M7 12.3333L9.91667 15.25L15.75 9" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`;
const xCircle = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect width="24" height="24" rx="12" fill="#DC2626"/>
<path d="M10.2477 8.15744C10.7374 7.46615 11.2728 7 12 7C12.7271 7 13.2625 7.46667 13.7523 8.15744C14.2384 8.84359 14.7538 9.85897 15.4138 11.1585L15.6138 11.5528C16.1599 12.6287 16.5902 13.4759 16.8158 14.1559C17.0456 14.8472 17.0979 15.4646 16.7538 16.0138C16.4102 16.5605 15.8302 16.7887 15.1025 16.8954C14.3856 17 13.4246 17 12.202 17H11.7979C10.5754 17 9.61435 17 8.89743 16.8954C8.16975 16.7887 7.58975 16.5605 7.24617 16.0133C6.90207 15.4646 6.95437 14.8472 7.18463 14.1559C7.41027 13.4764 7.84001 12.6287 8.38667 11.5528L8.58667 11.159C9.24615 9.85897 9.7605 8.84359 10.2477 8.15744ZM12.3846 10.2051C12.3846 10.1031 12.3441 10.0053 12.2719 9.93316C12.1998 9.86103 12.102 9.82051 12 9.82051C11.898 9.82051 11.8001 9.86103 11.728 9.93316C11.6559 10.0053 11.6154 10.1031 11.6154 10.2051V13.0256C11.6154 13.1276 11.6559 13.2255 11.728 13.2976C11.8001 13.3697 11.898 13.4103 12 13.4103C12.102 13.4103 12.1998 13.3697 12.2719 13.2976C12.3441 13.2255 12.3846 13.1276 12.3846 13.0256V10.2051ZM12.3846 14.4344C12.3846 14.3324 12.3441 14.2345 12.2719 14.1624C12.1998 14.0903 12.102 14.0497 12 14.0497C11.898 14.0497 11.8001 14.0903 11.728 14.1624C11.6559 14.2345 11.6154 14.3324 11.6154 14.4344V14.6908C11.6154 14.7928 11.6559 14.8906 11.728 14.9627C11.8001 15.0349 11.898 15.0754 12 15.0754C12.102 15.0754 12.1998 15.0349 12.2719 14.9627C12.3441 14.8906 12.3846 14.7928 12.3846 14.6908V14.4344Z" fill="white"/>
</svg>
`;
const clockIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect width="24" height="24" rx="12" fill="#FEF3C7"/>
<path d="M10.501 7.00049C10.7459 7.00052 10.9823 7.09044 11.1653 7.2532C11.3484 7.41596 11.4653 7.64024 11.494 7.88349L11.501 8.00049V12.5865L14.208 15.2935C14.3873 15.4734 14.4914 15.7149 14.4992 15.9689C14.507 16.2228 14.4178 16.4702 14.2497 16.6608C14.0817 16.8513 13.8474 16.9708 13.5945 16.9949C13.3416 17.019 13.089 16.9459 12.888 16.7905L12.794 16.7075L9.79398 13.7075C9.63856 13.5519 9.53874 13.3495 9.50998 13.1315L9.50098 13.0005V8.00049C9.50098 7.73527 9.60633 7.48092 9.79387 7.29338C9.98141 7.10585 10.2358 7.00049 10.501 7.00049Z" fill="#92400E"/>
</svg>
`;
const NO_SUBMISSION_ICON_SVG = `<svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#667085" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><line x1="10" y1="9" x2="10" y2="9"></line></svg>`;
const fileIconSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3F00B5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`;

// --- Interfaces ---
interface Meta {
    imageRequired: boolean;
    allowImageUpload: boolean;
    allowDocumentUpload?: boolean;
}

interface Question {
    _id: string;
    label: string;
    type: 'Text Input' | 'Number' | 'Date' | 'Dropdown' | 'Radio' | 'Image' | 'Document' | 'Signature' | 'Photo Capture' | 'Checkbox' | 'File Upload';
    required: boolean;
    options: string[];
    meta: Meta;
}

interface Section {
    _id: string;
    sectionName: string;
    questions: Question[];
}

interface SubmissionData {
    _id: string;
    status: string;
    priority: string;
    submissionId: string;
    createdAt: string;
    updatedAt: string;
    sampleSizeLimit?: number;
    filledCount?: number;
    checklist: {
        _id: string;
        title: string;
        description: string;
        version: number;
        sections: Section[];
    };
    plant: {
        _id: string;
        plantName: string;
    };
    department: {
        _id: string;
        departmentName: string;
    };
    material: {
        _id: string;
        materialName: string;
    };
    answers: Array<{
        questionId: string;
        answer: string;
        evidence?: string;
    }>;
    approvals: Array<{
        levelNumber: number;
        status: string;
        assignedDate?: string;
        actionDate?: string;
        feedback?: string;
        approvers: Array<{ _id: string; name: string; email: string; role: string[] }>;
        actionedBy?: { _id: string; name: string; email: string; role: string[] };
        _id: string;
    }>;
}

const ViewChecklist = () => {
      const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const route = useRoute();
    const { submissionId: initialSubmissionId, checklistId: routeChecklistId, statusFilter, fromDashboard } = (route.params || {}) as { submissionId?: string, checklistId?: string, statusFilter?: string, fromDashboard?: boolean };
    const { role: userRole, token } = useSelector((state: RootState) => state.auth);

    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<SubmissionData | null>(null);
    const [answersLookup, setAnswersLookup] = useState<{ [key: string]: string }>({});
    const [submissionHistory, setSubmissionHistory] = useState<any[]>([]);
    const [activeSubmissionId, setActiveSubmissionId] = useState(initialSubmissionId);

    const [isApprovalExpanded, setIsApprovalExpanded] = useState(true);
    const [activeSectionIndex, setActiveSectionIndex] = useState(0);
    const [isSectionExpanded, setIsSectionExpanded] = useState(true); // Default state is now 'true' to be open by default

    const fetchChecklistSubmissionHistory = async (cid: string, filter?: string, fromDashboardNav?: boolean) => {
        
        if (!cid || !token) {
            console.log("Skipping history fetch: Checklist ID or token missing.");
            return;
        }
        try {
            const basePath = userRole === 'Approver' ? 'approver' : 'requester';
            let url = `/${basePath}/checklist/${cid}/submissions`;

            let apiStatus = '';
            if (filter) {
                if (filter === 'Completed' && fromDashboardNav) {
                    apiStatus = 'approved'; // Requester dashboard "Approved" card click
                } else if (filter === 'Approved' && fromDashboardNav && userRole === 'Approver') {
                    apiStatus = 'Approved'; // Approver dashboard "Approved" card click
                } else if (filter === 'Completed') {
                    apiStatus = 'all'; // Checklist screen "Completed" tab click
                } else if (filter === 'Rejected') {
                    apiStatus = userRole === 'Requester' ? 'rejected' : 'Rejected'; // For both roles from dashboard
                } else if (filter === 'All' || filter === 'All Checklist') {
                    apiStatus = 'all';
                } else if (filter === 'Pending' && fromDashboardNav && userRole === 'Approver') {
                    apiStatus = 'Pending';
                }
            }
            if (apiStatus) {
                url += `?status=${apiStatus}`;
            }
            console.log(`[VIEWCHECKLIST] Fetching submission history from URL: ${url}`);
            const response = await apiService.get(url, token);
            if (response.success) {
                setSubmissionHistory(response.data || []);
            }
        } catch (error) {
            console.error("Error fetching checklist submission history:", error);
        }
    };

    useEffect(() => {
        if (routeChecklistId) { // Always fetch history if checklistId is available
            fetchChecklistSubmissionHistory(routeChecklistId, statusFilter, fromDashboard);
        }

        if (activeSubmissionId) {
            fetchSubmissionDetails(activeSubmissionId);
        } else {
            setLoading(false); 
        }
    }, [activeSubmissionId, routeChecklistId, token, userRole, statusFilter, fromDashboard]);

    const fetchSubmissionDetails = async (sid: string) => {
        if (!sid || !token) {
            // If no submissionId is provided, it means there's no data to fetch.
            setLoading(false);
            setData(null); // Explicitly set data to null for "No Submission Data" state
            return;
        }
        setLoading(true);
            try {
            const url = userRole === 'Approver'
                ? `/approver/submissions/${sid}`
                : `/requester/submission/${sid}`;
                const response = await apiService.get(url, token);
                if (response.success) {
                    setData(response.data);
                    const lookup: { [key: string]: string } = {};
                    response.data.answers.forEach((ans: any) => {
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
                }
        } catch (error) {
                console.error("Fetch Submission Error:", error);
            } finally {
                setLoading(false);
            }
    };

    const isQuestionAnswered = (questionId: string): boolean => {
        return answersLookup.hasOwnProperty(questionId) && answersLookup[questionId] !== undefined && answersLookup[questionId] !== null && answersLookup[questionId] !== '';
    };

    const getSectionProgress = (section: any) => {
        const questions = section.questions;
        if (questions.length === 0) return 0;
        const answeredCount = questions.filter((q: any) => isQuestionAnswered(q._id)).length;
        return Math.round((answeredCount / questions.length) * 100);
    };

    const currentSection = data?.checklist?.sections[activeSectionIndex];

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            <View style={[styles.header ,{paddingTop: insets.top,}]}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <SvgXml xml={back_icon} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>View Checklist</Text>
                <View style={{ width: 20 }} />
            </View>

            {loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#3F00B5" />
                </View>
            ) : data || submissionHistory.length > 0 ? (
                // --- Display Submission Data ---
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {/* Header Card */}
                    {data && (
                        <>
                            <View style={styles.card}>
                                <Text style={styles.title}>{data.checklist?.title}</Text>
                                <Text style={styles.description}>{data.checklist?.description}</Text>
                                <View style={styles.metaRow}>
                                    <View style={styles.versionTag}>
                                        <Text style={styles.versionText}>V {data.checklist?.version ? `${parseFloat(data.checklist.version).toFixed(1)}` : ''}</Text>
                                    </View>
                                    <Text style={styles.updatedText}>
                                        Submitted on: {new Date(data.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </Text>
                                </View>
                            </View>
                            <View style={styles.card}>
                                <View style={styles.detailsGrid}>
                                    <View style={styles.detailItem}>
                                        <Text style={styles.detailLabel}>Plant</Text>
                                        <Text style={styles.detailValue}>
                                            {data.plant ? `${data.plant.plantCode} - ${data.plant.plantName} ` : 'N/A'}
                                        </Text>
                                    </View>
                                    <View style={styles.detailItem}><Text style={styles.detailLabel}>Department</Text><Text style={styles.detailValue}>{data.department?.departmentName || 'N/A'}</Text></View>
                                    <View style={styles.detailItem}><Text style={styles.detailLabel}>Material</Text><Text style={styles.detailValue}>{data.material?.materialName || 'N/A'}</Text></View>
                                    <View style={styles.detailItem}><Text style={styles.detailLabel}>Submitted Date</Text><Text style={styles.detailValue}>{new Date(data.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text></View>
                                    {data.approvals && data.approvals.length > 0 && (
                                        <View style={styles.detailItem}><Text style={styles.detailLabel}>Approval Date</Text><Text style={styles.detailValue}>{data.approvals[0]?.actionDate ? new Date(data.approvals[0].actionDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}</Text></View>
                                    )}
                                    {data.sampleSizeLimit != null && (
                                        <View style={styles.detailItem}>
                                            <Text style={styles.detailLabel}>Sample Size</Text>
                                            <Text style={styles.detailValue}>{data.sampleSizeLimit} ({Math.max(data.sampleSizeLimit - (data.filledCount || 0), 0)} remaining)</Text>
                                        </View>
                                    )}
                                </View>
                            </View>
                            <TouchableOpacity style={[styles.dropdownContainer, isApprovalExpanded && styles.dropdownActive]} onPress={() => setIsApprovalExpanded(!isApprovalExpanded)}>
                                <Text style={styles.sectionTitle}>Approval Hierarchy</Text>
                                <View style={{ transform: [{ rotate: isApprovalExpanded ? '180deg' : '0deg' }] }}><SvgXml xml={chevronDown} /></View>
                            </TouchableOpacity>
                            {isApprovalExpanded && (
                                <View style={styles.approvalList}>
                                    {data.approvals.map((app, index) => {
                                        const actionedApprover = app.actionedBy;
                                    const isAutoRejected = app.feedback?.startsWith('Auto-rejected');

                                    // Show pending approvers only if the status is actually 'Pending'
                                    const pendingApprovers = (app.status === 'Pending' && !actionedApprover)
                                        ? app.approvers
                                        : [];

                                        return (
                                            <React.Fragment key={index}>
                                            <ApprovalItem level={`L${app.levelNumber}`} approvers={app.approvers} status={app.status} date={app.assignedDate ? new Date(app.assignedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '').replace(' at ', ' ').toLowerCase() : ""} showLine={index < data.approvals.length - 1} actionedBy={actionedApprover} actionDate={app.actionDate} isAutoRejected={isAutoRejected} />
                                                {app.feedback && app.status !== 'Pending' && (<FeedbackItem level={`L${app.levelNumber}`} feedback={app.feedback} />)}
                                            {/* Only show "No Action" if there are approvers who haven't actioned yet and the status is Pending */}
                                                {pendingApprovers.length > 0 && (<NoActionItem level={`L${app.levelNumber}`} approvers={pendingApprovers} />)}
                                            </React.Fragment>
                                        );
                                    })}
                                </View>
                            )}
                            <View style={styles.sectionCard}>
                                <Text style={styles.label}>Select Section</Text>
                                <TouchableOpacity style={[styles.dropdown, { paddingVertical: 8 }]} onPress={() => setIsSectionExpanded(!isSectionExpanded)} activeOpacity={0.8}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                        <Text style={styles.dropdownText} numberOfLines={1}>{currentSection ? `Section ${activeSectionIndex + 1}: ${currentSection.sectionName}` : 'Select a Section'}{currentSection && (<Text style={styles.sectionPercentText}>  {getSectionProgress(currentSection)}%</Text>)}</Text>
                                    </View>
                                    <SvgXml xml={isSectionExpanded ? Chevron_Down : Chevron_Up} height={11} width={11} />
                                </TouchableOpacity>
                                {isSectionExpanded && (
                                    <View style={styles.sectionOptionsContainer}>
                                        {data.checklist?.sections && data.checklist.sections.length > 0 ? (
                                            data.checklist.sections.map((section, index) => (
                                                <TouchableOpacity key={section._id || index} style={[styles.dropdownOptionItem, activeSectionIndex === index && styles.selectedSectionOption]} onPress={() => setActiveSectionIndex(index)}>
                                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                                        <Text style={[styles.dropdownOptionText, { flex: 1 }]}>Section {index + 1}: {section.sectionName || "Unnamed Section"}</Text>
                                                        <Text style={styles.sectionPercentText}>{getSectionProgress(section)}%</Text>
                                                    </View>
                                                </TouchableOpacity>
                                            ))
                                        ) : (<Text style={{ textAlign: 'center', padding: 20, color: '#6A7282' }}>No sections available</Text>)}
                                    </View>
                                )}
                            </View>
                            <View style={styles.responseHeader}><Text style={styles.sectionTitle}>Submitted Response</Text><Text style={styles.countText}>{currentSection?.questions?.length || 0} Questions</Text></View>
                            {currentSection && (
                                <View key={currentSection._id} style={styles.formCard}>
                                    <Text style={styles.formSectionHeading}>{currentSection.sectionName}</Text>
                                    {currentSection.questions.map((question, qIndex) => {
                                        // console.log("Rendering question of answer:", currentSection?._id );
                                      const answerObj = data?.answers?.find((ans: any) => ans.questionId === question._id);
                                        const answer = answersLookup[question._id] || "N/A";
                                        const imageEvidence = answersLookup[question._id + '_image'];
                                        const docEvidence = answersLookup[question._id + '_doc'];
                                        const associatedRowData = answerObj?.associatedRowData;
                                        // console.log("it is the rendering data,", associatedRowData?.['Material Name']);
                                        return (
                                            <View key={question._id} style={styles.group}>
                                                <Text style={styles.fieldLabel}>{qIndex + 1}. {question.label} {question.required && <Text style={{ color: 'red' }}>*</Text>}</Text>
                                                {question.type !== 'Photo Capture' && question.type !== 'Image' && question.type !== 'File Upload' && question.type !== 'Document' && (
                                                    question.type === 'Checkbox' ? (<View style={styles.checkList}>{question.options.map((opt, oIdx) => { const isSelected = answer.includes(opt); return (<View key={oIdx} style={styles.checkRow}><View style={[styles.checkbox, isSelected && styles.checkboxSelected]} /><Text style={[styles.checkText, isSelected && { fontWeight: 'bold' }]}>{opt}</Text></View>); })}</View>
                                                    ) : question.type === 'Radio' ? (<View style={styles.radioList}>{question.options.map((opt, oIdx) => { const isSelected = String(answer).toLowerCase() === String(opt).toLowerCase(); return (<View key={oIdx} style={styles.radioRow}><View style={[styles.radio, isSelected && styles.radioSelected]} /><Text style={[styles.checkText, isSelected && { fontWeight: 'bold' }]}>{opt}</Text></View>); })}</View>
                                                    ) : 
                                                    <View style={styles.materialCodeCard}>
                    {/* Top Heading with Icon */}
                    <View style={styles.associatedHeader}>
                        <Text style={styles.associatedTitle}>Associated Descriptions</Text>
                        <SvgXml xml={fileIconSvg} />
                    </View>

                    {/* Separated Field Cards */}
                    <View style={styles.fieldsContainer}>
                        {/* Material Code / Answer Field */}
                        <View style={styles.fieldBox}>
                            <Text style={styles.fieldBoxLabel}>Answer</Text>
                            <Text style={styles.fieldBoxValue}>{answer}</Text>
                        </View>

                        {/* Material Name Field */}
                        { associatedRowData?.['Material Name']? <View style={styles.fieldBox}>
                            <Text style={styles.fieldBoxLabel}>Material Name</Text>
                            <Text style={styles.fieldBoxValue}>
                                { associatedRowData?.['Material Name']}
                            </Text>
                        </View>:
                        <View style={styles.fieldBox}>
                            <Text style={styles.fieldBoxLabel}>Material Name</Text>
                            <Text style={styles.fieldBoxValue}>
                                { data?.material?.materialName || 'N/A'}
                            </Text>
                        </View>
                        
                        }

                        {/* Material Description Field */}
                        <View style={styles.fieldBox}>
                            <Text style={styles.fieldBoxLabel}>Material Description</Text>
                            <Text style={styles.fieldBoxValue}>
                                {associatedRowData?.['Material Description'] || '50mm Stainless Steel Pipe 15'}
                            </Text>
                        </View>
                    </View>
                </View>
                                                )}
                                                {(question.type === 'Photo Capture' || question.type === 'Image' || question.type === 'File Upload' || question.type === 'Document' || ((question.type === 'Text Input' || question.type === 'Number' || question.type === 'Dropdown') && (question.meta?.allowImageUpload || question.meta?.allowDocumentUpload))) ? (
                                                    <View>
                                                        {(() => {
                                                            const evidenceUrl = imageEvidence || docEvidence || (['Image', 'Photo Capture', 'Document', 'File Upload'].includes(question.type) && answer !== 'N/A' ? answer : undefined);
                                                            if (!evidenceUrl) { return question.type !== 'Text Input' && <Text style={styles.noDataText}>No upload provided</Text>; }
                                                            const isEvidenceAnImage = typeof evidenceUrl === 'string' && (evidenceUrl.split('?')[0].toLowerCase().endsWith('.jpg') || evidenceUrl.split('?')[0].toLowerCase().endsWith('.jpeg') || evidenceUrl.split('?')[0].toLowerCase().endsWith('.png'));
                                                            const getFileName = (url: string) => { try { return decodeURIComponent(url).substring(url.lastIndexOf('/') + 1).split('?')[0]; } catch (e) { return "View Document"; } };
                                                            return isEvidenceAnImage ? (<TouchableOpacity onPress={() => Linking.openURL(evidenceUrl)}><Image source={{ uri: evidenceUrl }} style={styles.imagePreview} resizeMode="cover" /></TouchableOpacity>) : (<TouchableOpacity style={styles.uploadBtn} onPress={() => Linking.openURL(evidenceUrl)}><SvgXml xml={Download_icon} width={16} height={16} /><Text style={styles.fileNameText} numberOfLines={1}>{getFileName(evidenceUrl)}</Text></TouchableOpacity>);
                                                        })()}
                                                    </View>
                                                ) : null}
                                            </View>
                                        );
                                    })}
                                </View>
                            )}
                        </>
                    )}

                     {/* Submission History Section */}
                    {submissionHistory.length > 0 && (
                        <View style={styles.card}>
                            <Text style={[styles.sectionTitle, { fontSize: 16, fontFamily: 'Arimo-Bold' }]}>Submission History</Text>
                            <View style={[styles.divider, { marginVertical: 12 }]} />
                            <FlatList
                                data={submissionHistory}
                                scrollEnabled={false}
                                keyExtractor={(item) => item._id}
                                renderItem={({ item }) => (
                                    <View style={styles.historyItem}>
                                        <View style={{ flex: 1 }}>
                                           <Text style={[styles.historyMeta, { marginTop: 2 }]}>Submission ID: <Text style={[styles.historyId, { fontSize: 14 }]}> {item.submissionId}</Text></Text> 
                                            <Text style={[styles.historyMeta, { marginTop: 2 }]}>Submitted By: <Text style={{ fontFamily: 'Arimo-Bold', color: '#1E293B' }}>{item.submittedBy?.name || 'N/A'}</Text></Text>
                                            <Text style={styles.historyMeta} numberOfLines={3}>
                                                Submitted Date: 
                                                {userRole === 'Approver' ? new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : new Date(item.submittedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'  })}
                                            </Text>
                                            <View style={[
                                                styles.statusBadgeSmall,
                                                {
                                                    backgroundColor: item.status === 'Completed' ? '#EFFFF4' :
                                                        item.status === 'Draft' ? '#F2F8FF' :
                                                        item.status === 'Rejected' ? '#FEE2E2' : '#FFF9E5',
                                                    marginTop: 6
                                                }
                                            ]}>
                                                <Text style={{
                                                    color: item.status === 'Completed' ? '#27AE60' :
                                                        item.status === 'Draft' ? '#2F80ED' :
                                                        item.status === 'Rejected' ? '#DC2626' : '#FFB800',
                                                    fontSize: 10,
                                                    fontWeight: 'bold'
                                                }}> {item.status === "Completed" ? "Approved" : item.status}</Text>
                                            </View>
                                        </View>
                                        <TouchableOpacity 
                                            style={[styles.viewBtn, activeSubmissionId === item._id && styles.viewingBtn]}
                                            onPress={() => {
                                                if (userRole === 'Approver' && (item.status === 'Pending' || item.status === 'In Progress')) {
                                                    navigation.navigate("ReviewChecklist", { id: item._id });
                                                } else {
                                                    setActiveSubmissionId(item._id);
                                                }
                                            }}
                                            disabled={userRole !== 'Approver' && activeSubmissionId === item._id}
                                        >
                                            <Text style={[styles.viewBtnText, activeSubmissionId === item._id && styles.viewingBtnText]}>
                                                {activeSubmissionId === item._id ? "Viewing" : "View submission"}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                )}
                            />
                        </View>
                    )}
                </ScrollView>
            ) : (
                // --- Display "No Submission Data" ---
                <View style={styles.noDataContainer}>
                    <SvgXml xml={NO_SUBMISSION_ICON_SVG} style={styles.noDataIcon} />
                    <Text style={styles.noDataText}>No Submission Data</Text>
                    <Text style={styles.noDataSubText}>
                        This checklist has not been submitted yet.
                    </Text>
                </View>
            )}

        </SafeAreaView>
    );
};

const ApprovalItem = ({ level, status, approvers, date, showLine, actionedBy, actionDate, isAutoRejected }: any) => {
    const isApproved = status === 'Approved';
    const isRejected = status === 'Rejected';
    const themeColor = isApproved ? '#3C00C6' : isRejected ? '#DC2626' : '#92400E';
    const bgColor = isApproved ? '#E6E2EFF2' : isRejected ? '#FFBEC1' : '#FEF3C7F2';
    const icon = isApproved ? checkCircle : isRejected ? xCircle : clockIcon;

    return (
        <View style={styles.itemWrapper} >
            <View style={styles.itemRow}>
                <View style={[styles.statusBadge, { backgroundColor: bgColor }]}>
                    <SvgXml xml={icon} width={20} height={20} />
                    <Text style={[styles.badgeText, { color: themeColor }]}>{level}: {status}</Text>
                </View>
                {actionDate && (
                    <Text style={styles.actionDate}>
                        Actioned on: {new Date(actionDate).toLocaleString('en-GB', {
                            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false
                        }).replace(',', ', ')}
                    </Text>
                )}
            </View>
            <View style={styles.contentBody}>
                <View style={styles.timelineConnector}>
                    {showLine && <View style={styles.timelineLine} />}
                </View>
                <View style={{ flex: 1, marginLeft: 10 }}>
                    {isAutoRejected ? (
                        <View style={styles.userDetails}>
                            {approvers.map((approver: any, index: number) => (
                                <View key={index} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: approvers.length > 1 ? 4 : 0 }}>
                                    <View>
                                        <Text style={styles.userName}>{approver.name}</Text>
                                        <Text style={styles.userEmail}>{approver.email}</Text>
                                    </View>
                                    <Text style={styles.actionedByText}>(Actioned)</Text>
                                </View>
                            ))}
                        </View>
                    ) : actionedBy ? (
                        <View style={styles.userDetails}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Text style={styles.userName}>{actionedBy.name}</Text>
                                <Text style={styles.actionedByText}>(Actioned)</Text>
                            </View>
                            <Text style={styles.userEmail}>{actionedBy.email}</Text>
                        </View>
                    ) : (
                        <Text style={styles.noActionText}>
                            {approvers.length > 0 ? 'Awaiting action from approvers.' : 'No approvers assigned.'}
                        </Text>
                    )}
                </View>
            </View>
        </View>
    );
};

const FeedbackItem = ({ level, feedback }: { level: string, feedback: string }) => (
    <View style={[styles.feedbackBox, {marginBottom: 10}]}>
        <Text style={styles.feedbackLabel}>Feedback ({level}):</Text>
        <Text style={styles.userNote}>{feedback}</Text>
    </View>
);

const NoActionItem = ({ level, approvers }: { level: string, approvers: any[] }) => (
    <View style={[styles.feedbackBox, { marginBottom: 10, backgroundColor: '#FFFBEB' }]}>
        <Text style={[styles.feedbackLabel, { color: '#B45309' }]}>No Action Taken ({level}):</Text>
        {approvers.map((approver, index) => (
            <View key={index} style={{ marginTop: 8 }}>
                <Text style={[styles.userName, { fontSize: 12 }]}>{approver.name}</Text>
                <Text style={[styles.userEmail, { fontSize: 10 }]}>{approver.email}</Text>
            </View>
        ))}

    </View>
);


const InputGroup = ({ label, value, icon }: any) => (
    <View style={styles.group}>
        <Text style={styles.fieldLabel}>{label} <Text style={{ color: 'red' }}>*</Text></Text>
        <View style={styles.inputContainer}>
            <TextInput
                style={styles.fieldInput}
                value={value} // This must be a string
                editable={false}
                pointerEvents="none"
            />
            {icon && (
                <View style={styles.inputIcon}>
                    <SvgXml xml={icon} />
                </View>
            )}
        </View>
    </View>
);

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FB' },
    header: {
        backgroundColor: '#3F00B5',
         height:Platform.OS === 'ios' ? 100 : 80,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20
    },
    headerTitle: { color: '#FFFFFF', fontFamily: 'Arimo-Bold', textAlign: 'center', fontSize: 20 },
    scrollContent: { padding: 16 },
    card: { backgroundColor: 'white', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#E6E2EFF2', marginBottom: 16 },
    title: { fontSize: 17, color: '#1E293B', fontFamily: 'Arimo-Bold' },
    description: { fontSize: 12, color: '#6A7282', marginTop: 4, fontFamily: 'Arimo-Regular' },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, alignItems: 'center' },
    detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 },
    detailItem: { width: '50%', marginBottom: 16 },
    detailLabel: { fontSize: 11, color: '#6A7282', fontFamily: 'Arimo-Regular', marginBottom: 4 },
    detailValue: { fontSize: 13, color: '#1E293B', fontFamily: 'Arimo-SemiBold' },
    versionTag: { backgroundColor: '#3C00C61A', borderColor: '#3C00C6', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, borderWidth: 1 },
    versionText: { color: '#3C00C6', fontSize: 12, fontFamily: 'Arimo-Bold' },
    updatedText: { color: '#9CA3AF', fontSize: 10, fontFamily: 'Arimo-Regular' },
    dropdownContainer: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, backgroundColor: 'white', borderRadius: 10, borderWidth: 1, borderColor: '#E6E2EFF2' },
    dropdownActive: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
    sectionTitle: { fontSize: 14, fontFamily: 'Arimo-Bold', color: '#1E293B' },
    approvalList: { backgroundColor: 'white', padding: 16, borderBottomLeftRadius: 12, borderBottomRightRadius: 12, borderLeftWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderColor: '#E6E2EFF2' },
    itemWrapper: { marginBottom: 10 },
    itemRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
    badgeText: { fontSize: 11, fontWeight: 'bold', marginLeft: 6 },
    actionDate: { fontSize: 10, color: '#999' },
    contentBody: { flexDirection: 'row', marginTop: 4 },
    timelineConnector: {
        width: 30,
        alignItems: 'center',
    },
    timelineLine: { flex: 1, width: 2, backgroundColor: '#E6E2EFF2' },
    userDetails: { 
        flex: 1,
        // The following properties are now applied within the map
        // to handle multiple approvers correctly.
        // No direct style changes needed here if they are applied conditionally inside.
    },
    userName: { fontSize: 13, fontWeight: 'bold', color: '#333' },
    userEmail: { fontSize: 11, color: '#888' },
    actionedByText: {
        fontSize: 11,
        color: '#16A34A', // Green color for "Action" text
        fontFamily: 'Arimo-Bold',
        marginLeft: 8,
    },
    noActionText: {
        fontSize: 11,
        color: '#222',
        fontFamily: 'Arimo-Regular',
        fontStyle: 'italic',
    },
    userNote: { fontSize: 12, color: '#4B5563', fontStyle: 'italic', fontFamily: 'Arimo-Regular' },
    feedbackBox: {
        marginTop: 12,
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        padding: 10,
    },
    feedbackLabel: {
        fontSize: 12,
        fontFamily: 'Arimo-Bold',
        color: '#374151',
    },
    responseHeader: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 25, marginBottom: 10 },
    countText: { color: '#6A7282', fontSize: 12, fontFamily: 'Arimo-Regular' },
    formCard: { backgroundColor: '#F0F0F7', padding: 16, borderRadius: 12, marginBottom: 40 },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    sectionCard: { backgroundColor: 'white', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#E6E2EFF2', marginTop: 10 },
    label: { fontSize: 11, color: '#6A7282', fontFamily: 'Arimo-Regular', marginBottom: 4 },
    dropdown: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
    dropdownText: { fontSize: 13, color: '#1E293B', fontFamily: 'Arimo-SemiBold' },
    sectionOptionsContainer: { marginTop: 8 },
    formSectionHeading: { fontSize: 14, fontFamily: 'Arimo-Bold', marginBottom: 20, color: '#1E293B' },
    group: { marginBottom: 16 },
    fieldLabel: { fontSize: 12, color: '#1E293B', marginBottom: 6, fontFamily: 'Inter_18pt-SemiBold' },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#DDD',
    },
    fieldInput: { flex: 1, padding: 12, color: '#333', fontSize: 13, textAlignVertical: 'top' },
    inputIcon: { paddingRight: 12 },
    sectionPercentText: { color: '#3F00B5', fontSize: 12, fontFamily: 'Arimo-Bold' },
    checkList: { marginBottom: 15 },
    checkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    checkbox: { width: 18, height: 18, borderRadius: 4, borderWidth: 1, borderColor: '#3C00C6', marginRight: 10 },
    checkboxSelected: { backgroundColor: '#3C00C6' },
    checkText: { fontSize: 12, color: '#0A0A0A', fontFamily: 'Arimo-Regular' },
    radioList: { marginBottom: 15 },
    radioRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: '#3C00C6', marginRight: 10 },
    radioSelected: { backgroundColor: '#3C00C6', borderWidth: 4, borderColor: '#E8E0FF' },
    captureBtn: { width: '50%', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', backgroundColor: 'white', padding: 12, borderRadius: 8, borderStyle: 'dashed', borderWidth: 1, borderColor: '#BBB', marginBottom: 16 },
    captureBtnText: { marginLeft: 10, fontSize: 12, fontWeight: 'bold', color: '#0A0A0A' },
    uploadBtn: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#D0D5DD',
        padding: 10,
        flexDirection: 'row',
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 5
    },
    fileNameText: {
        marginLeft: 10, color: '#0A0A0A', fontFamily: 'Inter_18pt-SemiBold', flexShrink: 1, textDecorationLine: 'underline'
    },
    uploadedFileBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'white', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#3C00C6', marginBottom: 16 },
    imagePreviewContainer: { marginBottom: 16, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: '#E6E2EFF2' },
    imagePreview: { width: '100%', height: 200 },
    noDataText: { padding: 20, textAlign: 'center', color: '#6A7282', fontFamily: 'Arimo-Regular' },
    deleteBtn: { padding: 4 },
    dropdownOptionItem: { paddingVertical: 12, paddingHorizontal: 15, borderBottomWidth: 1, borderBottomColor: '#EEE' },
    dropdownOptionText: { fontSize: 14, color: '#000', fontFamily: 'Arimo-Regular' },
    selectedSectionOption: { backgroundColor: '#E8EFFF' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalBox: { width: '90%', backgroundColor: 'white', borderRadius: 20, padding: 20 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    modalTitle: { fontSize: 18, fontFamily: 'Arimo-Bold', color: '#101828' },
    closeX: { fontSize: 22, color: '#999' },
    modalGrid: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 25 },

    gridItem: { alignItems: 'center' },
    gridText: { marginTop: 8, fontSize: 14, color: '#333' },
    modalCancel: { backgroundColor: '#F0F0FF', padding: 14, borderRadius: 30, alignItems: 'center' },
    modalCancelText: { color: '#3C00C6', fontWeight: 'bold' },
    historyItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    historyId: { fontSize: 13, fontFamily: 'Arimo-Bold', color: '#1E293B' },
    historyMeta: { fontSize: 12, color: '#6A7282', fontFamily: 'Arimo-Regular' },
    viewBtn: { backgroundColor: '#F2EFFF', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#3C00C6' },
    viewBtnText: { color: '#3C00C6', fontSize: 11, fontFamily: 'Arimo-Bold' },
    viewingBtn: { backgroundColor: '#3C00C6', borderColor: '#3C00C6' },
    viewingBtnText: { color: 'white' },
    noDataContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    noDataIcon: { marginBottom: 20 },
    noDataText: { fontSize: 18, color: '#667085', fontFamily: 'Arimo-Bold', marginBottom: 8 },
    noDataSubText: { fontSize: 14, color: '#98A2B3', fontFamily: 'Arimo-Regular', textAlign: 'center' },
    statusBadgeSmall: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, alignSelf: 'flex-start', marginTop: 4 },
    divider: { height: 1, backgroundColor: '#E6E2EFF2', marginVertical: 12 },
      materialCodeCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        padding: 14,
        marginTop: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    associatedHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        marginBottom: 12,
    },
    associatedTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E293B',
    },
    fieldsContainer: {
        gap: 8,
    },
   fieldBox: {
        backgroundColor: '#F8FAFC',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderWidth: 1,
        borderColor: '#EEF2FF',
    },
    fieldBoxLabel: {
        fontSize: 11,
        fontFamily: 'Arimo-Bold', // ya aapka project font
        fontWeight: '600',
        color: '#64748B',
        marginBottom: 4,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    fieldBoxValue: {
        fontSize: 13,
        fontFamily: 'Arimo-Bold',
        fontWeight: '700',
        color: '#0F172A',
    },
    /* Specifically styled for Material Description */
    materialDescriptionText: {
        fontSize: 13,
        fontFamily: 'Arimo-Regular',
        fontWeight: '600',
        color: '#1E293B',
        lineHeight: 18, // multi-line support ke liye
    },

});

export default ViewChecklist;
