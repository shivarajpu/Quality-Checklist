import React, { useState, useEffect, useCallback, useMemo, memo } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    FlatList,
    StatusBar,
    RefreshControl,
    ActivityIndicator,
    Alert,
    Platform,
    Modal,
    PermissionsAndroid,
} from 'react-native';
import { SafeAreaView , useSafeAreaInsets} from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { back_icon, Filter_icon, Download_icon } from '../../../../assets/svg';
import { apiService, getFullUrl } from '../../../../api/apiService';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { BASE_URL } from '@env';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../redux/store';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import DatePicker from 'react-native-date-picker';

// --- SVGs ---
const plantIcon = `<svg width="14" height="13" viewBox="0 0 14 13" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.035 1.56C12.8979 1.50248 12.7467 1.48746 12.6009 1.51688C12.4551 1.5463 12.3216 1.6188 12.2175 1.725L10.5 3.4425V2.25C10.5 1.95 10.32 1.6725 10.035 1.56C9.89788 1.50248 9.74665 1.48746 9.6009 1.51688C9.45514 1.5463 9.32158 1.6188 9.2175 1.725L7.5 3.4425V2.25C7.5 1.95 7.32 1.6725 7.035 1.56C6.89788 1.50248 6.74665 1.48746 6.6009 1.51688C6.45514 1.5463 6.32158 1.6188 6.2175 1.725L4.5 3.4425V0.75C4.5 0.3375 4.1625 0 3.75 0H0.75C0.3375 0 0 0.3375 0 0.75V12C0 12.4125 0.3375 12.75 0.75 12.75H12.75C13.1625 12.75 13.5 12.4125 13.5 12V2.25C13.5 1.95 13.32 1.6725 13.035 1.56ZM4.5 10.125H3V7.875H4.5V10.125ZM7.5 10.125H6V7.875H7.5V10.125ZM10.5 10.125H9V7.875H10.5V10.125Z" fill="#3C00C6"/></svg>`;
const deptIcon = `<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 0H9C9.39782 0 9.77935 0.158035 10.0607 0.43934C10.342 0.720644 10.5 1.10218 10.5 1.5V3H13.5C13.8978 3 14.2794 3.15804 14.5607 3.43934C14.842 3.72064 15 4.10218 15 4.5V12.75C15 13.1478 14.842 13.5294 14.5607 13.8107C14.2794 14.092 13.8978 14.25 13.5 14.25H1.5C1.10218 14.25 0.720644 14.092 0.43934 13.8107C0.158035 13.5294 0 13.1478 0 12.75V4.5C0 3.6675 0.6675 3 1.5 3H4.5V1.5C4.5 0.6675 5.1675 0 6 0ZM9 3V1.5H6V3H9Z" fill="#3C00C6"/></svg>`;
const categoryIcon = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.56875 7.10635L8.3625 2.5501C8.4375 2.4251 8.53125 2.33435 8.64375 2.27785C8.75625 2.22135 8.875 2.19335 9 2.19385C9.125 2.19435 9.24375 2.2226 9.35625 2.2786C9.46875 2.3346 9.5625 2.4251 9.6375 2.5501L12.4313 7.10635C12.5063 7.23135 12.5438 7.3626 12.5438 7.5001C12.5438 7.6376 12.5125 7.7626 12.45 7.8751C12.3875 7.9876 12.3 8.07835 12.1875 8.14735C12.075 8.21635 11.9438 8.2506 11.7938 8.2501H6.20625C6.05625 8.2501 5.925 8.21585 5.8125 8.14735C5.7 8.07885 5.6125 7.9881 5.55 7.8751C5.4875 7.7621 5.45625 7.6371 5.45625 7.5001C5.45625 7.3631 5.49375 7.23185 5.56875 7.10635ZM13.125 16.5001C12.1875 16.5001 11.3907 16.1721 10.7347 15.5161C10.0787 14.8601 9.7505 14.0631 9.75 13.1251C9.7495 12.1871 10.0777 11.3904 10.7347 10.7349C11.3917 10.0794 12.1885 9.7511 13.125 9.7501C14.0615 9.7491 14.8585 10.0774 15.516 10.7349C16.1735 11.3924 16.5015 12.1891 16.5 13.1251C16.4985 14.0611 16.1705 14.8581 15.516 15.5161C14.8615 16.1741 14.0645 16.5021 13.125 16.5001ZM2.25 15.3751V10.8751C2.25 10.6626 2.322 10.4846 2.466 10.3411C2.61 10.1976 2.788 10.1256 3 10.1251H7.5C7.7125 10.1251 7.89075 10.1971 8.03475 10.3411C8.17875 10.4851 8.2505 10.6631 8.25 10.8751V15.3751C8.25 15.5876 8.178 15.7659 8.034 15.9099C7.89 16.0539 7.712 16.1256 7.5 16.1251H3C2.7875 16.1251 2.6095 16.0531 2.466 15.9091C2.3225 15.7651 2.2505 15.5871 2.25 15.3751Z" fill="#3C00C6"/></svg>`;
const freqIcon = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 6.7501C15.1837 6.75013 15.361 6.81757 15.4983 6.93964C15.6356 7.06171 15.7233 7.22991 15.7448 7.41235L15.75 7.5001V11.2501C15.75 12.0198 15.4542 12.76 14.9237 13.3177C14.3932 13.8754 13.6687 14.2079 12.9 14.2464L12.75 14.2501H6.08025L6.06525 14.5614L6.03975 14.9506C6.0195 15.2101 5.77575 15.3684 5.5665 15.2581L5.337 15.1351L5.067 14.9829L4.9185 14.8951L4.596 14.6979L4.42425 14.5876L4.077 14.3551L3.9195 14.2449L3.63675 14.0401L3.4005 13.8601L3.30075 13.7821C3.12375 13.6411 3.132 13.3576 3.318 13.2106L3.528 13.0479L3.783 12.8589L4.083 12.6474L4.425 12.4186L4.7715 12.2004L5.0835 12.0136L5.35725 11.8599L5.5875 11.7361C5.79375 11.6289 6.01575 11.7631 6.036 12.0061L6.05475 12.2664L6.07275 12.5776L6.08025 12.7501H12.75C13.1284 12.7502 13.4929 12.6073 13.7704 12.35C14.0479 12.0927 14.2179 11.74 14.2463 11.3626L14.25 11.2501V7.5001C14.25 7.30119 14.329 7.11042 14.4697 6.96977C14.6103 6.82912 14.8011 6.7501 15 6.7501ZM12.4335 2.74135L12.663 2.8651L12.933 3.01735L13.0815 3.1051L13.404 3.30235L13.5758 3.4126L13.923 3.6451L14.0805 3.75535L14.3632 3.9601L14.5995 4.1401L14.6993 4.2181C14.8763 4.3591 14.868 4.6426 14.682 4.7896L14.472 4.95235L14.217 5.14135L13.917 5.35285L13.575 5.5816L13.2285 5.79985L12.9165 5.9866L12.6427 6.14035L12.4125 6.2641C12.2062 6.37135 11.9835 6.2371 11.964 5.9941L11.9452 5.73385L11.9272 5.4226L11.9198 5.2501H5.25C4.85218 5.2501 4.47064 5.40814 4.18934 5.68944C3.90804 5.97075 3.75 6.35228 3.75 6.7501V10.5001C3.75 10.699 3.67098 10.8898 3.53033 11.0304C3.38968 11.1711 3.19891 11.2501 3 11.2501C2.80109 11.2501 2.61032 11.1711 2.46967 11.0304C2.32902 10.8898 2.25 10.699 2.25 10.5001V6.7501C2.25 5.95445 2.56607 5.19139 3.12868 4.62878C3.69129 4.06617 4.45435 3.7501 5.25 3.7501H11.9198L11.9347 3.43885L11.9513 3.16885L11.9602 3.0496C11.9805 2.7901 12.2242 2.6311 12.4335 2.74135Z" fill="#3C00C6"/></svg>`;
const searchIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a0a0a0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
const whiteDownloadIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;

const calendarIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
const cancelCircleIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;

// --- Figma Download Modal Specific Icons ---
const pdfExportIcon = `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M26 2H10C8.89543 2 8 2.89543 8 4V22H26C27.1046 22 28 21.1046 28 20V4C28 2.89543 27.1046 2 26 2Z" fill="#3C00C6" opacity="0.1"/><path d="M6 8H4C2.89543 8 2 8.89543 2 10V28C2 29.1046 2.89543 30 4 30H22C23.1046 30 24 29.1046 24 28V26" stroke="#3C00C6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 2H10C8.89543 2 8 2.89543 8 4V22H26C27.1046 22 28 21.1046 28 20V4C28 2.89543 27.1046 2 26 2Z" stroke="#3C00C6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 9V15M18 10.5C18.5 10.5 19.5 10.5 20.5 11.5C21.5 12.5 21.5 13.5 20.5 14C19.5 14.5 18 14.5 18 14.5V9H21" stroke="#3C00C6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const excelExportIcon = `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M26 2H10C8.89543 2 8 2.89543 8 4V22H26C27.1046 22 28 21.1046 28 20V4C28 2.89543 27.1046 2 26 2Z" fill="#3C00C6" opacity="0.1"/><path d="M6 8H4C2.89543 8 2 8.89543 2 10V28C2 29.1046 2.89543 30 4 30H22C23.1046 30 24 29.1046 24 28V26" stroke="#3C00C6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 2H10C8.89543 2 8 2.89543 8 4V22H26C27.1046 22 28 21.1046 28 20V4C28 2.89543 27.1046 2 26 2Z" stroke="#3C00C6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 10L20 14M20 10L14 14" stroke="#3C00C6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// --- Memoized Icon Components ---
const PlantIcon = memo(() => <SvgXml xml={plantIcon} width={16} height={16} />);
const CategoryIcon = memo(() => <SvgXml xml={categoryIcon} width={16} height={16} />);
const DeptIcon = memo(() => <SvgXml xml={deptIcon} width={16} height={16} />);
const FreqIcon = memo(() => <SvgXml xml={freqIcon} width={16} height={16} />);

export default function ReportsScreen() {
     const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const token = useSelector((state: RootState) => state.auth.token);
    const loggedInUserId = useSelector((state: RootState) => state.auth.id);

    // --- Filter Modal States ---
    const [filterVisible, setFilterVisible] = useState(false);
    const [activeTab, setActiveTab] = useState<'date' | 'plant' | 'status'>('date');
    const [plants, setPlants] = useState<any[]>([]);
    const [selectedPlants, setSelectedPlants] = useState<string[]>([]);
    const [selectedStatus, setSelectedStatus] = useState<string>('All');
    const [fromDate, setFromDate] = useState(new Date(new Date().setMonth(new Date().getMonth() - 1)));
    const [toDate, setToDate] = useState(new Date());
    const [openFrom, setOpenFrom] = useState(false);
    const [openTo, setOpenTo] = useState(false);
    const [quickRange, setQuickRange] = useState<string | null>(null); // State for quick date range selection

    const [appliedFilters, setAppliedFilters] = useState({
        fromDate: new Date(new Date().setMonth(new Date().getMonth() - 1)),
        toDate: new Date(),
        plants: [] as string[],
        status: 'All',
    });

    const isDefaultDateRange = () => {
        const defaultFrom = new Date(new Date().setMonth(new Date().getMonth() - 1));
        return appliedFilters.fromDate.toDateString() === defaultFrom.toDateString() && appliedFilters.toDate.toDateString() === new Date().toDateString();
    };

    const isFilterActive =
        appliedFilters.status !== 'All' || appliedFilters.plants.length > 0 || searchText !== '' || !isDefaultDateRange();

    // --- Download Modal State ---
    const [downloadVisible, setDownloadVisible] = useState(false);

    // --- Success Toast State ---
    const [toastVisible, setToastVisible] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const showSuccessToast = (msg: string) => {
        setToastMessage(msg);
        setToastVisible(true);
        setTimeout(() => setToastVisible(false), 3000);
    };

    // Debounce search text to avoid excessive API calls
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchText);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchText]);

    const formatDateForAPI = (date: Date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    };

    const fetchReports = async (showRefresh = false) => {
        if (showRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            const queryParams = [];
            queryParams.push(`page=1`);
            queryParams.push(`limit=10`);
            queryParams.push(`search=${encodeURIComponent(debouncedSearch)}`);

            if (appliedFilters.plants.length > 0) {
                queryParams.push(`plant=${appliedFilters.plants[0]}`);
            }

            if (appliedFilters.status !== 'All') {
                queryParams.push(`status=${appliedFilters.status}`);
            }

            queryParams.push(`dateFrom=${formatDateForAPI(appliedFilters.fromDate)}`);
            queryParams.push(`dateTo=${formatDateForAPI(appliedFilters.toDate)}`);

            const url = `/approver/reports/detailed?${queryParams.join('&')}`;
            console.log("REPORTS SCREEN: Calling API ->", url);

            const response = await apiService.get(url, token);
            if (response.success) {
                console.log("REPORTS SCREEN: API Response Data ->", JSON.stringify(response.data, null, 2));
                setReports(response.data.submissions || []);
            }
        } catch (error) {
            console.error("Fetch Reports Error:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const fetchLookups = async () => {
        try {
            const response = await apiService.get('/approver/master-data', token);
            if (response.success) {
                setPlants(response.data.plants || []);
            }
        } catch (error) {
            console.error("Lookup fetch error", error);
        }
    };

    useEffect(() => {
        fetchReports();
    }, [token, appliedFilters, debouncedSearch]);



    useEffect(() => {
        fetchLookups();
    }, [token]);

    const onRefresh = useCallback(() => {
        fetchReports(true);
    }, [token]);

    const handleApplyFilters = () => {
        setAppliedFilters({
            fromDate: fromDate,
            toDate: toDate,
            plants: selectedPlants,
            status: selectedStatus,
        });
        setFilterVisible(false);
    };

    const handleResetFilters = () => {
        const defaultFrom = new Date(new Date().setMonth(new Date().getMonth() - 1));
        const defaultTo = new Date();
        setFromDate(defaultFrom);
        setToDate(defaultTo);
        setQuickRange(null);
        setSelectedPlants([]);
        setSelectedStatus('All');
        setAppliedFilters({
            fromDate: defaultFrom,
            toDate: defaultTo,
            plants: [],
            status: 'All',
        });
    };

    useFocusEffect(
        useCallback(() => {
            setSearchText('');
            handleResetFilters();
        }, [])
    );

    const handleQuickRangeSelect = (range: string) => {
        setQuickRange(range);
        const now = new Date();
        let start = new Date();
        if (range === 'Today') {
            start.setHours(0, 0, 0, 0);
        } else if (range === 'This Week') {
            const day = now.getDay();
            const diff = now.getDate() - day + (day === 0 ? -6 : 1);
            start = new Date(now.setDate(diff));
            start.setHours(0, 0, 0, 0);
        } else if (range === 'This Month') {
            start = new Date(now.getFullYear(), now.getMonth(), 1);
        }
        setFromDate(start);
        setToDate(new Date());
    };

    // --- Export Handler Placeholders ---
    const handleExportPDF = async () => {
        setDownloadVisible(false);

        try {
            // Android permission check for legacy versions
            if (Platform.OS === 'android' && Platform.Version < 33) {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
                    {
                        title: 'Storage Permission',
                        message: 'App needs access to your storage to download the report.',
                        buttonNeutral: 'Ask Me Later',
                        buttonNegative: 'Cancel',
                        buttonPositive: 'OK',
                    }
                );
                if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                    Alert.alert('Permission Denied', 'Storage permission is required to download the report.');
                    return;
                }
            }

            setLoading(true);
            const fileName = `Checklist_Report_${Date.now()}.pdf`;
            const { fs } = ReactNativeBlobUtil;

            // Use DownloadDir for Android to ensure system visibility
            const destPath = Platform.OS === 'android'
                ? `${fs.dirs.DownloadDir}/${fileName}`
                : `${fs.dirs.DocumentDir}/${fileName}`;

            const url = getFullUrl(`/approver/reports/export?format=pdf&search=${encodeURIComponent(debouncedSearch)}&dateFrom=${formatDateForAPI(appliedFilters.fromDate)}&dateTo=${formatDateForAPI(appliedFilters.toDate)}${appliedFilters.plants.length > 0 ? `&plant=${appliedFilters.plants[0]}` : ''}${appliedFilters.status !== 'All' ? `&status=${appliedFilters.status}` : ''}`);

            console.log("Downloading PDF to:", destPath);

            const res = await ReactNativeBlobUtil.config({
                path: destPath,
                fileCache: false, // Don't use internal cache, write directly to path
            }).fetch('GET', url, {
                Authorization: `Bearer ${token}`,
            });

            if (res.info().status === 200) {
                const filePath = res.path();
                if (Platform.OS === 'ios') {
                    ReactNativeBlobUtil.ios.previewDocument(filePath);
                } else {
                    await ReactNativeBlobUtil.android.addCompleteDownload({
                        title: fileName,
                        description: 'Downloading Checklist Report',
                        mime: 'application/pdf',
                        path: filePath,
                        showNotification: true,
                    });
                    showSuccessToast("PDF report downloaded successfully.");
                }
            } else {
                console.log("PDF download failed with status:", res.info().status);
                Alert.alert("Download Failed", `The server returned status: ${res.info().status}. Please check the URL and filters.`);
            }
        } catch (error) {
            console.error("PDF Download Error:", error);
            Alert.alert("Error", "An unexpected error occurred while downloading the PDF.");
        } finally {
            setLoading(false);
        }
    };

    const handleExportExcel = async () => {
        setDownloadVisible(false);

        try {
            if (Platform.OS === 'android' && Platform.Version < 33) {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
                );
                if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                    Alert.alert('Permission Denied', 'Storage permission is required to download the report.');
                    return;
                }
            }

            setLoading(true);
            const fileName = `Checklist_Report_${Date.now()}.xlsx`;
            const { fs } = ReactNativeBlobUtil;

            const destPath = Platform.OS === 'android'
                ? `${fs.dirs.DownloadDir}/${fileName}`
                : `${fs.dirs.DocumentDir}/${fileName}`;

            const url = getFullUrl(`/approver/reports/export?format=excel&search=${encodeURIComponent(debouncedSearch)}&dateFrom=${formatDateForAPI(appliedFilters.fromDate)}&dateTo=${formatDateForAPI(appliedFilters.toDate)}${appliedFilters.plants.length > 0 ? `&plant=${appliedFilters.plants[0]}` : ''}${appliedFilters.status !== 'All' ? `&status=${appliedFilters.status}` : ''}`);

            console.log("Downloading Excel to:", destPath);

            const res = await ReactNativeBlobUtil.config({
                path: destPath,
                fileCache: false,
            }).fetch('GET', url, {
                Authorization: `Bearer ${token}`,
            });

            if (res.info().status === 200) {
                const filePath = res.path();
                if (Platform.OS === 'ios') {
                    ReactNativeBlobUtil.ios.previewDocument(filePath);
                } else {
                    await ReactNativeBlobUtil.android.addCompleteDownload({
                        title: fileName,
                        description: 'Downloading Excel Report',
                        mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                        path: filePath,
                        showNotification: true,
                    });
                    showSuccessToast("Excel report downloaded successfully.");
                }
            } else {
                console.log("Excel download failed with status:", res.info().status);
                Alert.alert("Download Failed", `Server returned status: ${res.info().status}`);
            }
        } catch (error) {
            console.error("Excel Download Error:", error);
            Alert.alert("Error", "An unexpected error occurred while downloading the Excel.");
        } finally {
            setLoading(false);
        }
    };

    const renderReportCard = useCallback(({ item }: { item: any }) => {
        const isCompleted = item.status === 'Completed' || item.status === 'Approved';
        const isRejected = item.status === 'Rejected';

        let showReview = false;
        // Only show "Review" button if the item is pending/in progress AND
        // the current logged-in user is an approver for the current pending level.
        if ((item.status === 'Pending' || item.status === 'In Progress')) {
            const currentApprovalLevel = item.approvals?.find((app: any) => app.levelNumber === item.currentLevel);
            if (currentApprovalLevel && currentApprovalLevel.status === 'Pending') {
                showReview = currentApprovalLevel.approvers?.some((approver: any) => approver._id === loggedInUserId);
            }
        }

        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.reportCode}>#{item.checklist?.checklistId || item.submissionId || "N/A"}</Text>
                    <View style={[
                        styles.statusBadge,
                        isCompleted ? styles.completedBadge : isRejected ? styles.rejectedBadge : styles.pendingBadge,
                        item.status === 'In Progress' && styles.pendingBadge
                    ]}>
                        <Text style={[
                            styles.statusText,
                            isCompleted ? styles.completedText : isRejected ? styles.rejectedText : styles.pendingText,
                            item.status === 'In Progress' && styles.pendingText
                        ]}>
                            {item.status || "N/A"}
                        </Text>
                    </View>
                </View>

                <Text style={styles.cardTitle}>{item.checklist?.title || "N/A"}</Text>

                <View style={styles.badgeRow}>
                    <View style={styles.priorityBadge}>
                        <Text style={styles.priorityText}>{item.checklist?.priority || "N/A"}</Text>
                    </View>
                    <View style={styles.versionBadge}>
                        <Text style={styles.versionText}>{item.checklist?.version !== undefined ? `V ${parseFloat(item.checklist.version).toFixed(1)}` : "N/A"}</Text>
                    </View>
                </View>

                <View style={styles.gridRow}>
                    <View style={styles.gridItem}>
                        <PlantIcon />
                        <Text style={styles.gridText}>
                    {item.plant ? `${item.plant.plantCode} - ${item.plant.plantName}` : "N/A"}
                        </Text>
                    </View>
                    <View style={styles.gridItem}>
                        <CategoryIcon />
                        <Text style={styles.gridText}>{item.category?.categoryName || "N/A"}</Text>
                    </View>
                </View>

                <View style={styles.gridRow}>
                    <View style={styles.gridItem}>
                        <DeptIcon />
                        <Text style={styles.gridText}>{item.department?.departmentName || "N/A"}</Text>
                    </View>
                    <View style={styles.gridItem}>
                        <FreqIcon />
                        <Text style={styles.gridText}>{item.frequency || "N/A"}</Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={styles.viewButton}
                    onPress={() => {
                        if (showReview) {
                            navigation.navigate("ReviewChecklist", { id: item._id });
                        } else {
                            const checklistId = item.checklist?._id;
                            navigation.navigate("ViewChecklist", {
                                id: checklistId,
                                submissionId: item._id,
                                checklistId: checklistId
                            });
                        }
                    }}
                >
                    <Text style={styles.viewButtonText}>{showReview ? 'Review' : 'View'}</Text>
                </TouchableOpacity>
            </View>
        );
    }, [navigation]);

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom',]}>

            {/* Success Toast */}
            {toastVisible && (
                <View style={styles.toastContainer}>
                    <View style={styles.successIconCircle}>
                        <Text style={styles.successIconText}>✓</Text>
                    </View>
                    <Text style={styles.toastText}>{toastMessage}</Text>
                </View>
            )}

            {/* Header */}
            <View style={[styles.header ,{paddingTop: insets.top,}]}>
                <TouchableOpacity onPress={() => navigation.goBack()} >
                    <SvgXml xml={back_icon} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Reports</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Search Container */}
            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <SvgXml xml={searchIcon} style={styles.searchIcon} />
                    <TextInput
                        placeholder="Search reports"
                        placeholderTextColor="#a0a0a0"
                        style={styles.searchInput}
                        value={searchText}
                        onChangeText={setSearchText}
                    />
                </View>
                <TouchableOpacity
                    style={styles.filterButton}
                    onPress={() => {
                        setFromDate(appliedFilters.fromDate);
                        setToDate(appliedFilters.toDate);
                        setSelectedPlants(appliedFilters.plants);
                        setSelectedStatus(appliedFilters.status);
                        setFilterVisible(true);
                    }}
                >
                    <SvgXml xml={Filter_icon} width={20} height={20} />
                    {isFilterActive && <View style={styles.filterDot} />}
                </TouchableOpacity>

                {/* Download Button triggering the new Download Sheet */}
                <TouchableOpacity
                    style={styles.downloadButton}
                    activeOpacity={0.7}
                    onPress={() => setDownloadVisible(true)}
                >
                    <SvgXml xml={whiteDownloadIcon} />
                </TouchableOpacity>
            </View>

            {/* Main Content List */}
            {loading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color="#5100cc" />
                </View>
            ) : (
                <FlatList
                    data={reports}
                    keyExtractor={(item) => item._id}
                    renderItem={renderReportCard}
                    ListHeaderComponent={<Text style={styles.sectionTitle}>Detailed Report</Text>}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                    ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 20 }}>No reports found.</Text>}
                />
            )}

            {/* --- Figma Filter Custom Sheet Modal --- */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={filterVisible}
                onRequestClose={() => setFilterVisible(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setFilterVisible(false)}
                >
                    <TouchableOpacity style={styles.filterSheet} activeOpacity={1}>
                        {/* Filter Sheet Title Bar */}
                        <View style={styles.filterHeader}>
                            <Text style={styles.filterHeaderTitle}>Filter</Text>
                            <TouchableOpacity onPress={() => setFilterVisible(false)} style={styles.closeHeaderButton}>
                                <Text style={styles.closeHeaderText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Split Body Layout */}
                        <View style={styles.filterSplitBody}>
                            {/* Left Navigation Menu Bar */}
                            <View style={styles.filterSideBar}>
                                <TouchableOpacity
                                    style={[styles.sideBarTab, activeTab === 'date' && styles.sideBarTabActive]}
                                    onPress={() => setActiveTab('date')}
                                >
                                    <Text style={[styles.sideBarText, activeTab === 'date' && styles.sideBarTextActive]}>
                                        Date Range
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.sideBarTab, activeTab === 'plant' && styles.sideBarTabActive]}
                                    onPress={() => setActiveTab('plant')}
                                >
                                    <Text style={[styles.sideBarText, activeTab === 'plant' && styles.sideBarTextActive]}>
                                        Plants
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.sideBarTab, activeTab === 'status' && styles.sideBarTabActive]}
                                    onPress={() => setActiveTab('status')}
                                >
                                    <Text style={[styles.sideBarText, activeTab === 'status' && styles.sideBarTextActive]}>
                                        Status
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            {/* Right Panel Parameters Control */}
                            <View style={styles.filterContentPanel}>
                                {activeTab === 'date' && (
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.contentPanelTitle}>Select Date Range</Text>

                                        {/* From Selector Row */}
                                        <Text style={styles.inputLabelField}>From</Text>
                                        <TouchableOpacity style={styles.datePickerInputBox} onPress={() => setOpenFrom(true)}>
                                            <SvgXml xml={calendarIcon} style={{ marginRight: 8 }} />
                                            <Text style={styles.dateTextStringInput}>
                                                {fromDate.toLocaleDateString('en-GB')}
                                            </Text>
                                            <TouchableOpacity onPress={() => handleResetFilters()}>
                                                <SvgXml xml={cancelCircleIcon} />
                                            </TouchableOpacity>
                                        </TouchableOpacity>

                                        {/* To Selector Row */}
                                        <Text style={styles.inputLabelField}>To</Text>
                                        <TouchableOpacity style={styles.datePickerInputBox} onPress={() => setOpenTo(true)}>
                                            <SvgXml xml={calendarIcon} style={{ marginRight: 8 }} />
                                            <Text style={styles.dateTextStringInput}>
                                                {toDate.toLocaleDateString('en-GB')}
                                            </Text>
                                            <TouchableOpacity onPress={() => {
                                                setToDate(new Date());
                                                setQuickRange(null);
                                            }}>
                                                <SvgXml xml={cancelCircleIcon} />
                                            </TouchableOpacity>
                                        </TouchableOpacity>

                                        {/* Quick Selection Radio Controls */}
                                        {/* <View >
                                            {['Today', 'This Week', 'This Month'].map((range) => (
                                                <TouchableOpacity
                                                    key={range}
                                                    style={styles.radioButtonRow}
                                                    onPress={() => handleQuickRangeSelect(range)}
                                                >
                                                    <View style={[
                                                        styles.radioOuterCircle,
                                                        quickRange === range && styles.radioOuterCircleSelected
                                                    ]}>
                                                        {quickRange === range && <View style={styles.radioInnerCircleDot} />}
                                                    </View>
                                                    <Text style={styles.radioLabelText}>{range}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View> */}
                                    </View>
                                )}

                                {activeTab === 'plant' && (
                                    <ScrollView showsVerticalScrollIndicator={false}>
                                        <Text style={styles.contentPanelTitle}>Select Plants</Text>
                                        {plants.map((plant) => (
                                            <TouchableOpacity
                                                key={plant._id}
                                                style={styles.checkboxItemRow}
                                                onPress={() => {
                                                    if (selectedPlants.includes(plant._id)) {
                                                        setSelectedPlants([]);
                                                    } else {
                                                        setSelectedPlants([plant._id]);
                                                    }
                                                }}
                                            >
                                                <View style={[
                                                    styles.customCheckbox,
                                                    selectedPlants.includes(plant._id) && styles.customCheckboxActive
                                                ]}>
                                                    {selectedPlants.includes(plant._id) && (
                                                        <Text style={styles.checkboxCheck}>✓</Text>
                                                    )}
                                                </View>
                                                <Text style={styles.checkboxLabelText}>
                                                  {plant.plantCode} - {plant.plantName}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                )}

                                {activeTab === 'status' && (
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.contentPanelTitle}>Select Status</Text>
                                        {['All', 'Completed', 'Pending', 'Rejected'].map((s) => (
                                            <TouchableOpacity
                                                key={s}
                                                style={styles.radioButtonRow}
                                                onPress={() => setSelectedStatus(s)}
                                            >
                                                <View style={[
                                                    styles.radioOuterCircle,
                                                    selectedStatus === s && styles.radioOuterCircleSelected
                                                ]}>
                                                    {selectedStatus === s && <View style={styles.radioInnerCircleDot} />}
                                                </View>
                                                <Text style={styles.radioLabelText}>{s}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}
                            </View>
                        </View>

                        {/* Sheet Footer Action Row */}
                        <View style={styles.filterFooterActionRow}>
                            <TouchableOpacity style={styles.resetButton} onPress={handleResetFilters}>
                                <Text style={styles.resetButtonText}>Reset All</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.applyButton} onPress={handleApplyFilters}>
                                <Text style={styles.applyButtonText}>Apply Filters</Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>


            {/* --- Figma Export Report Custom Bottom Sheet Modal --- */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={downloadVisible}
                onRequestClose={() => setDownloadVisible(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setDownloadVisible(false)}
                >
                    <TouchableOpacity style={styles.exportSheet} activeOpacity={1}>

                        {/* Title bar header matching style guidelines */}
                        <View style={styles.exportHeader}>
                            <Text style={styles.exportHeaderTitle}>Exports Report</Text>
                            <TouchableOpacity onPress={() => setDownloadVisible(false)} style={styles.closeHeaderButton}>
                                <Text style={styles.closeHeaderText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Dual Options Grid Action Container */}
                        <View style={styles.exportOptionsContainer}>
                            <TouchableOpacity style={styles.exportOptionBox} onPress={handleExportPDF}>
                                <View style={styles.iconCircleWrapper}>
                                    <SvgXml xml={pdfExportIcon} />
                                </View>
                                <Text style={styles.exportOptionText}>Export PDF</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.exportOptionBox} onPress={handleExportExcel}>
                                <View style={styles.iconCircleWrapper}>
                                    <SvgXml xml={excelExportIcon} />
                                </View>
                                <Text style={styles.exportOptionText}>Export Excel</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Secondary Dismiss Action Button Layer */}
                        <View style={styles.exportFooterContainer}>
                            <TouchableOpacity style={styles.cancelModalButton} onPress={() => setDownloadVisible(false)}>
                                <Text style={styles.cancelModalButtonText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>

                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>

            <DatePicker
                modal
                open={openFrom}
                date={fromDate}
                mode="date"
                onConfirm={(date) => {
                    setOpenFrom(false);
                    setFromDate(date);
                    setQuickRange(null);
                }}
                onCancel={() => setOpenFrom(false)}
            />
            <DatePicker
                modal
                open={openTo}
                date={toDate}
                mode="date"
                onConfirm={(date) => {
                    setOpenTo(false);
                    setToDate(date);
                    setQuickRange(null);
                }}
                onCancel={() => setOpenTo(false)}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
         height: Platform.OS === 'ios' ? 100 : 80,
        backgroundColor: '#5100cc',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
     filterDot: {
        position: 'absolute',
        top: -4,
        right: -4,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF6B35',
        borderWidth: 1,
        borderColor: 'white'
    },
    searchContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingTop: 16,
        alignItems: 'center',
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: '#f8fafc',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        alignItems: 'center',
        paddingHorizontal: 12,
        height: 44,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: '#1e293b',
    },
    filterButton: {
        width: 44,
        height: 44,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
        backgroundColor: '#fff',
    },
    downloadButton: {
        width: 44,
        height: 44,
        borderRadius: 8,
        backgroundColor: '#e0663a',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },
    listContent: {
        padding: 16,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 16,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        padding: 16,
        marginBottom: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    reportCode: {
        fontSize: 13,
        fontWeight: '700',
        color: '#5100cc',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    completedBadge: {
        backgroundColor: '#dcfce7',
    },
    rejectedBadge: {
        backgroundColor: '#fee2e2',
    },
    pendingBadge: {
        backgroundColor: '#FEF9C2',
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
    },
    completedText: {
        color: '#16a34a',
    },
    pendingText: {
        color: '#A65F00',
    },
    rejectedText: {
        color: '#ef4444',
    },
    cardTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 8,
    },
    badgeRow: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    priorityBadge: {
        backgroundColor: '#fee2e2',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        marginRight: 6,
        borderWidth: 1,
        borderColor: '#fca5a5',
    },
    priorityText: {
        fontSize: 11,
        color: '#ef4444',
        fontWeight: '600',
    },
    versionBadge: {
        backgroundColor: '#e0e7ff',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#c7d2fe',
    },
    versionText: {
        fontSize: 11,
        color: '#6366f1',
        fontWeight: '600',
    },
    gridRow: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    gridItem: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    gridText: {
        fontSize: 13,
        color: '#64748b',
        marginLeft: 8,
    },
    viewButton: {
        backgroundColor: '#e0663a',
        borderRadius: 8,
        height: 38,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
    },
    viewButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
    },

    // --- Filter Modal Bottom Sheet Layout Structural Styles ---
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'flex-end',
    },
    filterSheet: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        height: '52%',
        display: 'flex',
        flexDirection: 'column',
    },
    filterHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderColor: '#f1f5f9',
    },
    filterHeaderTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0f172a',
    },
    closeHeaderButton: {
        padding: 4,
    },
    closeHeaderText: {
        fontSize: 16,
        color: '#64748b',
    },
    filterSplitBody: {
        flex: 1,
        flexDirection: 'row',
    },
    filterSideBar: {
        width: '32%',
        backgroundColor: '#f8fafc',
        borderRightWidth: 1,
        borderColor: '#e2e8f0',
    },
    sideBarTab: {
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    sideBarTabActive: {
        backgroundColor: '#ffffff',
        borderLeftWidth: 3,
        borderLeftColor: '#3C00C6',
    },
    sideBarText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748b',
    },
    sideBarTextActive: {
        color: '#3C00C6',
    },
    filterContentPanel: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 12,
        backgroundColor: '#ffffff',
    },
    contentPanelTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 12,
    },
    inputLabelField: {
        fontSize: 11,
        fontWeight: '600',
        color: '#64748b',
    },
    datePickerInputBox: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 6,
        paddingHorizontal: 10,
        height: 38,
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    dateTextStringInput: {
        flex: 1,
        fontSize: 13,
        color: '#334155',
    },
    radioButtonRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 4,
    },
    radioOuterCircle: {
        width: 14,
        height: 14,
        borderRadius: 7,
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    radioOuterCircleSelected: {
        borderColor: '#3C00C6',
    },
    radioInnerCircleDot: {
        width: 9,
        height: 9,
        borderRadius: 4.5,
        backgroundColor: '#3C00C6',
    },
    radioLabelText: {
        fontSize: 11,
        color: '#334155',
        fontWeight: '500',
    },
    checkboxItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
    },
    customCheckbox: {
        width: 18,
        height: 18,
        borderRadius: 4,
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    customCheckboxActive: {
        backgroundColor: '#3C00C6',
        borderColor: '#3C00C6',
    },
    checkboxCheck: {
        color: '#ffffff',
        fontSize: 11,
        fontWeight: 'bold',
    },
    checkboxLabelText: {
        fontSize: 13,
        color: '#334155',
        fontWeight: '500',
    },
    filterFooterActionRow: {
        flexDirection: 'row',
        padding: 8,
        borderTopWidth: 1,
        borderColor: '#f1f5f9',
        justifyContent: 'space-between',
    },
    resetButton: {
        width: '45%',
        height: 42,
        borderRadius: 8,
        backgroundColor: '#f1f5f9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    resetButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#475569',
    },
    applyButton: {
        width: '45%',
        height: 42,
        borderRadius: 8,
        backgroundColor: '#e0663a',
        justifyContent: 'center',
        alignItems: 'center',
    },
    applyButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#ffffff',
    },

    // --- Figma Download Modal Specific Custom Style Sheets ---
    exportSheet: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    },
    exportHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    exportHeaderTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0f172a',
    },
    exportOptionsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
        paddingVertical: 20,
    },
    exportOptionBox: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 100,
    },
    iconCircleWrapper: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#f8fafc',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    exportOptionText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#334155',
        textAlign: 'center',
    },
    exportFooterContainer: {
        paddingHorizontal: 16,
        paddingTop: 10,
    },
    cancelModalButton: {
        backgroundColor: '#f1f5f9',
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelModalButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#475569',
    },
    toastContainer: {
        position: 'absolute',
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#4CAF50',
        top: 100,
        borderRadius: 10,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        paddingHorizontal: 20,
        paddingVertical: 10,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    successIconCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderColor: '#4CAF50',
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    successIconText: { color: '#4CAF50', fontSize: 14, fontWeight: 'bold', lineHeight: 16 },
    toastText: {
        color: '#4CAF50',
        fontSize: 14,
        fontFamily: 'Arimo-Bold',
        textAlign: 'center',
    },
});