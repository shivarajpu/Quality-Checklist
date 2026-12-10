import React, { useState, useEffect, useCallback } from 'react';
import {
    StyleSheet, View, Text, TouchableOpacity, ScrollView, TextInput, Image, Linking,
    Dimensions, StatusBar, PermissionsAndroid, Platform, Modal, Pressable, Alert, KeyboardAvoidingView
} from 'react-native';
import { SafeAreaView , useSafeAreaInsets} from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { back_icon, Calendara_icon, Camera_icon, Camerphoto_icon, Chevron_Down, Chevron_Up, Download_icon, Gallery_icon, } from '../../../assets/svg';
const { width } = Dimensions.get('window');
const checklistNotFoundIcon = `<svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke="#D0D5DD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M14 2V8H20" stroke="#D0D5DD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M12 18V18.01" stroke="#D0D5DD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M12 15C12.8284 15 13.5 14.3284 13.5 13.5C13.5 12.6716 12.8284 12 12 12C11.1716 12 10.5 12.6716 10.5 13.5C10.5 13.8913 10.658 14.2493 10.9142 14.5" stroke="#D0D5DD" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
import { useNavigation, useRoute } from '@react-navigation/native';
import { apiService } from '../../../api/apiService'; // Import apiService
// import { BASE_URL } from '@env'; // BASE_URL is not directly used in this component, can be removed if not needed elsewhere
import { useSelector } from 'react-redux'; // Import useSelector
import { RootState } from '../../../redux/store'; // Adjust path if necessary
import DatePicker from 'react-native-date-picker';
import NetInfo from "@react-native-community/netinfo";
import { offlineSync, SyncQueueItem } from './offlineSync';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import DocumentPicker from 'react-native-document-picker';

// --- TypeScript Interfaces for API Data ---
interface Plant {
    _id: string;
    plantName: string;
}

interface Department {
    _id: string;
    departmentName: string;
}

interface Category {
    _id: string;
    categoryName: string;
}

interface Meta {
    imageRequired: boolean;
    allowImageUpload: boolean;
    allowDocumentUpload?: boolean;
    optionSource?: string;
    excelKeyColumn?: string;
    excelDisplayColumns?: string[];
    excelRows?: { [key: string]: any }[];
    excelHeaders?: string[];
    dateRestrictionType?: string;
    dateRangeDays?: number;
    minDate?: string;
    maxDate?: string;
    min?: number;
    max?: number;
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

interface ChecklistData {
    _id: string;
    title: string;
    description: string;
    company: string;
    plant: Plant;
    department: Department;
    category: Category;
    frequency: string;
    priority: string;
    status: string;
    assignedUsers: string[];
    version: number;
    parentChecklist: string | null;
    isLatest: boolean;
    sections: Section[];
    createdAt: string;
    updatedAt: string;
    checklistId: string;
    __v: number;
    fromDate?: string;
    toDate?: string;
    material?: { materialName: string };
}

interface APIResponseData {
    checklist: ChecklistData;
    draftData: any;
    submissionId?: string; // Identifier for the current submission record
    createdOn?: string;
    assignedDate?: string;
    isReadOnly: boolean;
}

const FillChecklist = () => {
    const navigation = useNavigation()
    const route = useRoute();

    const DetailRow = ({ label, value }: { label: string, value: any }) => (
        
        <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>{label}</Text>
            <Text style={styles.detailValue} numberOfLines={1} ellipsizeMode="tail">
                {value || 'N/A'}
            </Text>
        </View>
    );
   const watchIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6A7282" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
</svg>`;

    const insets = useSafeAreaInsets();
    const { id, submissionId: initialSubmissionId, submissionNumber: initialSubmissionNumber, isFillAgain, preloadedData } = route.params as any; // Get IDs from params
 console.log("Received route params:", { id, initialSubmissionId, initialSubmissionNumber, isFillAgain, preloadedData });
    const [checklistDetails, setChecklistDetails] = useState<APIResponseData | null>(null); // State for fetched data
    const [loading, setLoading] = useState(true); // Loading state
    const [submissionId, setSubmissionId] = useState<string | undefined>(initialSubmissionId);
    const [formValues, setFormValues] = useState<{ [key: string]: any }>({}); // State to store form input values
    // activeSectionIndex now defaults to 0, meaning the first section is active initially
    const [activeSectionIndex, setActiveSectionIndex] = useState(0); // To manage which section is currently visible/expanded
    const [isSectionExpanded, setIsSectionExpanded] = useState(true); // State for inline section dropdown, open by default
    const [isSaveDraftModalVisible, setIsSaveDraftModalVisible] = useState(false); // State for save draft modal
    const [isSubmitModalVisible, setIsSubmitModalVisible] = useState(false); // State for submit modal
    const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false); // State for success modal
    const [successTitle, setSuccessTitle] = useState(''); // State for success title
    const [isErrorModalVisible, setIsErrorModalVisible] = useState(false); // State for API error modal
    const [validationErrors, setValidationErrors] = useState<{ [key: string]: string | null }>({});
    const [showErrors, setShowErrors] = useState(false); // State to trigger inline validation messages
    const [errorMessage, setErrorMessage] = useState(''); // State for backend API error messages
    const [refreshing, setRefreshing] = useState(false); // New state for pull-to-refresh
    const [isConnected, setIsConnected] = useState<boolean | null>(true);
    const [offlineItem, setOfflineItem] = useState<SyncQueueItem | undefined>(undefined);

    // Generic Date Picker State
    const [datePickerVisible, setDatePickerVisible] = useState(false);
    const [currentDatePickerQuestionId, setCurrentDatePickerQuestionId] = useState<string | null>(null);
    const [dropdownSearchText, setDropdownSearchText] = useState('');
    const [minDate, setMinDate] = useState<Date | undefined>(undefined);
    const [maxDate, setMaxDate] = useState<Date | undefined>(undefined);
    const [tempDate, setTempDate] = useState(new Date()); // Temporary date for the picker

    // Generic Dropdown State
    const [dropdownModalVisible, setDropdownModalVisible] = useState(false);
    const [currentDropdownQuestion, setCurrentDropdownQuestion] = useState<Question | null>(null);

    // Generic Media Picker State
    const [mediaPickerVisible, setMediaPickerVisible] = useState(false);
    const [currentMediaPickerQuestionId, setCurrentMediaPickerQuestionId] = useState<string | null>(null);
    const [currentMediaPickerType, setCurrentMediaPickerType] = useState<'Image' | 'Photo Capture' | 'Document' | 'File Upload' | null>(null);

    // Get token from Redux store
    const token = useSelector((state: any) => state.auth?.token);

    useEffect(() => {
        // Monitor Network Connectivity for UI state and auto-sync
        const unsubscribe = NetInfo.addEventListener(state => {
            const wasOffline = isConnected === false;
            setIsConnected(state.isConnected);

            // Automatically sync if internet is restored (Requirement 4)
            if (wasOffline && state.isConnected && token) {
                offlineSync.processSync(token).then(({ successCount }) => {
                    if (successCount > 0) {
                        // Refresh local offline state to update UI/Errors
                        loadOfflineState();
                    }
                });

                // Re-fetch form data if it was previously blank due to being offline
                if (!checklistDetails) {
                    fetchChecklistDetails();
                }
            }
        });
        return () => unsubscribe();
    }, [isConnected, token, loadOfflineState, fetchChecklistDetails, checklistDetails]);

    const loadOfflineState = useCallback(async () => {
        const state = await offlineSync.getChecklistOfflineState(id);
        setOfflineItem(state);
    }, [id]);

    const initializeFormData = useCallback((data: any, offlineState?: SyncQueueItem) => {
        // Defensive check: API might return checklist nested in 'checklist' or directly as root
        const normalizedData: APIResponseData = {
            checklist: data?.checklist || data,
            draftData: data?.draftData || null,
            submissionId: data?.submissionId || data?.draftData?.submissionId,
            isReadOnly: isFillAgain ? false : !!data?.isReadOnly,
            createdOn: data?.createdOn,
            assignedDate: data?.assignedDate
        };

        if (!normalizedData.checklist || !normalizedData.checklist.sections) {
            console.error("Invalid checklist data structure received:", data);
            return;
        }

        setChecklistDetails(normalizedData);
        setActiveSectionIndex(0); // Ensure we start at the first section

        if (isFillAgain) {
            setSubmissionId(undefined);
        } else if (normalizedData.submissionId) {
            setSubmissionId(normalizedData.submissionId);
        }

        // Initialize formValues with default/empty values for all questions
        const initialFormValues: { [key: string]: any } = {};

        // Mapping answers array to object lookup
        const draftAnswersLookup: { [key: string]: any } = {};
        const draftAnswers = preloadedData?.draftData?.answers || data?.draftData?.answers || normalizedData.draftData?.answers || data?.answers || [];
        if (Array.isArray(draftAnswers)) {
            draftAnswers.forEach((ans: any) => {
                draftAnswersLookup[ans.questionId] = ans.answer;
                if (ans.evidence) {
                    const isImage = ans.evidence.split('?')[0].toLowerCase().match(/\.(jpeg|jpg|png|webp|gif)$/);
                    if (isImage) {
                        draftAnswersLookup[ans.questionId + '_image'] = ans.evidence;
                    } else {
                        draftAnswersLookup[ans.questionId + '_doc'] = ans.evidence;
                    }
                }
            });
        }

        // Merge locally queued answers (Draft or Pending) to ensure offline progress is restored
        if (offlineState && offlineState.payload?.answers) {
            offlineState.payload.answers.forEach((ans: any) => {
                draftAnswersLookup[ans.questionId] = ans.answer;
            });
        }

        normalizedData.checklist.sections.forEach(section => {
            section.questions?.forEach(question => {
                const keysToRestore = [question._id, question._id + '_image', question._id + '_doc'];
                
                keysToRestore.forEach(key => {
                    let value = draftAnswersLookup[key];
                    if (value === undefined) return;

                    // Convert back to Date objects if needed (only for primary keys)
                    if (key === question._id && question.type === 'Date' && typeof value === 'string') {
                        const parts = value.split('/');
                        value = parts.length === 3
                            ? new Date(`${parts[2]}-${parts[1]}-${parts[0]}`)
                            : new Date(value);
                    }

                    // Convert comma-separated string back to array for Checkbox
                    if (key === question._id && question.type === 'Checkbox' && typeof value === 'string') {
                        value = value.split(', ');
                    }

                    initialFormValues[key] = value;
                });
            });
        });
        setFormValues(initialFormValues);
    }, [isFillAgain]);

    const fetchChecklistDetails = useCallback(async (showLoading = true) => {
        const offlineState = await offlineSync.getChecklistOfflineState(id);
        setOfflineItem(offlineState);

        if (!id || !token) {
            setLoading(false);
            return;
        }

        if (showLoading) setLoading(true);
        try {
            // Use the submissionId provided in parameters, or 'null' as requested if not present
            const url = `/requester/checklist-fill/${id}?submissionId=${initialSubmissionId || 'null'}`;
            console.log("Fetching checklist data from:", url);
            const response: { success: boolean; data: any; message?: string } = await apiService.get(url, token);
            if (response.success && response.data) {
                initializeFormData(response.data, offlineState);
            } else {
                setChecklistDetails(null); // Trigger "Not Found" UI on API failure
                throw new Error(response.message || "Failed to fetch checklist details");
            }
        } catch (error) {
            console.error("API call error for checklist details:", error);

            // Fallback to preloadedData if offline/API fails
            if (preloadedData && (preloadedData.sections || preloadedData.checklist?.sections)) {
                const normalizedChecklist = preloadedData.checklist || preloadedData;
                const offlineDetails: APIResponseData = {
                    checklist: {
                        ...normalizedChecklist,
                        title: normalizedChecklist.title || normalizedChecklist.checklistName || "Checklist",
                        _id: normalizedChecklist._id || normalizedChecklist.id
                    },
                    draftData: preloadedData.draftData || null,
                    isReadOnly: preloadedData.isReadOnly || false,
                    submissionId: isFillAgain ? undefined : (preloadedData.submissionId || initialSubmissionId)
                };
                initializeFormData(offlineDetails, offlineState);
            } else {
                setErrorMessage("Network error. Please check your connection.");
                setTimeout(() => setErrorMessage(''), 2000);
            }
        } finally {
            if (showLoading) setLoading(false);
        }
    }, [id, token, initialSubmissionId, preloadedData, initializeFormData, isFillAgain]);

    const validateQuestion = (question: Question, allValues: { [key: string]: any }): string | null => {
        const value = allValues[question._id];
        const imageValue = allValues[question._id + '_image'];

        // 1. Basic required check
        if (question.required && (value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0))) {
            return 'This field is required.';
        }

        // 2. Image required check
        if (question.meta?.imageRequired && !imageValue) {
            return 'Image is required for this field.';
        }

        // 2. Number validation (min/max)
        if (question.type === 'Number' && value !== '' && value !== null && value !== undefined) {
            const numericValue = parseFloat(String(value));
            if (isNaN(numericValue)) {
                return 'Please enter a valid number.';
            }
            if (question.meta?.min !== undefined && question.meta.min !== null && numericValue < question.meta.min) {
                return `Value must be ${question.meta.min} or greater.`;
            }
            if (question.meta?.max !== undefined && question.meta.max !== null && numericValue > question.meta.max) {
                return `Value cannot be greater than ${question.meta.max}.`;
            }
        }

        // 3. Date validation (minDate/maxDate)
        if (question.type === 'Date' && value instanceof Date) {
            if (question.meta?.minDate) {
                const minDate = new Date(question.meta.minDate);
                minDate.setHours(0, 0, 0, 0); // Normalize to start of day
                if (value < minDate) {
                    return `Date cannot be before ${minDate.toLocaleDateString('en-GB')}.`;
                }
            }
            if (question.meta?.maxDate) {
                const maxDate = new Date(question.meta.maxDate);
                maxDate.setHours(23, 59, 59, 999); // Normalize to end of day
                if (value > maxDate) {
                    return `Date cannot be after ${maxDate.toLocaleDateString('en-GB')}.`;
                }
            }
        }

        return null; // No error
    };

    useEffect(() => {
        fetchChecklistDetails(); // Initial fetch
        // No need to call loadOfflineState here, it's already called inside fetchChecklistDetails
        // and also in the NetInfo effect.
    }, [id, token, initialSubmissionId, loadOfflineState]); // Re-fetch if ID or token changes

    // Selected dropdown option ke basis par uski matching excel row nikalta hai
const getMatchedExcelRow = (question: Question, selectedValue: string) => {
    const keyColumn = question.meta?.excelKeyColumn;
    const rows = question.meta?.excelRows;

    if (!selectedValue || !keyColumn || !rows || rows.length === 0) return null;

    return rows.find((row: any) => String(row[keyColumn]) === String(selectedValue)) || null;
};

    const handleFileUpload = async (fileAsset: any, questionId: string) => {
        const question = allQuestions.find(q => q._id === questionId);
        const isEvidence = question?.type === 'Text Input' || question?.type === 'Number';
        const targetId = isEvidence
            ? `${questionId}_${fileAsset.type?.startsWith('image') ? 'image' : 'doc'}`
            : questionId;

        if (isConnected) {
            try {
                const httpsUrl = await uploadFileToServer(fileAsset);
                handleValueChange(targetId, httpsUrl);
            } catch (error: any) {
                Alert.alert("Upload Error", error.message || "Failed to upload file to the server.");
            }
        } else {
            // Store local file object for offline sync
            handleValueChange(targetId, { ...fileAsset, isLocal: true, name: fileAsset.fileName || fileAsset.name });
        }
    };

    // Helper function to handle the file/image upload to the server and get an HTTPS URL
    const uploadFileToServer = async (fileAsset: any): Promise<string> => {
    const formData = new FormData();

    formData.append('file', {
        uri: fileAsset.uri,
        type: fileAsset.type || 'image/jpeg',
        name:
            fileAsset.fileName ||
            fileAsset.name ||
            `image_${Date.now()}.jpg`,
    } as any);

    console.log("Uploading file:", {
        uri: fileAsset.uri,
        type: fileAsset.type,
        name: fileAsset.fileName,
    });
    
    // console.log("FILE ASSET =>", JSON.stringify(fileAsset, null, 2));

    const response = await apiService.post(
        '/requester/upload-evidence',
        formData,
        token,
        true // IMPORTANT
    );

    if (response?.success && response?.data?.url) {
        return response.data.url;
    }

    throw new Error(response?.message || 'Upload failed');
};

    /**
     * Determines if a question is considered "filled" based on its requirements.
     * Now checks for both primary answers and supplementary evidence (images/docs).
     */
    const isQuestionFilled = (questionId: string, question: Question): boolean => {
        const val = formValues[questionId];
        const imgVal = formValues[questionId + '_image'];
        const docVal = formValues[questionId + '_doc'];

        // 1. Check Primary Value Presence
        let primaryFilled = false;
        if (val !== undefined && val !== null) {
            if (['Text Input', 'Signature', 'Number', 'Dropdown', 'Radio'].includes(question.type)) {
                primaryFilled = typeof val === 'string' && val.trim() !== '';
            } else if (question.type === 'Checkbox') {
                primaryFilled = Array.isArray(val) && val.length > 0;
            } else if (question.type === 'Date') {
                primaryFilled = val instanceof Date;
            } else if (['Image', 'Photo Capture', 'Document', 'File Upload'].includes(question.type)) {
                // For dedicated media questions, the 'value' itself is the media
                primaryFilled = (typeof val === 'string' && val.trim() !== '') || (typeof val === 'object' && val.uri);
            }
        }

        // 2. Check Evidence Presence
        const imageFilled = !!imgVal;
        const docFilled = !!docVal;

        // 3. Dedicated Media Types: Only primary check matters
        if (['Image', 'Photo Capture', 'Document', 'File Upload'].includes(question.type)) {
            return primaryFilled;
        }

        // 4. Composite Types (e.g., Text Input with allowImageUpload):
        // Question is NOT filled if mandatory primary is missing
        if (question.required && !primaryFilled) return false;
        // Question is NOT filled if mandatory image evidence is missing
        if (question.meta?.imageRequired && !imageFilled) return false;

        // Check for other validation errors
        if (validateQuestion(question, formValues)) {
            return false;
        }

        // Return true if any part is filled (counts towards progress) or requirements are met
        return primaryFilled || imageFilled || docFilled;
    };

    // Helper to calculate progress for a specific section
    const getSectionProgress = (section: Section) => {
        const questions = section.questions;
        if (questions.length === 0) return 0;
        const filledCount = questions.filter(q => isQuestionFilled(q._id, q)).length;
        return Math.round((filledCount / questions.length) * 100);
    };

    // Pull-to-refresh handler
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchChecklistDetails(false); // Don't show full screen loader on refresh
        setRefreshing(false);
    }, [fetchChecklistDetails]);

    // Helper to update form values
    const handleValueChange = (questionId: string, value: any) => {
        setFormValues(prev => {
            const newValues = { ...prev, [questionId]: value };
            const question = allQuestions.find(q => q._id === questionId);
            if (question) {
                const error = validateQuestion(question, newValues);
                setValidationErrors(prevErrors => ({ ...prevErrors, [questionId]: error }));
            }
            return newValues;
        });
    };

    // Date Picker handlers
    const openDatePicker = (questionId: string, currentValue: Date | null) => {
        const question = allQuestions.find(q => q._id === questionId);
        if (!question) return;

        let min: Date | undefined = undefined;
        let max: Date | undefined = undefined;
        const today = new Date();

        if (question.meta?.dateRestrictionType === 'future') {
            min = new Date();
            min.setHours(0, 0, 0, 0);
            if (question.meta.dateRangeDays) {
                max = new Date();
                max.setDate(today.getDate() + question.meta.dateRangeDays);
            }
        } else if (question.meta?.dateRestrictionType === 'past') {
            max = new Date();
            if (question.meta.dateRangeDays) {
                min = new Date();
                min.setDate(today.getDate() - question.meta.dateRangeDays);
                min.setHours(0, 0, 0, 0);
            }
        } else if (question.meta?.dateRestrictionType === 'fixed') {
            if (question.meta.minDate) {
                min = new Date(question.meta.minDate);
            }
            if (question.meta.maxDate) {
                max = new Date(question.meta.maxDate);
            }
        }
        setMinDate(min);
        setMaxDate(max);
        setCurrentDatePickerQuestionId(questionId);
        setTempDate(currentValue || new Date()); // Use existing value or default to now
        setDatePickerVisible(true);
    };

    const onConfirmDate = (date: Date) => {
        if (currentDatePickerQuestionId) {
            const question = allQuestions.find(q => q._id === currentDatePickerQuestionId);
            if (question) {
                const error = validateQuestion(question, { ...formValues, [currentDatePickerQuestionId]: date });
                setValidationErrors(prev => ({ ...prev, [currentDatePickerQuestionId]: error }));
            }
            handleValueChange(currentDatePickerQuestionId, date);
        }
        setDatePickerVisible(false);
        setCurrentDatePickerQuestionId(null);
        setMinDate(undefined);
        setMaxDate(undefined);
    };

    // Media Picker handlers
    const openMediaPicker = (questionId: string, type: string) => {
        setCurrentMediaPickerQuestionId(questionId);
        setCurrentMediaPickerType(type as any);
        setMediaPickerVisible(true);
    };

const handleCameraCapture = async () => {
    const hasPermission = await requestCameraPermission();
    if (hasPermission) {
        const options = { mediaType: 'photo' as const, quality: 1 as any, saveToPhotos: true };
        const result = await launchCamera(options);
        
        if (result.assets && result.assets.length > 0 && currentMediaPickerQuestionId) {
            await handleFileUpload(result.assets[0], currentMediaPickerQuestionId);
            setMediaPickerVisible(false);
        }
    } else {
        Alert.alert("Permission Denied", "Camera permission is required to click photos.");
    }
};

 const handleGallerySelection = async () => {
    const options = { mediaType: 'photo' as const, quality: 1 as any };
    const result = await launchImageLibrary(options);
    console.log("Gallery selection result:", result);

    if (result.assets && result.assets.length > 0 && currentMediaPickerQuestionId) {
        await handleFileUpload(result.assets[0], currentMediaPickerQuestionId);
        setMediaPickerVisible(false);
    }
};

const handleDocumentSelection = async () => {
    try {
        const res = await DocumentPicker.pick({
            type: [DocumentPicker.types.allFiles],
        });
        if (res.length > 0 && currentMediaPickerQuestionId) {
            await handleFileUpload(res[0], currentMediaPickerQuestionId);
            setMediaPickerVisible(false);
        }
    } catch (err: any) {
        if (!DocumentPicker.isCancel(err)) {
            console.error('Document picker error: ', err);
        }
    }
};

    

    const requestCameraPermission = async () => {
        if (Platform.OS === 'android') {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.CAMERA,
                    {
                        title: "Camera Permission",
                        message: "App needs access to your camera to click photos.",
                        buttonNeutral: "Ask Me Later",
                        buttonNegative: "Cancel",
                        buttonPositive: "OK"
                    }
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            } catch (err) {
                console.warn(err);
                return false;
            }
        } else {
            return true; // iOS ke liye info.plist handle karta hai
        }
    };

    // Dropdown handlers
    const openDropdownModal = (question: Question) => {
        setCurrentDropdownQuestion(question);
        setDropdownSearchText(''); // <-- हर बार ड्रॉपडाउन खोलने पर सर्च टेक्स्ट रीसेट करें
        setDropdownModalVisible(true);
    };

    const filteredDropdownOptions = currentDropdownQuestion?.options.filter(option =>
        option.toLowerCase().includes(dropdownSearchText.toLowerCase())
    ) || [];

    const selectDropdownOption = (option: string) => {
        if (currentDropdownQuestion) {
            handleValueChange(currentDropdownQuestion._id, option);
        }
        setDropdownModalVisible(false);
        setCurrentDropdownQuestion(null);
        setDropdownSearchText(''); // <-- ऑप्शन चुनने के बाद भी सर्च टेक्स्ट रीसेट करें
    };

    // Calculate progress based on total questions filled across all sections
    const allQuestions = checklistDetails?.checklist?.sections.flatMap(s => s.questions) || [];
    const totalQuestionsCount = allQuestions.length;
    const filledQuestionsCount = allQuestions.filter(q => isQuestionFilled(q._id, q)).length;

    const progress = totalQuestionsCount > 0 ? (filledQuestionsCount / totalQuestionsCount) * 100 : 0;

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-GB'); // Example: 13/05/2026
    };

    const handleNext = () => {
        const totalSectionsCount = checklistDetails?.checklist?.sections?.length || 0;

        // Validation: Check if all required fields in current section are filled
        const currentSection = checklistDetails?.checklist?.sections[activeSectionIndex];
        let isSectionValid = true;
        const newErrors: { [key: string]: string | null } = {};

        currentSection?.questions.forEach(q => {
            const error = validateQuestion(q, formValues);
            if (error) {
                isSectionValid = false;
                newErrors[q._id] = error;
            }
        });

        if (!isSectionValid) {
            setShowErrors(true);
            setValidationErrors(prev => ({ ...prev, ...newErrors }));
            return;
        }

        setShowErrors(false);
        if (activeSectionIndex < totalSectionsCount - 1) {
            setActiveSectionIndex(prev => prev + 1);
        } else {
            setIsSubmitModalVisible(true);
        }
    };

    const handlePrevious = () => {
        if (activeSectionIndex > 0) {
            setActiveSectionIndex(prev => prev - 1);
        }
    };

    const handleSubmit = async () => {
        if (!checklistDetails || !token) return;

        // Final Validation check for all required fields in all sections
        let isFormValid = true;
        const allErrors: { [key: string]: string | null } = {};
        allQuestions.forEach(q => {
            const error = validateQuestion(q, formValues);
            if (error) {
                isFormValid = false;
                allErrors[q._id] = error;
            }
        });

        if (!isFormValid) {
            setShowErrors(true);
            setValidationErrors(allErrors);
            Alert.alert("Submission Incomplete", "Please fill all required fields marked in red.");
            return;
        }

        // If we are submitting a fix for a previously failed validation, clear that item
        if (offlineItem?.status === 'ValidationFailed') {
            await offlineSync.removeFromQueue(offlineItem.id);
            setOfflineItem(undefined);
        }

        const answers: any[] = [];
        try {
            const filesToUpload: any[] = [];
            // Build answers list
            checklistDetails.checklist.sections.forEach(section => {
                section.questions.forEach(question => {
                    const value = formValues[question._id];
                    const imageValue = formValues[question._id + '_image'];
                    const docValue = formValues[question._id + '_doc'];

                    if (value?.isLocal) {
                        filesToUpload.push({ questionId: question._id, type: 'main', file: value });
                    }
                    if (imageValue?.isLocal) {
                        filesToUpload.push({ questionId: question._id, type: 'image', file: imageValue });
                    }
                    if (docValue?.isLocal) {
                        filesToUpload.push({ questionId: question._id, type: 'doc', file: docValue });
                    }

                    const answerObj: any = {
                        questionId: question._id,
                        questionLabel: question.label,
                    };

                    answerObj.answer = (question.type === 'Date' && value instanceof Date)
                        ? formatDate(value)
                        : Array.isArray(value)
                            ? value.join(', ')
                            : (value?.isLocal)
                                ? value.uri // Placeholder
                                : (value !== undefined && value !== null ? String(value) : "");

                    if (imageValue) {
                        answerObj.evidence = imageValue.isLocal ? imageValue.uri : String(imageValue);
                    } else if (docValue) {
                        answerObj.evidence = docValue.isLocal ? docValue.uri : String(docValue);
                    }

                    if (answerObj.answer || answerObj.evidence) {
                        answers.push(answerObj);
                    }
                });
            });

            const payload = {
                checklistId: checklistDetails.checklist._id,
                submissionId: submissionId || initialSubmissionId || undefined,
                status: "Pending",
                answers: answers,
                remarks: "pending",
                source: "app",
                filesToUpload,
            };
            console.log("it is the payload submit api ", payload)

            if (!isConnected) {
                // Offline Support (Requirement 3)
                await offlineSync.addToQueue(checklistDetails.checklist._id, 'Submit', payload);
                setIsSubmitModalVisible(false);
                setErrorMessage(''); // Clear stale error messages
                setSuccessTitle("Form Submitted!");
                setIsSuccessModalVisible(true);
                return;
            }
            

            console.log("it is the payload submit api ", JSON.stringify(payload, null, 2));

            const response = await apiService.post('/requester/checklist-submit', payload, token);
            if (response.success) {
                setIsSubmitModalVisible(false);
                setSuccessTitle("Checklist Submitted!");
                setIsSuccessModalVisible(true);
            } else {
                setIsSubmitModalVisible(false);
                // Store as ValidationFailed locally even if online to allow user fix (Requirement 5)
                setErrorMessage(response.message || "Submission failed validation.");
                setIsErrorModalVisible(true);
            }
        } catch (error: any) {
            console.error("Submit Error:", error);
            setIsSubmitModalVisible(false);
            setErrorMessage(error.message || "An unexpected error occurred");
            setIsErrorModalVisible(true);
        }
    };

    const handleSaveDraft = async () => {
        if (!checklistDetails || !token) return;

        const answers: any[] = [];
        try {
            const filesToUpload: any[] = [];
            // 1. Iterate through sections and questions to build the dynamic answers list
            checklistDetails.checklist.sections.forEach(section => {
                section.questions.forEach(question => {
                    const value = formValues[question._id];
                    const imageValue = formValues[question._id + '_image'];
                    const docValue = formValues[question._id + '_doc'];

                    if (value?.isLocal) {
                        filesToUpload.push({ questionId: question._id, type: 'main', file: value });
                    }
                    if (imageValue?.isLocal) {
                        filesToUpload.push({ questionId: question._id, type: 'image', file: imageValue });
                    }
                    if (docValue?.isLocal) {
                        filesToUpload.push({ questionId: question._id, type: 'doc', file: docValue });
                    }

                    const answerObj: any = {
                        questionId: question._id,
                        questionLabel: question.label,
                    };

                    answerObj.answer = (question.type === 'Date' && value instanceof Date)
                        ? formatDate(value)
                        : Array.isArray(value)
                            ? value.join(', ')
                            : (value?.isLocal)
                                ? value.uri // Placeholder
                                : (value !== undefined && value !== null ? String(value) : "");

                    if (imageValue) {
                        answerObj.evidence = imageValue.isLocal ? imageValue.uri : String(imageValue);
                    } else if (docValue) {
                        answerObj.evidence = docValue.isLocal ? docValue.uri : String(docValue);
                    }

                    if (answerObj.answer || answerObj.evidence) {
                        answers.push(answerObj);
                    }
                });
            });

            const payload = {
                checklistId: checklistDetails.checklist._id,
                submissionId: submissionId || initialSubmissionId || undefined,
                status: "Draft",
                answers: answers,
                remarks: "Saved as draft",
                source: "app",
                filesToUpload,
            };

            if (!isConnected) {
                // Offline Support (Requirement 2)
                await offlineSync.addToQueue(checklistDetails.checklist._id, 'Draft', payload);
                setIsSaveDraftModalVisible(false);
                setErrorMessage(''); // Clear stale error messages
                setSuccessTitle("Draft Saved!");
                setIsSuccessModalVisible(true);
                return;
            }

            console.log("Saving Draft Payload Online:", JSON.stringify(payload, null, 2));

            const response = await apiService.post('/requester/checklist-submit', payload, token);
            if (response.success) {
                setIsSaveDraftModalVisible(false);
                setSuccessTitle("Draft Saved!");
                setIsSuccessModalVisible(true);
            } else {
                setIsSaveDraftModalVisible(false);
                setErrorMessage(response.message || "Failed to save draft");
                setIsErrorModalVisible(true);
            }
        } catch (error: any) {
            console.error("Save Draft Error:", error);
            setIsSaveDraftModalVisible(false);
            setErrorMessage(error.message || "An unexpected error occurred");
            setIsErrorModalVisible(true);
        }
    };
console.log("it is the chekclist detalis " , checklistDetails , )
    return (
        <SafeAreaView style={styles.container} edges={[ 'left', 'right', 'bottom']}>
            <StatusBar barStyle="light-content" backgroundColor="#3F00B5" />

            {loading ? (
                <View style={styles.loadingContainer}>
                    <Text style={styles.loadingText}>Loading Checklist...</Text>
                </View>
            ) : checklistDetails ? (
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1 }}
                >
                    {/* Header */}
                    <View style={[styles.header ,{paddingTop: insets.top,}]}>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <SvgXml xml={back_icon} />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Fill Checklist</Text>
                        <View style={{ width: 20 }} />
                    </View>

                    {/* {!isConnected && (
                        <View style={styles.offlineBanner}>
                            <Text style={styles.offlineBannerText}>Offline Mode: Data will be synced automatically</Text>
                        </View>
                    )} */}

                    <ScrollView 
                        showsVerticalScrollIndicator={false} 
                        contentContainerStyle={styles.scrollContent}
                        keyboardShouldPersistTaps="handled"
                    >

                        {/* 1. Info Card - Display fetched data */}
                        <View style={styles.infoCard}>
                            <Text style={styles.infoTitle}>{checklistDetails?.checklist?.title || "Checklist"}</Text>
                            <Text style={styles.infoSub}>{checklistDetails?.checklist?.description || ''}</Text>
                            <View style={styles.infoFooter}>
                                <View style={styles.versionTag}>
                                    <Text style={styles.versionText}>V {checklistDetails?.checklist?.version ? `${parseFloat(checklistDetails.checklist.version).toFixed(1)}` : '1.0'}</Text>
                                </View>
                            </View>
                            <View style={styles.divider} />
                            <View style={styles.detailsContainer}>
                                <DetailRow label="Checklist ID" value={checklistDetails?.checklist?.checklistId} />
                                <DetailRow label="Created Date" value={checklistDetails?.createdOn  ? new Date(checklistDetails?.createdOn || checklistDetails?.checklist?.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', }) : 'N/A'} />
                                <DetailRow label="Assigned Date" value={checklistDetails?.assignedDate ? new Date(checklistDetails.assignedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', }) : 'N/A'} />
                                <DetailRow label="Plant" value={checklistDetails?.checklist?.plant?.plantName} />
                                <DetailRow label="Department" value={checklistDetails?.checklist?.department?.departmentName} />
                                <DetailRow label="Frequency" value={checklistDetails?.checklist?.frequency} />
                                <DetailRow label="Material" value={checklistDetails?.checklist?.material?.materialName} />
                            </View>
                            {checklistDetails?.checklist?.fromDate && (
                                <DetailRow label="From Date" value={new Date(checklistDetails.checklist.fromDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} />
                            )}
                            {checklistDetails?.checklist?.toDate && (
                                <DetailRow label="To Date" value={new Date(checklistDetails.checklist.toDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} />
                            )}
                        </View>

                        {offlineItem?.status === 'ValidationFailed' && (
                            <View style={styles.validationErrorCard}>
                                <Text style={styles.errorHeader}>Sync Validation Failed</Text>
                                <Text style={styles.errorSubText}>{offlineItem.errorMessage}</Text>
                                <Text style={styles.errorActionText}>Please review the fields and resubmit.</Text>
                            </View>
                        )}

                        {/* 3. Section-wise Progress */}
                        <View style={styles.sectionCard}>
                            <View style={styles.progressHeader}>
                                <Text style={styles.label}>Section-wise Progress</Text>
                                <Text style={styles.progressPercent}>{Math.round(progress)}%</Text>
                            </View>
                            <View style={styles.progressBarBg}>
                                <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
                            </View>
                            <Text style={styles.progressSubText}>{filledQuestionsCount} of {totalQuestionsCount} questions completed</Text>
                        </View>

                        {/* 2. Select Section Dropdown Trigger */}
                        <View style={styles.sectionCard}>
                            <Text style={styles.label}>Select Section</Text>
                            <TouchableOpacity
                                style={styles.dropdown}
                                onPress={() => setIsSectionExpanded(!isSectionExpanded)}
                                activeOpacity={0.8}
                            >
                                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                    <Text style={styles.dropdownText} numberOfLines={1}>
                                        {checklistDetails?.checklist?.sections[activeSectionIndex]
                                            ? `Section ${activeSectionIndex + 1}: ${checklistDetails.checklist.sections[activeSectionIndex].sectionName}`
                                            : 'Select a Section'}

                                        {checklistDetails?.checklist?.sections[activeSectionIndex] && (
                                            <Text style={[styles.sectionPercentText,]}>  {getSectionProgress(checklistDetails.checklist.sections[activeSectionIndex])}%</Text>
                                        )}
                                    </Text>

                                </View>
                                <SvgXml 
                                    xml={isSectionExpanded ? Chevron_Up : Chevron_Down} />
                            </TouchableOpacity>
                            {isSectionExpanded && (
                                <View style={styles.sectionOptionsContainer}>
                                    {checklistDetails?.checklist?.sections && checklistDetails.checklist.sections.length > 0 ? (
                                        checklistDetails.checklist.sections.map((section, index) => (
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

                        {/* Dynamic Questions for the Active Section */}
                        {checklistDetails?.checklist?.sections[activeSectionIndex] && (
                            <View key={checklistDetails.checklist.sections[activeSectionIndex]._id} style={styles.sectionCard}>
                                <View style={styles.formHeaderRow}>
                                    <Text style={styles.formTitle}>Section {activeSectionIndex + 1}: {checklistDetails.checklist.sections[activeSectionIndex].sectionName}</Text>
                                    <Text style={styles.formCount}> {/* Updated to use isQuestionFilled */}
                                        {checklistDetails.checklist.sections[activeSectionIndex].questions.filter(q => isQuestionFilled(q._id, q)).length} / {checklistDetails.checklist.sections[activeSectionIndex].questions.length}
                                    </Text>
                                </View>

                                {checklistDetails.checklist.sections[activeSectionIndex].questions.map((question, questionIndex) => (
                                    <View
                                        key={question._id}
                                        style={[styles.inputBox, showErrors && validationErrors[question._id] && styles.errorInputBox]}
                                    >
                                        <Text style={styles.inputLabel}>
                                            {questionIndex + 1}. {question.label} {question.required && <Text style={{ color: 'red' }}>*</Text>}
                                        </Text>

                                        {question.type === 'Text Input' && (
                                            <TextInput
                                                placeholder="Enter text..."
                                                style={[styles.textInput]}
                                                placeholderTextColor="#98A2B3"
                                                value={formValues[question._id] || ''}
                                                onChangeText={(text) => handleValueChange(question._id, text)}
                                            />
                                        )}

                                        {question.type === 'Number' && (
                                            <TextInput
                                                placeholder="Enter number..."
                                                keyboardType="numeric"
                                                style={[styles.textInput]}
                                                placeholderTextColor="#98A2B3"
                                                value={formValues[question._id] || ''}
                                                onChangeText={(text) => handleValueChange(question._id, text)}
                                            />
                                        )}

                                        {question.type === 'Date' && (
                                            <TouchableOpacity
                                                style={styles.datePickerInput}
                                                onPress={() => openDatePicker(question._id, formValues[question._id])}
                                            >
                                                <Text style={{ color: formValues[question._id] ? '#101828' : '#98A2B3' }}>
                                                    {formValues[question._id] ? formatDate(new Date(formValues[question._id])) : 'dd/mm/yyyy'}
                                                </Text>
                                                <SvgXml xml={Calendara_icon} />
                                            </TouchableOpacity>
                                        )}

                                      {question.type === 'Dropdown' && (
    <View>
        <TouchableOpacity
            style={styles.dropdownInput}
            onPress={() => openDropdownModal(question)}
        >
            <Text style={{ color: formValues[question._id] ? '#101828' : '#98A2B3' }}>
                {formValues[question._id] || 'Select an option'}
            </Text>
            <SvgXml xml={Chevron_Up} />
        </TouchableOpacity>

        {/* Selected option ke corresponding excel row data yahan reflect hoga */}
        {formValues[question._id] && question.meta?.excelRows && question.meta?.excelDisplayColumns && (() => {
            const matchedRow = getMatchedExcelRow(question, formValues[question._id]);
            if (!matchedRow) return null;

            return (
                <View style={styles.excelDataContainer}>
                    <Text style={{color: '#101828' , fontFamily: 'Arimo-Bold' , marginBottom: 8}}>Associated Details</Text>
                    {question.meta.excelDisplayColumns!.map((col: string) => (
                        <View key={col} style={styles.excelDataRow}>
                            <Text style={styles.excelDataLabel}>{col}</Text>
                            <Text style={styles.excelDataValue} numberOfLines={2}>
                                {matchedRow[col] !== undefined && matchedRow[col] !== null && matchedRow[col] !== ''
                                    ? String(matchedRow[col])
                                    : 'N/A'}
                            </Text>
                        </View>
                    ))}
                </View>
            );
        })()}
    </View>
)}

                                        {question.type === 'Radio' && (
                                            <View>
                                                {question.options.map((option, optIndex) => (
                                                    <TouchableOpacity
                                                        key={optIndex}
                                                        style={styles.checkboxRow}
                                                        onPress={() => handleValueChange(question._id, option)}
                                                    >
                                                        <View style={[
                                                            styles.radio,
                                                            formValues[question._id] === option && styles.radioSelected
                                                        ]} />
                                                        <Text style={styles.checkboxLabel}>{option}</Text>
                                                    </TouchableOpacity>
                                                ))}
                                            </View>
                                        )}

                                        {question.type === 'Checkbox' && (
                                            <View>
                                                {question.options.map((option, optIndex) => {
                                                    const selectedList = Array.isArray(formValues[question._id]) ? formValues[question._id] : [];
                                                    const isSelected = selectedList.includes(option);
                                                    return (
                                                        <TouchableOpacity
                                                            key={optIndex}
                                                            style={styles.checkboxRow}
                                                            onPress={() => {
                                                                let newList;
                                                                if (isSelected) {
                                                                    newList = selectedList.filter((item: string) => item !== option);
                                                                } else {
                                                                    newList = [...selectedList, option];
                                                                }
                                                                handleValueChange(question._id, newList);
                                                            }}
                                                        >
                                                            <View style={[styles.checkbox, isSelected && styles.checkboxSelected]} />
                                                            <Text style={styles.checkboxLabel}>{option}</Text>
                                                        </TouchableOpacity>
                                                    );
                                                })}
                                            </View>
                                        )}

                                        {(question.type === 'Image' || question.type === 'Photo Capture' || ((question.type === 'Text Input' || question.type === 'Number') && (question.meta as any)?.allowImageUpload)) && (
                                            <View>
                                                <TouchableOpacity
                                                    style={styles.uploadBtn}
                                                    onPress={() => openMediaPicker(question._id, 'Image')}
                                                >
                                                    <SvgXml xml={Camera_icon} />
                                                    <Text style={{ marginLeft: 10, color: '#0A0A0A' }}>
                                                        {(question.type === 'Text Input' || question.type === 'Number') 
                                                            ? (formValues[question._id + '_image'] ? "Change Image" : "Capture Image") 
                                                            : (formValues[question._id] ? "Change Image" : "Capture Image")}
                                                    </Text>
                                                </TouchableOpacity> 
                                                {(() => {
                                                    const imageValue = (question.type === 'Text Input' || question.type === 'Number') ? formValues[question._id + '_image'] : formValues[question._id];
                                                    const uri = imageValue?.isLocal ? imageValue.uri : imageValue;
                                                    return uri && (
                                                    <View style={styles.imagePreviewContainer}>
                                                        <Image 
                                                            source={{ uri: uri }} 
                                                            style={styles.imagePreview} 
                                                            resizeMode="cover" 
                                                        />
                                                    </View>
                                                );})()}
                                            </View>
                                        )}


                                        {(question.type === 'Document' || question.type === 'File Upload' || ((question.type === 'Text Input' || question.type === 'Number') && (question.meta as any)?.allowDocumentUpload)) && (
                                            (() => {
                                                const docValue = (question.type === 'Text Input' ? formValues[question._id + '_doc'] : formValues[question._id]);
                                                const uri = docValue?.isLocal ? docValue.uri : docValue;
                                                const isDocAnImage = typeof uri === 'string' && (
                                                    uri.split('?')[0].toLowerCase().endsWith('.jpg') ||
                                                    uri.split('?')[0].toLowerCase().endsWith('.jpeg') ||
                                                    uri.split('?')[0].toLowerCase().endsWith('.png')
                                                );

                                                const handlePress = () => openMediaPicker(question._id, question.type === 'Text Input' ? 'Document' : question.type);

                                                const getFileName = (url: string) => {
                                                    try {
                                                        const decodedUrl = decodeURIComponent(url);
                                                        return decodedUrl.substring(decodedUrl.lastIndexOf('/') + 1).split('?')[0];
                                                    } catch (e) {
                                                        return "Document Selected";
                                                    }
                                                };

                                                return (
                                                    <View>
                                                        <TouchableOpacity style={styles.uploadBtn} onPress={handlePress}>
                                                            <SvgXml xml={Download_icon} />
                                                            <Text style={styles.fileNameText} numberOfLines={1}>
                                                                {docValue ? "Change Document" : "Upload Document"}
                                                            </Text>
                                                        </TouchableOpacity>
                                                        {uri && (
                                                            <TouchableOpacity style={[styles.uploadBtn, {backgroundColor: '#f0f0f0', marginTop: 8}]} onPress={() => Linking.openURL(uri)}>
                                                                {isDocAnImage ? (
                                                                    <Image source={{ uri: uri }} style={{width: 24, height: 24, marginRight: 8}} resizeMode="cover" />
                                                                ) : (
                                                                    <SvgXml xml={Download_icon} />
                                                                )}
                                                                <Text style={[styles.fileNameText, {textDecorationLine: 'none'}]} numberOfLines={1}>
                                                                    {docValue?.name || getFileName(uri)}
                                                                </Text>
                                                            </TouchableOpacity>
                                                        )}
                                                    </View>
                                                );
                                            })()
                                        )}

                                        {question.type === 'Signature' && (
                                            <TextInput
                                                placeholder='Write your signature here...'
                                                placeholderTextColor={"#717182"}
                                                style={{ color: '#717182', fontFamily: 'Arimo-Regular', fontSize: 12 }}
                                                value={formValues[question._id] || ''}
                                                onChangeText={(text) => handleValueChange(question._id, text)}
                                            />
                                        )}

                                        {showErrors && validationErrors[question._id] && (
                                            <Text style={styles.errorText}>{validationErrors[question._id]}</Text>
                                        )}
                                    </View>
                                ))}
                            </View>
                        )}

                        <View style={{ height: 120 }} />
                    </ScrollView>

                    {/* Bottom Sticky Footer */}
                    <View style={styles.footer}>


                        <TouchableOpacity style={styles.saveDraftBtn} onPress={() => setIsSaveDraftModalVisible(true)}>
                            <Text style={styles.saveDraftText}>Save Draft</Text>
                        </TouchableOpacity>

                        {activeSectionIndex > 0 && (
                            <TouchableOpacity style={styles.saveDraftBtn} onPress={handlePrevious}>
                                <Text style={styles.saveDraftText}>Previous</Text>
                            </TouchableOpacity>
                        )}

                        <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
                            <Text style={styles.nextText}>
                                {activeSectionIndex === (checklistDetails?.checklist?.sections?.length || 0) - 1 ? 'Submit' : 'Next'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                    <DatePicker
                        modal
                        open={datePickerVisible}
                        date={tempDate}
                        mode="date"
                        minimumDate={minDate}
                        maximumDate={maxDate}
                        title="Select Date"
                        confirmText="Confirm"
                        cancelText="Cancel"
                        onConfirm={(date) => {
                            onConfirmDate(date);
                        }}
                        onCancel={() => {
                            setMinDate(undefined);
                            setMaxDate(undefined);
                            setDatePickerVisible(false);
                        }}
                    />
                    <Modal transparent visible={mediaPickerVisible} animationType="fade">
                        <Pressable style={styles.overlay} onPress={() => setMediaPickerVisible(false)}>
                            <View style={styles.modalContainer}>
                                <View style={styles.headermodal}>
                                    <Text style={styles.title}>Choose Source</Text>
                                    <TouchableOpacity onPress={() => setMediaPickerVisible(false)}>
                                        <Text style={{ fontSize: 20 }}>×</Text>
                                    </TouchableOpacity>
                                </View>

                                {currentMediaPickerType === 'Image' || currentMediaPickerType === 'Photo Capture' ? (
                                    <View style={styles.optionsRow}>
                                        <TouchableOpacity style={styles.option} onPress={handleCameraCapture}>
                                            <View style={styles.iconCircle}><SvgXml xml={Camerphoto_icon} width="30" height="30" /></View>
                                            <Text style={styles.optionText}>Camera</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity style={styles.option} onPress={handleGallerySelection}>
                                            <View style={styles.iconCircle}><SvgXml xml={Gallery_icon} width="30" height="30" /></View>
                                            <Text style={styles.optionText}>Gallery</Text>
                                        </TouchableOpacity>
                                    </View>
                                ) : (
                                    <View style={styles.optionsRow}>
                                        <TouchableOpacity style={styles.option} onPress={handleDocumentSelection}>
                                            <View style={styles.iconCircle}><SvgXml xml={Download_icon} width="30" height="30" /></View>
                                            <Text style={styles.optionText}>Document</Text>
                                        </TouchableOpacity>
                                    </View>
                                )}

                                <TouchableOpacity style={styles.cancelBtn} onPress={() => setMediaPickerVisible(false)}>
                                    <Text style={styles.cancelText}>Cancel</Text>
                                </TouchableOpacity>
                            </View>
                        </Pressable>
                    </Modal>

                    {/* Dropdown Modal */}
                    <Modal transparent visible={dropdownModalVisible} animationType="fade">
                        <Pressable style={styles.overlay} onPress={() => setDropdownModalVisible(false)}>
                            <View style={styles.modalContainer}>
                                <View style={styles.headermodal}>
                                    <Text style={styles.title}>Select {currentDropdownQuestion?.label}</Text>
                                    <TouchableOpacity onPress={() => setDropdownModalVisible(false)}>
                                        <Text style={{ fontSize: 20 }}>×</Text>
                                    </TouchableOpacity>
                                </View>
                                <TextInput
                                    placeholder="Search options..."
                                    placeholderTextColor="#98A2B3"
                                    style={styles.dropdownSearchInput}
                                    value={dropdownSearchText}
                                    onChangeText={setDropdownSearchText}
                                />
                                <ScrollView style={styles.sectionListScrollView}>
                                    {filteredDropdownOptions.length > 0 ? (
                                    filteredDropdownOptions.map((option, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            style={styles.dropdownOptionItem}
                                            onPress={() => selectDropdownOption(option)}
                                        >
                                            <Text style={styles.dropdownOptionText}>{option}</Text>
                                        </TouchableOpacity>
                                    )) ) : (
                                        <Text style={styles.noOptionsText}>No matching options found.</Text>
                                    )}

                                </ScrollView>
                                <TouchableOpacity style={styles.cancelBtn} onPress={() => setDropdownModalVisible(false)}>
                                    <Text style={styles.cancelText}>Cancel</Text>
                                </TouchableOpacity>
                            </View>
                        </Pressable>
                    </Modal>

                    {/* Save Draft Confirmation Modal */}
                    <Modal transparent visible={isSaveDraftModalVisible} animationType="fade">
                        <View style={styles.overlay}>
                            <View style={styles.saveModalContent}>
                                <View style={styles.saveIconWrapper}>
                                    <SvgXml
                                        xml={`<svg width="45" height="45" viewBox="0 0 24 24" fill="none" stroke="#3a73be" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>`}
                                    />
                                </View>
                                <Text style={styles.saveModalTitle}>Save to Draft?</Text>
                                <Text style={styles.saveModalText}>Do you want to save your current progress as a draft? You can continue filling this checklist later.</Text>

                                <View style={styles.saveModalButtons}>
                                    <TouchableOpacity
                                        style={styles.modalCancelBtnAction}
                                        onPress={() => setIsSaveDraftModalVisible(false)}
                                    >
                                        <Text style={styles.modalCancelBtnText}>Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.modalSaveBtnAction}
                                        onPress={handleSaveDraft}
                                    >
                                        <Text style={styles.modalSaveBtnText}>Save</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </Modal>
                    {/* Submit Confirmation Modal */}
                    <Modal transparent visible={isSubmitModalVisible} animationType="fade">
                        <View style={styles.overlay}>
                            <View style={styles.saveModalContent}>
                                <View style={styles.saveIconWrapper}>
                                    <SvgXml
                                        xml={`<svg width="45" height="45" viewBox="0 0 24 24" fill="none" stroke="#FF8A00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`}
                                    />
                                </View>
                                <Text style={styles.saveModalTitle}>Submit Checklist?</Text>
                                <Text style={styles.saveModalText}>Are you sure you want to submit this checklist? Once submitted, it will be sent for approval and cannot be edited.</Text>

                                <View style={styles.saveModalButtons}>
                                    <TouchableOpacity
                                        style={styles.modalCancelBtnAction}
                                        onPress={() => setIsSubmitModalVisible(false)}
                                    >
                                        <Text style={styles.modalCancelBtnText}>Cancel</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.modalSaveBtnAction, { backgroundColor: '#FF8A00' }]}
                                        onPress={handleSubmit}
                                    >
                                        <Text style={styles.modalSaveBtnText}>Submit</Text>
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
                                <Text style={styles.saveModalTitle}>Error!</Text>
                                <Text style={styles.saveModalText}>{errorMessage}</Text>

                                <View style={styles.saveModalButtons}>
                                    <TouchableOpacity
                                        style={[styles.modalSaveBtnAction, { backgroundColor: '#F04438', marginLeft: 0, width: '100%' }]}
                                        onPress={() => {
                                            setIsErrorModalVisible(false);
                                            setErrorMessage(''); // Clear error message when modal is closed
                                        }}
                                    >
                                        <Text style={styles.modalSaveBtnText}>Okay</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </Modal>

                    {/* Success Message Modal with "Okay" button */}
                    <Modal transparent visible={isSuccessModalVisible} animationType="fade">
                        <View style={styles.overlay}>
                            <View style={styles.saveModalContent}>
                                <View style={styles.saveIconWrapper}>
                                    <SvgXml
                                        xml={`<svg width="45" height="45" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`}
                                    />
                                </View>
                                <Text style={styles.saveModalTitle}>{successTitle}</Text>
                                <Text style={styles.saveModalText}>Your response has been processed successfully. You can now return to the dashboard.</Text>

                                {errorMessage ? <Text style={styles.offlineNoteText}>{errorMessage}</Text> : null}

                                <View style={styles.saveModalButtons}>
                                    <TouchableOpacity
                                        style={[styles.modalSaveBtnAction, { backgroundColor: '#16A34A', marginLeft: 0, width: '100%' }]}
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
                </KeyboardAvoidingView>
            ) : (
                // --- Checklist Not Found State ---
                <View style={{ flex: 1 , top: -100}}>
                    <View style={[styles.header, { paddingTop: insets.top }]}>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <SvgXml xml={back_icon} />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Checklist Not Found</Text>
                        <View style={{ width: 20 }} />
                    </View>
                    <View style={styles.notFoundContainer}>
                        <View style={styles.notFoundIconWrapper}>
                            <SvgXml xml={checklistNotFoundIcon} />
                        </View>
                        <Text style={styles.notFoundTitle}>Checklist Not Found</Text>
                        <Text style={styles.notFoundSubText}>
                            We couldn't find the checklist structure. It may have been deleted or you may not have permission to access it.
                        </Text>
                    </View>
                    <View style={[styles.footer , {width:'50%' , alignSelf:'center' , marginBottom:200}]}>
                        <TouchableOpacity style={[styles.nextBtn, { flex: 1  }]} onPress={() => navigation.goBack()}>
                            <Text style={styles.nextText}>Back to the checklist</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </SafeAreaView >
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    header: {
        backgroundColor: '#3F00B5',
        flexDirection: 'row',
        height:Platform.OS === 'ios' ? 100 : 80,
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20
    },
    headerTitle: { color: '#FFFFFF', fontSize: 18, fontFamily: 'Arimo-Bold' },
    backArrow: { color: 'white', fontSize: 24 },
    scrollContent: { padding: 16 },

    // Info Card
    infoCard: {
        borderWidth: 1,
        borderColor: '#EAECF0',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16
    },
    infoTitle: { fontSize: 16, fontFamily: 'Arimo-Bold', color: '#1E293B' },
    infoSub: { fontSize: 12, color: '#6A7282', marginTop: 4, lineHeight: 18, fontFamily: "Arimo-Regular" },
    infoFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
    divider: { height: 1, backgroundColor: '#EAECF0', marginVertical: 12 },
    detailsContainer: { marginTop: 8 },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 6,
    },
    detailLabel: {
        fontSize: 12,
        color: '#6A7282',
        fontFamily: 'Arimo-Regular',
    },
    detailValue: { fontSize: 12, color: '#1E293B', fontFamily: 'Arimo-Bold', maxWidth: '60%' },

    versionTag: {
        backgroundColor: '#3C00C61A',
        borderColor: '#3C00C6',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 10,
        borderWidth: 1
    },
    versionText: { color: '#3C00C6', fontSize: 10, fontFamily: 'Arimo-Regular' },
    updateText: { color: '#9CA3AF', fontSize: 11, fontFamily: 'Arimo-Regular' },

    // Section/Progress Cards
    sectionCard: {
        borderWidth: 1,
        borderColor: '#EAECF0',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16
    },
    label: { fontSize: 14, fontFamily: "Arimo-Bold", color: '#1E293B', marginBottom: 8, marginTop: 10 },
    dropdown: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: '#F2EFFF',
        padding: 12,
        alignItems: 'center',
        borderRadius: 8
    },
    dropdownInput: { // New style for dropdown input
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#D0D5DD',
        paddingVertical: 5,
    },

    dropdownText: { fontSize: 12, color: '#0A0A0A', flex: 1, fontFamily: 'Arimo-Regular' },
    sectionPercentText: { fontSize: 12, color: '#3C00C6', fontFamily: 'Arimo-Bold', marginLeft: 10 },
    percentText: { fontSize: 12, color: '#3C00C6', fontFamily: 'Arimo-Regular' },
    sectionOptionsContainer: { marginTop: 8 },

    progressHeader: { flexDirection: 'row', justifyContent: 'space-between' },
    progressPercent: { color: '#3F00B5', fontWeight: 'bold' },
    progressBarBg: { height: 8, backgroundColor: '#EAECF0', borderRadius: 4, marginVertical: 10 },
    progressBarFill: { height: '100%', backgroundColor: '#3F00B5', borderRadius: 4 },
    progressSubText: { fontSize: 12, color: '#6A7282', fontFamily: 'Arimo-Regular' },

    // Form Items
    formHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
    formTitle: { fontSize: 14, fontFamily: 'Arimo-Bold', color: '#1E293B' },
    formCount: { fontSize: 12, color: '#98A2B3' },

    inputBox: {
        backgroundColor: '#F2EFFF',
        padding: 15,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E4E7EC'
    },
    errorInputBox: {
        borderColor: '#FDA29B', // Red border for error
        backgroundColor: '#FEF3F2', // Light red background for error
    },
    errorBannerBox: {
        position: 'absolute',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#FF0000',
        width: '90%', // Added width to make it 90%
        top: 100, // Header के ठीक नीचे
        borderRadius: 10,
        paddingHorizontal: 20,
        paddingVertical: 12,
        alignSelf: 'center',
        zIndex: 9999,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    errorBannerIconCircle: {
        width: 20,
        height: 20,
        borderWidth: 1,
        borderRadius: 10,
        borderColor: '#F04438',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    errorBannerIconText: { color: '#FF0000', fontWeight: 'bold', fontSize: 14, lineHeight: 18 },
    errorBannerText: { color: '#FF0000', fontSize: 14, fontFamily: 'Arimo-Regular', textAlign: 'center' },
    errorText: { color: '#D92D20', fontSize: 11, marginTop: 8, fontFamily: 'Arimo-Regular' },
    inputLabel: { fontSize: 11, color: '#1E293B', marginBottom: 10, fontFamily: 'Arimo-Bold' },
    textInput: { borderBottomWidth: 1, borderBottomColor: '#D0D5DD', paddingVertical: 5, color: '#101828', fontFamily: 'Arimo-Regular' },

    radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: '#D0D5DD', marginRight: 10, backgroundColor: 'white' },
    radioSelected: { backgroundColor: '#3F00B5', borderColor: '#3F00B5' },

    dropdownOptionItem: { paddingVertical: 12, paddingHorizontal: 15, borderBottomWidth: 1, borderBottomColor: '#EEE' },
    dropdownOptionText: { fontSize: 14, color: '#000', fontFamily: 'Arimo-Regular' },
    datePickerInput: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#D0D5DD', paddingVertical: 5 },

    checkboxRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
    checkbox: { width: 18, height: 18, borderRadius: 4, borderWidth: 1, borderColor: '#D0D5DD', marginRight: 10, backgroundColor: 'white' },
    checkboxSelected: { backgroundColor: '#3F00B5', borderColor: '#3F00B5' },
    checkboxLabel: { fontSize: 13, color: '#475467' },

    offlineBanner: {
        backgroundColor: '#FEF0C7',
        paddingVertical: 8,
        alignItems: 'center',
    },
    offlineBannerText: {
        color: '#B54708',
        fontSize: 12,
        fontFamily: 'Arimo-Bold',
    },
    validationErrorCard: {
        backgroundColor: '#FEF3F2',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#FDA29B',
    },
    errorHeader: { color: '#B42318', fontFamily: 'Arimo-Bold', fontSize: 14 },
    errorSubText: { color: '#B42318', fontSize: 12, marginTop: 4, fontFamily: 'Arimo-Regular' },
    errorActionText: { color: '#B42318', fontSize: 11, marginTop: 8, fontFamily: 'Arimo-Bold', fontStyle: 'italic' },
    offlineNoteText: { color: '#667085', fontSize: 12, marginTop: -15, marginBottom: 20, textAlign: 'center', fontStyle: 'italic' },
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
    uploadBtnImageFilled: {
        padding: 0, // Remove padding when showing image
        flexDirection: 'column', // Allow image to fill vertically
        alignItems: 'stretch', // Stretch image to fill width
        height: 150, // Give it a fixed height
    },
    imagePreviewContainer: { marginTop: 10, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: '#D0D5DD' },
    imagePreview: { width: '100%', height: 150 },
    fileNameText: {
        marginLeft: 10,
        color: '#0A0A0A',
        fontFamily: 'Inter_18pt-SemiBold',
        flexShrink: 1,
        textDecorationLine: 'underline'
    },

    // Footer
    footer: {
        position: 'absolute',
        bottom: 0,
        flexDirection: 'row',
        width: '100%',
        backgroundColor: 'white',
        paddingHorizontal: 15,
        paddingVertical: 20,
        gap: 10
    },
    saveDraftBtn: {
        flex: 1,
        height: 48,
        borderWidth: 1,
        borderColor: '#D0D5DD',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },
    saveDraftText: { fontFamily: 'Arimo-Bold', color: '#0A0A0A', fontSize: 15 },
    nextBtn: {
        flex: 1,
        height: 48,
        backgroundColor: '#3F00B5',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },
    nextText: { color: '#FFFFFF', fontWeight: 'bold', fontFamily: 'Arimo-Bold', fontSize: 15 },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalContainer: { width: '90%', backgroundColor: 'white', borderRadius: 20, padding: 20 },
    headermodal: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    title: { fontSize: 16, fontWeight: 'bold', color: '#000' },
    optionsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
    option: { alignItems: 'center' },
    iconCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#F2EFFF', justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
    optionText: { fontSize: 14, color: '#000' },
    cancelBtn: { backgroundColor: '#F2EFFF', borderRadius: 25, padding: 12, alignItems: 'center' }, // Corrected style name
    cancelText: { color: '#3F00B5', fontWeight: 'bold' }, // Corrected style name

    // New styles for loading
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: { fontSize: 18, color: '#3F00B5', fontFamily: 'Arimo-Bold' },
    selectedSectionOption: { backgroundColor: '#E8EFFF' },
    modalTitleText: { fontSize: 18, fontFamily: 'Arimo-Bold', color: '#101828' },
    sectionListScrollView: {
        maxHeight: 250, // Ensure it has a max height
        borderWidth: 1, // Add border to visualize bounds
        borderColor: '#DDD', // Light border color
        borderRadius: 8,
        marginTop: 10,
        marginBottom: 10,
    },
    dropdownSearchInput: {
        borderWidth: 1,
        borderColor: '#D0D5DD',
        borderRadius: 8,
        marginBottom: 10, // Space from cancel button
        paddingHorizontal: 10,
        paddingVertical: 10,
        fontSize: 14,
        color: '#0A0A0A',
        fontFamily: 'Arimo-Regular',
    },
    saveModalContent: { width: '90%', backgroundColor: 'white', borderRadius: 20, padding: 24, alignItems: 'center' },
    saveIconWrapper: { marginBottom: 15 },
    saveModalTitle: { fontSize: 20, fontFamily: 'Arimo-Bold', color: '#101828', marginBottom: 10 },
    saveModalText: { fontSize: 14, fontFamily: 'Arimo-Regular', color: '#667085', textAlign: 'center', marginBottom: 25 },
    saveModalButtons: { flexDirection: 'row', width: '100%', justifyContent: 'space-between' },
    modalCancelBtnAction: { flex: 1, height: 48, backgroundColor: 'white', borderWidth: 1, borderColor: '#D0D5DD', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
    modalCancelBtnText: { color: '#344054', fontFamily: 'Arimo-Bold', fontSize: 16 },
    modalSaveBtnAction: { flex: 1, height: 48, backgroundColor: '#F35B04', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
    modalSaveBtnText: { color: 'white', fontFamily: 'Arimo-Bold', fontSize: 16 },
    notFoundContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 30 },
    notFoundIconWrapper: {
        width: 80, height: 80, borderRadius: 40, backgroundColor: '#F2EFFF',
        justifyContent: 'center', alignItems: 'center', marginBottom: 24
    },
    notFoundTitle: { fontSize: 20, fontFamily: 'Arimo-Bold', color: '#101828', marginBottom: 12 },
    notFoundSubText: { fontSize: 14, fontFamily: 'Arimo-Regular', color: '#667085', textAlign: 'center' },
    noOptionsText: { padding: 15, textAlign: 'center', color: '#6A7282' },
    excelDataContainer: {
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECF0',
    borderRadius: 8,
    padding: 10,
},
excelDataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
},
excelDataLabel: {
    fontSize: 11,
    color: '#6A7282',
    fontFamily: 'Arimo-Regular',
    flex: 1,
},
excelDataValue: {
    fontSize: 11,
    color: '#1E293B',
    fontFamily: 'Arimo-Bold',
    flex: 1.2,
    textAlign: 'right',
},

});

export default FillChecklist;