import React, { useState, useEffect, useCallback, } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    Dimensions,
    StatusBar,
    FlatList,
    Modal,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    Alert,
    Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { BarChart } from "react-native-gifted-charts";
import DatePicker from 'react-native-date-picker';
import { useRoute } from '@react-navigation/native';
import NetInfo from "@react-native-community/netinfo";
import { offlineSync, SyncQueueItem } from '../checklist/offlineSync';
import {
    Timer_icon,
    Calendar_icon,
    alChecklist_icon,
    Notification_btn,
    Notify_icon,
    Chevron_Down,
    Chevron_Up,
    Filter_icon,
    Unread_Notification
} from '../../../assets/svg';
import { apiService } from '../../../api/apiService';
// --- REDUX IMPORTS ---
import { useSelector } from 'react-redux';
import { RootState } from '../../../redux/store'; // Corrected import path
const { width, height } = Dimensions.get('window');
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { BASE_URL } from '@env';
const Dashboard = ({ navigation }: any) => {
    const insets = useSafeAreaInsets();
    const [selectedFilter, setSelectedFilter] = useState('All');
    const [showFilter, setShowFilter] = useState(false);
    const navigations = useNavigation();
    const [approvedData, setApprovedData] = useState<{ value: number; label?: string }[]>([]);
    const [pendingData, setPendingData] = useState<{ value: number; label?: string }[]>([]);
    const [rejectedData, setRejectedData] = useState<{ value: number; label?: string }[]>([]);
    const [maxChartValue, setMaxChartValue] = useState(10);

    // Redux Store से सीधे रोल और नाम निकालें
    const { role: userRole, name: userName, token: token, id: id } = useSelector((state: RootState) => state.auth);
    const EYE_ICON_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3C00C6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;

    const [insightTab, setInsightTab] = useState('Monthly');
    const [isFilterModalVisible, setFilterModalVisible] = useState(false);

    // --- NEW STATES FOR CALENDAR ---
    const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)));
    const [toDate, setToDate] = useState(new Date());
    const [openFrom, setOpenFrom] = useState(false);
    const [openTo, setOpenTo] = useState(false);
    const [isTodaySelected, setIsTodaySelected] = useState(false);
    const [loading, setLoading] = useState(true);
    const [dashboardData, setDashboardData] = useState<any>(null);
    const [checklistData, setchecklistData] = useState([])
    const [listSource, setListSource] = useState<'dashboard' | 'assigned'>('dashboard');
    const [statusFilter, setStatusFilter] = useState('All');
    const [offlineQueue, setOfflineQueue] = useState<SyncQueueItem[]>([]);
    const [hasUnread, setHasUnread] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [isFillMessageModalVisible, setIsFillMessageModalVisible] = useState(false);
    const [currentFillMessage, setCurrentFillMessage] = useState('');

    // --- CHECK IF FILTERS ARE APPLIED ---
    const isFilterActive = selectedFilter !== 'All';

    // --- PULL TO REFRESH HANDLER ---
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        // Reset filters on pull-to-refresh
        setStatusFilter('All');
        setSelectedFilter('All');
        setListSource('dashboard');
        await fetchDashboardData('dashboard', 'All');
        setRefreshing(false);
    }, [token, userRole, fromDate, toDate, isTodaySelected]);

    const route = useRoute();
    const params = route.params as { statusFilter?: string };

    const fetchOfflineQueue = useCallback(async () => {
        const queue = await offlineSync.getQueue();
        setOfflineQueue(queue);
    }, []);

    useFocusEffect(
        useCallback(() => {
            let targetStatus = 'All';
            let targetSource: 'dashboard' | 'assigned' = 'dashboard';

            setShowFilter(false); // Close dropdown when screen gains focus
            if (params?.statusFilter) {
                targetStatus = params.statusFilter;
                targetSource = 'assigned';
                setStatusFilter(targetStatus);
                setListSource(targetSource);
                navigation.setParams({ statusFilter: undefined }); // Consume params
            } else {
                // Reset to default dashboard view when navigating back from other screens
                setStatusFilter('All');
                setSelectedFilter('All');
                setListSource('dashboard');
            }
            fetchDashboardData(targetSource, targetStatus);
            fetchOfflineQueue();

            // Cleanup: Ensure filter is closed when the screen loses focus (navigating away)
            return () => setShowFilter(false);
        }, [token, params?.statusFilter, fromDate, toDate, isTodaySelected])
    );

    useEffect(() => {
        const runSync = async () => {
            if (token) {
                const result = await offlineSync.processSync(token);
                if (result.successCount > 0) {
                    fetchDashboardData();
                    fetchOfflineQueue();
                }
            }
        };

        const unsubscribe = NetInfo.addEventListener(state => {
            if (state.isConnected) {
                runSync();
            }
        });

        NetInfo.fetch().then(state => {
            if (state.isConnected) runSync();
        });

        return () => unsubscribe();
    }, [token]);

    // --- API Data Parser Function ---
    const prepareChartData = (chartRawData: any[], role: string) => {
        if (!Array.isArray(chartRawData) || chartRawData.length === 0) {
            setApprovedData([]);
            setPendingData([]);
            setRejectedData([]);
            return;
        }

        const approvedList: { value: number; label?: string }[] = [];
        const pendingList: { value: number; label?: string }[] = [];
        const rejectedList: { value: number; label?: string }[] = [];
        let maxVal = 5;

        if (role === 'Approver') {
            // Handling Approver Chart Data format
            chartRawData.forEach((item: any) => {
                approvedList.push({ value: item.approved, label: item.day });
                pendingList.push({ value: item.pending });
                rejectedList.push({ value: item.rejected });

                const currentMax = Math.max(item.approved, item.pending, item.rejected);
                if (currentMax > maxVal) maxVal = currentMax;
            });
        } else {
            // Handling Requester Chart Data format
            const validItems = chartRawData.filter(item => item && item._id && item._id.date);
            const dates = Array.from(new Set(validItems.map(item => item._id.date))).sort();

            dates.forEach((dateString: any) => {
                const dateObj = new Date(dateString);
                const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                const day = String(dateObj.getDate()).padStart(2, '0');
                const month = months[dateObj.getMonth()];
                const label = `${day} ${month}`;

                const approvedCount = chartRawData.find(i => i._id?.date === dateString && i._id?.status === 'Approved')?.count || 0;
                const pendingCount = chartRawData.find(i => i._id?.date === dateString && i._id?.status === 'Pending')?.count || 0;
                const rejectedCount = chartRawData.find(i => i._id?.date === dateString && i._id?.status === 'Rejected')?.count || 0;

                approvedList.push({ value: approvedCount, label: label });
                pendingList.push({ value: pendingCount });
                rejectedList.push({ value: rejectedCount });

                const currentMax = Math.max(approvedCount, pendingCount, rejectedCount);
                if (currentMax > maxVal) maxVal = currentMax;
            });
        }

        setApprovedData(approvedList);
        setPendingData(pendingList);
        setRejectedData(rejectedList);
        setMaxChartValue(maxVal + 2);
    };



    const fetchDashboardData = async (sourceOverride?: 'dashboard' | 'assigned', statusOverride?: string) => {
        // Guard: Prevent API calls if token is missing to avoid HTML error responses
        if (!token) return;

        setLoading(true);
        try {
            const currentSource = sourceOverride || listSource;
            const currentStatus = statusOverride || statusFilter;

            let url = userRole === 'Approver' ? '/approver/dashboard' : '/requester/dashboard';
            const queryParams = [];

            const formatDateForAPI = (date: Date) => {
                const y = date.getFullYear();
                const m = String(date.getMonth() + 1).padStart(2, '0');
                const d = String(date.getDate()).padStart(2, '0');
                return `${y}-${m}-${d}`;
            };

            if (isTodaySelected) {
                const today = formatDateForAPI(new Date());
                queryParams.push(`from=${today}`);
                queryParams.push(`to=${today}`);
            } else {
                queryParams.push(`from=${formatDateForAPI(fromDate)}`);
                queryParams.push(`to=${formatDateForAPI(toDate)}`);
            }

            if (queryParams.length > 0) {
                url += `?${queryParams.join('&')}`;
            }

            // 1. Fetch Dashboard Stats & Metrics
            const resJson = await apiService.get(url, token);
            if (resJson.success) {
                setDashboardData(resJson.data || null);
                if (userRole === 'Approver') {
                    setchecklistData(Array.isArray(resJson?.data?.recentPending) ? resJson.data.recentPending : []);
                    if (Array.isArray(resJson?.data?.chartData)) prepareChartData(resJson.data.chartData, 'Approver');
                } else {
                    if (Array.isArray(resJson?.data?.chart)) prepareChartData(resJson.data.chart, 'Requester');
                }
            }

            // 2. Fetch Notification Status
            const notifRes = await apiService.get('/notification', token);
            if (notifRes.success) {
                const unreadExist = notifRes.data.notifications.some((n: any) => !n.isRead);
                setHasUnread(unreadExist);
            } 

            // 3. Fetch Task List based on Source
            if (userRole === 'Requester') {
                if (currentSource === 'assigned') {
                    console.log("Fetching Assigned Checklists with status filter:", currentStatus);
                    const st = currentStatus;
                    const listUrl = st === 'All' ? `/requester/assigned-checklists` : `/requester/assigned-checklists?statusTab=${st}&page=1&limit=10`;

                    const listRes = await apiService.get(listUrl, token);
                    if (listRes.success) {
                        setchecklistData(Array.isArray(listRes.data?.tasks) ? listRes.data.tasks : []);
                    }
                } else {
                    // Initial Load: use tasks from the main dashboard response
                    // FIX: Fetch from assigned-checklists to ensure draftData is present
                    const listRes = await apiService.get('/requester/assigned-checklists?page=1&limit=10', token);
                    if (listRes.success) {
                        setchecklistData(Array.isArray(listRes.data?.tasks) ? listRes.data.tasks : []);
                    }
                }
            }

            // 4. Fetch Task List for Approver based on Source
            if (userRole === 'Approver') {
                if (currentSource === 'assigned') {
                    const st = currentStatus === 'All' ? '' : currentStatus;
                    const df = formatDateForAPI(fromDate);
                    const dt = formatDateForAPI(toDate);
                    const listUrl = `/approver/reports/detailed?status=${st}&page=1&limit=10&search=&dateFrom=${df}&dateTo=${dt}`;
                    const listRes = await apiService.get(listUrl, token);
                    if (listRes.success) {
                        setchecklistData(Array.isArray(listRes.data?.submissions) ? listRes.data.submissions : []);
                    }
                } else {
                    // Initial Load: use recentPending from dashboard response
                    setchecklistData(Array.isArray(resJson.data?.recentPending) ? resJson.data.recentPending : []);
                }
            }

        } catch (error) {
            console.error("Fetch Dashboard Error:", error);
        } finally {
            setLoading(false);
        }
    };


    // --- LIVE DATE AND TIME FORMATTING ---
    const getFormattedDateTime = () => {
        const now = new Date();
        return new Intl.DateTimeFormat('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        }).format(now).replace(/,/g, '  '); // Double space between date and time
    };

    // Dummy Data for Graph
    const lineData = [
        { value: 16, label: 'Mon' },
        { value: 20, label: 'Tue' },
        { value: 18, label: 'Wed' },
        { value: 24, label: 'Thu' },
        { value: 16, label: 'Fri' },
        { value: 10, label: 'Sat' },
        { value: 8, label: 'Sun' }
    ];
    const lineData2 = [{ value: 10 }, { value: 13 }, { value: 12 }, { value: 16 }, { value: 14 }, { value: 6 }, { value: 5 }];
    const lineData3 = [{ value: 4 }, { value: 5 }, { value: 5 }, { value: 6 }, { value: 1 }, { value: 2 }, { value: 1 }];

    const handleOpenDrawer = () => {
        setShowFilter(false); // Ensure dropdown is closed when opening drawer
        if (navigation?.openDrawer) {
            navigation.openDrawer();
        } else {
            console.warn("Drawer Navigator is not configured!");
        }
    };

    const plantIcon = `<svg width="14" height="13" viewBox="0 0 14 13" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.035 1.56C12.8979 1.50248 12.7467 1.48746 12.6009 1.51688C12.4551 1.5463 12.3216 1.6188 12.2175 1.725L10.5 3.4425V2.25C10.5 1.95 10.32 1.6725 10.035 1.56C9.89788 1.50248 9.74665 1.48746 9.6009 1.51688C9.45514 1.5463 9.32158 1.6188 9.2175 1.725L7.5 3.4425V2.25C7.5 1.95 7.32 1.6725 7.035 1.56C6.89788 1.50248 6.74665 1.48746 6.6009 1.51688C6.45514 1.5463 6.32158 1.6188 6.2175 1.725L4.5 3.4425V0.75C4.5 0.3375 4.1625 0 3.75 0H0.75C0.3375 0 0 0.3375 0 0.75V12C0 12.4125 0.3375 12.75 0.75 12.75H12.75C13.1625 12.75 13.5 12.4125 13.5 12V2.25C13.5 1.95 13.32 1.6725 13.035 1.56ZM4.5 10.125H3V7.875H4.5V10.125ZM7.5 10.125H6V7.875H7.5V10.125ZM10.5 10.125H9V7.875H10.5V10.125Z" fill="#3C00C6"/></svg>`;
    const deptIcon = `<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 0H9C9.39782 0 9.77935 0.158035 10.0607 0.43934C10.342 0.720644 10.5 1.10218 10.5 1.5V3H13.5C13.8978 3 14.2794 3.15804 14.5607 3.43934C14.842 3.72064 15 4.10218 15 4.5V12.75C15 13.1478 14.842 13.5294 14.5607 13.8107C14.2794 14.092 13.8978 14.25 13.5 14.25H1.5C1.10218 14.25 0.720644 14.092 0.43934 13.8107C0.158035 13.5294 0 13.1478 0 12.75V4.5C0 3.6675 0.6675 3 1.5 3H4.5V1.5C4.5 0.6675 5.1675 0 6 0ZM9 3V1.5H6V3H9Z" fill="#3C00C6"/></svg>`;
    const categoryIcon = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.56875 7.10635L8.3625 2.5501C8.4375 2.4251 8.53125 2.33435 8.64375 2.27785C8.75625 2.22135 8.875 2.19335 9 2.19385C9.125 2.19435 9.24375 2.2226 9.35625 2.2786C9.46875 2.3346 9.5625 2.4251 9.6375 2.5501L12.4313 7.10635C12.5063 7.23135 12.5438 7.3626 12.5438 7.5001C12.5438 7.6376 12.5125 7.7626 12.45 7.8751C12.3875 7.9876 12.3 8.07835 12.1875 8.14735C12.075 8.21635 11.9438 8.2506 11.7938 8.2501H6.20625C6.05625 8.2501 5.925 8.21585 5.8125 8.14735C5.7 8.07885 5.6125 7.9881 5.55 7.8751C5.4875 7.7621 5.45625 7.6371 5.45625 7.5001C5.45625 7.3631 5.49375 7.23185 5.56875 7.10635ZM13.125 16.5001C12.1875 16.5001 11.3907 16.1721 10.7347 15.5161C10.0787 14.8601 9.7505 14.0631 9.75 13.1251C9.7495 12.1871 10.0777 11.3904 10.7347 10.7349C11.3917 10.0794 12.1885 9.7511 13.125 9.7501C14.0615 9.7491 14.8585 10.0774 15.516 10.7349C16.1735 11.3924 16.5015 12.1891 16.5 13.1251C16.4985 14.0611 16.1705 14.8581 15.516 15.5161C14.8615 16.1741 14.0645 16.5021 13.125 16.5001ZM2.25 15.3751V10.8751C2.25 10.6626 2.322 10.4846 2.466 10.3411C2.61 10.1976 2.788 10.1256 3 10.1251H7.5C7.7125 10.1251 7.89075 10.1971 8.03475 10.3411C8.17875 10.4851 8.2505 10.6631 8.25 10.8751V15.3751C8.25 15.5876 8.178 15.7659 8.034 15.9099C7.89 16.0539 7.712 16.1256 7.5 16.1251H3C2.7875 16.1251 2.6095 16.0531 2.466 15.9091C2.3225 15.7651 2.2505 15.5871 2.25 15.3751Z" fill="#3C00C6"/></svg>`;
    const freqIcon = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 6.7501C15.1837 6.75013 15.361 6.81757 15.4983 6.93964C15.6356 7.06171 15.7233 7.22991 15.7448 7.41235L15.75 7.5001V11.2501C15.75 12.0198 15.4542 12.76 14.9237 13.3177C14.3932 13.8754 13.6687 14.2079 12.9 14.2464L12.75 14.2501H6.08025L6.06525 14.5614L6.03975 14.9506C6.0195 15.2101 5.77575 15.3684 5.5665 15.2581L5.337 15.1351L5.067 14.9829L4.9185 14.8951L4.596 14.6979L4.42425 14.5876L4.077 14.3551L3.9195 14.2449L3.63675 14.0401L3.4005 13.8601L3.30075 13.7821C3.12375 13.6411 3.132 13.3576 3.318 13.2106L3.528 13.0479L3.783 12.8589L4.083 12.6474L4.425 12.4186L4.7715 12.2004L5.0835 12.0136L5.35725 11.8599L5.5875 11.7361C5.79375 11.6289 6.01575 11.7631 6.036 12.0061L6.05475 12.2664L6.07275 12.5776L6.08025 12.7501H12.75C13.1284 12.7502 13.4929 12.6073 13.7704 12.35C14.0479 12.0927 14.2179 11.74 14.2463 11.3626L14.25 11.2501V7.5001C14.25 7.30119 14.329 7.11042 14.4697 6.96977C14.6103 6.82912 14.8011 6.7501 15 6.7501ZM12.4335 2.74135L12.663 2.8651L12.933 3.01735L13.0815 3.1051L13.404 3.30235L13.5758 3.4126L13.923 3.6451L14.0805 3.75535L14.3632 3.9601L14.5995 4.1401L14.6993 4.2181C14.8763 4.3591 14.868 4.6426 14.682 4.7896L14.472 4.95235L14.217 5.14135L13.917 5.35285L13.575 5.5816L13.2285 5.79985L12.9165 5.9866L12.6427 6.14035L12.4125 6.2641C12.2062 6.37135 11.9835 6.2371 11.964 5.9941L11.9452 5.73385L11.9272 5.4226L11.9198 5.2501H5.25C4.85218 5.2501 4.47064 5.40814 4.18934 5.68944C3.90804 5.97075 3.75 6.35228 3.75 6.7501V10.5001C3.75 10.699 3.67098 10.8898 3.53033 11.0304C3.38968 11.1711 3.19891 11.2501 3 11.2501C2.80109 11.2501 2.61032 11.1711 2.46967 11.0304C2.32902 10.8898 2.25 10.699 2.25 10.5001V6.7501C2.25 5.95445 2.56607 5.19139 3.12868 4.62878C3.69129 4.06617 4.45435 3.7501 5.25 3.7501H11.9198L11.9347 3.43885L11.9513 3.16885L11.9602 3.0496C11.9805 2.7901 12.2242 2.6311 12.4335 2.74135Z" fill="#3C00C6"/></svg>`;
    const Filter_icons = `<svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_97_1946)"><path d="M4.57779 9.15519C4.57775 9.24026 4.60142 9.32366 4.64613 9.39603C4.69085 9.4684 4.75485 9.52687 4.83094 9.5649L5.74649 10.0227C5.8163 10.0576 5.89386 10.074 5.97182 10.0705C6.04978 10.067 6.12555 10.0436 6.19192 10.0025C6.25829 9.96145 6.31306 9.90411 6.35103 9.83594C6.38901 9.76776 6.40892 9.69101 6.40889 9.61297V6.40855C6.40899 6.18167 6.49333 5.96291 6.64556 5.79468L9.95205 2.13753C10.0113 2.07186 10.0503 1.99044 10.0643 1.9031C10.0782 1.81575 10.0666 1.72623 10.0307 1.64536C9.99491 1.5645 9.93642 1.49574 9.86233 1.44741C9.78825 1.39909 9.70175 1.37326 9.6133 1.37305H1.37338C1.28485 1.37308 1.19823 1.39878 1.12401 1.44704C1.04979 1.4953 0.991152 1.56404 0.955206 1.64495C0.919259 1.72585 0.907543 1.81544 0.921477 1.90287C0.935411 1.9903 0.974397 2.07181 1.03371 2.13753L4.34112 5.79468C4.49335 5.96291 4.57769 6.18167 4.57779 6.40855V9.15519Z" stroke="white" stroke-linecap="round" stroke-linejoin="round"/></g><defs><clipPath id="clip0_97_1946"><rect width="10.9866" height="10.9866" fill="white"/></clipPath></defs></svg>`;

    const list_icon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3C00C6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"></line>
    <line x1="8" y1="12" x2="21" y2="12"></line>
    <line x1="8" y1="18" x2="21" y2="18"></line>
    <line x1="3" y1="6" x2="3.01" y2="6"></line>
    <line x1="3" y1="12" x2="3.01" y2="12"></line>
    <line x1="3" y1="18" x2="3.01" y2="18"></line>
</svg>`;

    const reject_icon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="15" y1="9" x2="9" y2="15"></line>
    <line x1="9" y1="9" x2="15" y2="15"></line>
</svg>`;

    const doubleTick_icon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3C00C6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M18 6L7 17l-5-5"></path>
    <path d="M22 10l-7.5 7.5L13 16"></path>
</svg>`;

    const stats = userRole === 'Approver' ? [
        { id: '1', label: 'Today Checklists', icon: Calendar_icon, count: dashboardData?.summary?.todayChecklists || 0, color: '#bfdbfe' },
        { id: '2', label: 'Total Checklist', icon: list_icon, count: dashboardData?.summary?.totalChecklists || 0, color: '#E8F1FF' },
        { id: '3', label: 'Pending Approval', icon: Timer_icon, count: dashboardData?.summary?.pendingApproval || 0, color: '#FFF0F0' },
        { id: '4', label: 'Approved', icon: doubleTick_icon, count: dashboardData?.summary?.approvedChecklists || 0, color: '#F2EFFF' },
        { id: '5', label: 'Rejected', icon: reject_icon, count: dashboardData?.summary?.rejectedChecklists || 0, color: '#FFEBEE' },
    ] : [
        { id: '1', label: 'Total Checklist', icon: list_icon, count: dashboardData?.metrics?.totalChecklists || 0, color: '#E8F1FF' },
        { id: '2', label: 'Pending Checklist', icon: Timer_icon, count: dashboardData?.metrics?.pending || 0, color: '#FFF0F0' },
        { id: '3', label: 'Approved Checklist', icon: doubleTick_icon, count: dashboardData?.metrics?.approved || 0, color: '#F2EFFF' },
        { id: '4', label: 'Rejected Checklist', icon: reject_icon, count: dashboardData?.metrics?.rejected || 0, color: '#FFEBEE' },
    ];

    const renderCard = ({ item }: any) => {
        // Map fields based on data source (Requester uses direct keys, Approver uses nested objects)
        const checklistId = userRole === 'Approver' ? item?.checklist?.checklistId : (item.checklistId || item.id);
        const status = item.status;

        const targetId = userRole === 'Approver' ? item?.checklist?._id : (item.id || item._id);
        const targetSubmissionId = userRole === 'Approver' ? item?._id : item.submissionId;

        // Dynamic status styles
        let statusColor = '#A65F00';
        let statusBg = '#FEF9C2';
        let btnText = 'Continue';
        if (status === 'Overdue' || status === 'Expired') {
            statusColor = '#FFFFFF';
            statusBg = '#000000';
        } else if (status === 'Approved' || status === 'Completed') {
            statusColor = '#16A34A';
            statusBg = '#DCFCE7';
        } else if (status === 'Rejected') {
            statusColor = '#DC2626';
            statusBg = '#FEE2E2';
        } else if (status === 'Draft') {
            statusColor = '#2F80ED';
            statusBg = '#F2F8FF';
            btnText = 'Continue';
        } else if (status === 'Deactivated') {
            statusColor = '#6B7280';
            statusBg = '#F3F4F6';
            btnText = 'Deactivated';
        }
        else if (status === 'Syn') {
            statusColor = '#6B7280';
            statusBg = '#F3F4F6';
        }

        const checklistName = userRole === 'Approver' ? item?.checklist?.title : item.checklistName;
        const priority = userRole === 'Approver' ? item?.checklist?.priority : item.priority;
        const version = userRole === 'Approver' ? item?.checklist?.version : item?.version;
        const plantDisplay = userRole === 'Approver' 
            ? (item.plant ? `${item.plant.plantCode} - ${item.plant.plantName}` : 'N/A') 
            : (item?.plantDept || "N/A");
        const departmentName = userRole === 'Approver' ? item?.department?.departmentName : ""; // Department is now part of plantDept for Requester
        const category = userRole === 'Approver' ? item?.category?.categoryName : (item?.category || "N/A");
// console.log("it is the checkliatdata" , item.draftData)
        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <TouchableOpacity disabled={item.status === 'Deactivated' || item.status === 'Expired'} onPress={() => {
                        // Check for canFill and fillMessage for Requester
                        if (userRole === 'Requester' && item.action !== 'Filled' && item.canFill === false && item.fillMessage) {
                            setCurrentFillMessage(item.fillMessage);
                            setIsFillMessageModalVisible(true);
                            return; // Prevent navigation
                        }

                        if (item.status === 'Syn') return;
                        if (userRole === 'Approver') {
                            if (item.status === 'Pending' || item.status === 'In Progress') {
                                navigations.navigate("ReviewChecklist", { id: targetSubmissionId });
                            } else if (item.status === 'Approved' || item.status === 'Completed') {
                                navigations.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, statusTab: "Approved" });
                            } else if (item.status === 'Rejected') {
                                navigations.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, statusTab: "Rejected" });
                            } else {
                                navigations.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId });
                            }
                        } else {
                            if (item.action === 'Filled') {
                                // For Requester: if status is Approved, navigate with statusTab: "Completed"
                                const statusTab = item.status === 'Approved' ? 'Completed' : undefined;
                                navigations.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, statusTab });
                            } else {
                                navigations.navigate("FillChecklist", {
                                    id: targetId,
                                    submissionId: item.status === "Draft" ? item.submissionId : null,
                                    submissionNumber: item.submissionNumber,
                                    preloadedData: item,
                                    isFillAgain: item.action === 'Fill Again'
                                });
                            }
                        }
                    }}>
                        <Text style={[styles.idCode, (item.status === 'Expired' || item.status === 'Deactivated') ? { color: '#ccc' } : { color: '#3C00C6' }]}>{checklistId}</Text>
                    </TouchableOpacity>
                    <View style={[styles.pendingBadge, { backgroundColor: statusBg }]}>
                        <Text style={[styles.pendingText, { color: statusColor }]}>{status}</Text>
                    </View>
                </View>
                <Text style={styles.cardTitle}>{checklistName}</Text>
                <View style={styles.tagRow}>
                    <View style={styles.priorityTag}><Text style={styles.priorityText}>{priority}</Text></View>
                    <View style={styles.versionTag}><Text style={styles.versionText}>V {version ? `${parseFloat(version).toFixed(1)}` : ''}</Text></View>
                </View>
                <View style={styles.detailsGrid}>
                    <View style={styles.detailItemContainer}>
                        <SvgXml xml={plantIcon} width={16} height={16} />
                        <Text style={styles.detailText} numberOfLines={2}>{plantDisplay || "N/A"}</Text>
                    </View>
                    {userRole === 'Approver' && (
                        <View style={styles.detailItemContainer}>
                            <SvgXml xml={deptIcon} width={16} height={16} />
                            <Text style={styles.detailText} numberOfLines={1}>{departmentName || "N/A"}</Text>
                        </View>
                    )}
                    <View style={styles.detailItemContainer}>
                        <SvgXml xml={categoryIcon} width={16} height={16} />
                        <Text style={styles.detailText}>{category || "N/A"}</Text>
                    </View>
                    <View style={styles.detailItemContainer}>
                        <SvgXml xml={freqIcon} width={16} height={16} />
                        <Text style={styles.detailText}>{item?.frequency || "N/A"}</Text>
                    </View>
                </View>

                <View style={styles.actionRow}>
                    {userRole === 'Approver' ? (
                        <>
                            <View style={styles.submittedByBox}>
                                <Text style={styles.submittedByLabel}>Submitted by:</Text>
                                <Text style={styles.submittedByName} numberOfLines={1}>{item?.submittedBy?.name || 'N/A'}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', flex: 0.7, gap: 10 }}>
                                <TouchableOpacity
                                    style={[
                                        styles.reviewButton,
                                        { flex: 1 },
                                        (item.status === 'Approved' || item.status === 'Rejected' || item.status === 'Deactivated') && { backgroundColor: '#E4D9FF' }
                                    ]}
                                    onPress={() => {
                                        if (item.status === 'Pending' || item.status === 'In Progress') {
                                            navigations.navigate("ReviewChecklist", { id: targetSubmissionId });
                                        } else if (item.status === 'Approved' || item.status === 'Completed') {
                                            navigations.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, statusTab: "Approved" });
                                            navigations.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, statusTab: "Approved", checklistId: targetId });
                                        } else if (item.status === 'Rejected') {
                                            navigations.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, statusTab: "Rejected" });
                                            navigations.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, statusTab: "Rejected", checklistId: targetId });
                                        } else {
                                            navigations.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId });
                                            navigations.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, checklistId: targetId });
                                        }
                                    }}
                                    disabled={item.status === 'Deactivated' || item.status === 'Expired'}
                                >
                                    <Text style={[
                                        styles.reviewButtonText,
                                        (item.status === 'Approved' || item.status === 'Rejected' || item.status === 'Deactivated') && { color: '#3C00C6' }
                                    ]}>
                                        {(item.status === 'Pending' || item.status === 'In Progress') ? 'Review' : 'View'}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.eyeBtn}
                                    onPress={() => navigations.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, checklistId: targetId })}
                                    disabled={item.status === 'Deactivated' || item.status === 'Expired'}
                                >
                                    <SvgXml xml={EYE_ICON_SVG} />
                                </TouchableOpacity>
                            </View>
                        </>
                    ) : (
                        <View style={{ flexDirection: 'row', flex: 1, gap: 10 }}>
                            <TouchableOpacity
                                style={[
                                    item?.action === 'Filled' ? styles.fillButton2 : styles.fillButton,
                                    { flex: 1 },
                                    (item.action === 'Expired' || item.status === 'Deactivated') && { backgroundColor: '#D0D5DD', borderWidth: 0 }
                                ]}
                                onPress={() => {
                                    if (item.action === 'Expired') return;
                                    if (item.status === 'Deactivated') return;
                                    // Check for canFill and fillMessage for Requester
                                    if (userRole === 'Requester' && item.action !== 'Filled' && item.canFill === false && item.fillMessage) {
                                        setCurrentFillMessage(item.fillMessage);
                                        setIsFillMessageModalVisible(true);
                                        return; // Prevent action
                                    }

                                    item.action === "Filled"
                                        ? navigations.navigate("ViewChecklist", { 
                                            id: targetId, 
                                            submissionId: targetSubmissionId, 
                                            preloadedData: item,
                                            statusTab: item.status === 'Approved' ? 'Completed' : undefined 
                                          })
                                        : navigations.navigate("FillChecklist", {
                                            id: targetId,
                                            submissionId: item.status === "Draft" ? item.submissionId : null,
                                            submissionNumber: item.submissionNumber,
                                            preloadedData: item,
                                            draftData: item.draftData,
                                            isFillAgain: item.action === 'Fill Again'
                                        })
                                }}
                                disabled={item.action === 'Filled' || item.action === 'Expired' || item.status === 'Deactivated'}
                            >
                                <Text style={item?.action === "Filled" ? styles.fillButtonText2 : styles.fillButtonText}>
                                    {(status === 'Draft' || status === 'Deactivated') ? btnText : item?.action}
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.eyeBtn, item.status === 'Deactivated' && { backgroundColor: '#D0D5DD', borderColor: '#D0D5DD' }]}
                                disabled={item.status === 'Deactivated'}
                                onPress={() => navigations.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, checklistId: targetId })}
                            >
                                <SvgXml xml={EYE_ICON_SVG} />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View >
        );
    };

    const ListFooter = () => {
        const approvedCount = userRole === 'Approver' ? (dashboardData?.summary?.approvedChecklists || 0) : (dashboardData?.metrics?.approved || 0);
        const pendingCount = userRole === 'Approver' ? (dashboardData?.summary?.pendingApproval || 0) : (dashboardData?.metrics?.pending || 0);
        const rejectedCount = userRole === 'Approver' ? (dashboardData?.summary?.rejectedChecklists || 0) : (dashboardData?.metrics?.rejected || 0);

        const rawTotal = userRole === 'Approver' ? (dashboardData?.summary?.totalChecklists || 0) : (dashboardData?.metrics?.totalChecklists || 0);
        const totalCount = Math.max(rawTotal, approvedCount + pendingCount + rejectedCount);
        const chartMax = totalCount > 0 ? Math.ceil(totalCount / 5) * 5 : 30;

        const barData = [
            {
                value: pendingCount,
                label: 'Pending',
                frontColor: '#F59E0B',
                topLabelComponent: () => (
                    <Text style={{ color: '#F59E0B', fontSize: 12, fontFamily: 'Arimo-Bold', marginBottom: 5 }}>{pendingCount}</Text>
                ),
            },

            {
                value: approvedCount,
                label: 'Approved',
                frontColor: '#16A34A',
                topLabelComponent: () => (
                    <Text style={{ color: '#16A34A', fontSize: 12, fontFamily: 'Arimo-Bold', marginBottom: 5 }}>{approvedCount}</Text>
                ),
            },
            {
                value: rejectedCount,
                label: 'Rejected',
                frontColor: '#DC2626',
                topLabelComponent: () => (
                    <Text style={{ color: '#DC2626', fontSize: 12, fontFamily: 'Arimo-Bold', marginBottom: 5 }}>{rejectedCount}</Text>
                ),
            },
        ];

        return (
            <View style={{ paddingBottom: 50 }}>
                {checklistData.length > 0 && (
                    <TouchableOpacity
                        style={styles.viewAllBtn}
                        onPress={() => navigations.navigate("ChecklistTab")}
                    >
                        <Text style={styles.viewAllText}>View All</Text>
                    </TouchableOpacity>
                )}

                <View style={styles.insightsContainer}>
                    <View style={styles.insightHeader}>
                        <Text style={styles.insightTitle}>Insights</Text>
                        {/* <TouchableOpacity style={styles.insightFilterBtn} onPress={() => setFilterModalVisible(true)}>
                            <Text style={styles.insightFilterText}>Filter </Text>
                            <SvgXml xml={Filter_icons} />
                        </TouchableOpacity> */}
                    </View>

                    {/* Insight Tabs Section - Connected to filter logic */}
                    {/* <View style={styles.tabContainer}>
                        {['Daily', 'Weekly', 'Monthly'].map((tab) => (
                            <TouchableOpacity
                                key={tab}
                                style={[styles.tabBtn, insightTab === tab && styles.activeTabBtn]}
                                onPress={() => {
                                    setInsightTab(tab);
                                    const today = new Date();
                                    let from = new Date();
                                    if (tab === 'Daily') {
                                        from = today;
                                        setIsTodaySelected(true);
                                    } else if (tab === 'Weekly') {
                                        from.setDate(today.getDate() - 7);
                                        setIsTodaySelected(false);
                                    } else if (tab === 'Monthly') {
                                        from.setDate(today.getDate() - 30);
                                        setIsTodaySelected(false);
                                    }
                                    setFromDate(from);
                                    setToDate(today);
                                }}
                            >
                                <Text style={[styles.tabText, insightTab === tab && styles.activeTabText]}>{tab}</Text>
                            </TouchableOpacity>
                        ))}
                    </View> */}

                    <View style={{ marginTop: 25, alignItems: 'center' }}>
                        <BarChart
                            data={barData}
                            barWidth={45}
                            spacing={35}
                            hideRules
                            xAxisThickness={0}
                            yAxisThickness={0}
                            yAxisTextStyle={{ color: '#667085', fontSize: 10 }}
                            noOfSections={5}
                            maxValue={chartMax}
                            yAxisSide="right"
                            isAnimated
                            animationDuration={800}
                            xAxisLabelTextStyle={{ color: '#667085', fontSize: 11, fontFamily: 'Arimo-Regular' }}
                            height={180}
                            width={width - 120}
                        />
                    </View>
                </View>
            </View>
        );
    };

    let filteredChecklistData = (Array.isArray(checklistData) ? checklistData : [])
        .filter((item) => {
            if (listSource === 'assigned') {
                return selectedFilter === 'All' || item.priority === selectedFilter;
            }

            const statusMatch =
                statusFilter === 'All' ||
                (statusFilter === 'Pending' &&
                    (item.status === 'Pending' ||
                        item.status === 'In Progress' ||
                        item.status === 'Draft' ||
                        item.status === 'Syn')) ||
                (statusFilter === 'Completed' &&
                    (item.status === 'Approved' ||
                        item.status === 'Rejected' ||
                        item.status === 'Completed'));

            const priorityMatch =
                selectedFilter === 'All' || item.priority === selectedFilter;

            return statusMatch && priorityMatch;
        });

    // --- REMOVE DUPLICATES ---
    // This will ensure that only the first occurrence of each checklistId is kept.
    const uniqueChecklistIds = new Set();
    filteredChecklistData = filteredChecklistData.filter(item => {
        const checklistId = userRole === 'Approver' ? item.checklist?.checklistId : item.checklistId;
        if (!uniqueChecklistIds.has(checklistId)) {
            uniqueChecklistIds.add(checklistId);
            return true;
        }
        return false;
    });

    // Merge offline queue status for Requester
    if (userRole === 'Requester') {
        filteredChecklistData = filteredChecklistData.map(item => {
            const offlineItem = offlineQueue.find(q => q.checklistId === item.id || q.checklistId === item._id);
            if (offlineItem && offlineItem.status === 'Pending') {
                // Overwrite status to 'Syn' for display purposes
                return { ...item, status: 'Syn', originalStatus: item.status };
            }
            return item;
        });
    }

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            <StatusBar backgroundColor="#3F00B5" barStyle="light-content" />

            <View style={[styles.header, { paddingTop: insets.top }]}>
                <View style={styles.topBar}>
                    <TouchableOpacity onPress={handleOpenDrawer}>
                        <Text style={{ color: 'white', fontSize: 24 }}>☰</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Dashboard</Text>
                    <TouchableOpacity onPress={() => navigations.navigate("Notifications")}>
                        <SvgXml xml={hasUnread ? Notification_btn : Unread_Notification} />
                    </TouchableOpacity>
                </View>

                <View style={styles.userInfo}>
                    <Text style={styles.userName}>{userName || 'User'}</Text>
                    <Text style={styles.userDate}>{getFormattedDateTime()}</Text>
                </View>

                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={styles.statsRow}
                    contentContainerStyle={styles.statsScrollContent}
                >
                    {stats.map((stat) => {
                        const isClickable = stat.count > 0;
                        const CardWrapper = isClickable ? TouchableOpacity : View;
                        const cardProps = isClickable ? {
                            onPress: () => {
                                if (stat.id === '1' && userRole === 'Approver') {
                                    // Today Checklists - navigate with date filter and limit=1000
                                    const todayStr = new Date().toISOString(); // Use ISO string for reliable parsing
                                    (navigations as any).navigate("ChecklistTab", {
                                        statusFilter: 'All',
                                        dateFrom: todayStr,
                                        dateTo: todayStr,
                                        isTodayCard: true,
                                        fromDashboard: true, // This was missing
                                        level : "Today Checklists"
                                    });
                                } else if (stat.label === 'Total Checklist') {
                                    (navigations as any).navigate("ChecklistTab", {
                                        statusFilter: 'All',
                                        fromDashboard: true
                                    });
                                }
                                else if (stat.label === 'Pending Checklist' || stat.label === 'Pending Approval') {
                                    (navigations as any).navigate("ChecklistTab", {
                                        statusFilter: 'Pending',
                                        fromDashboard: true
                                    });
                                } else if (stat.id === '3' && userRole === 'Requester') {
                                    // Approved Checklist - limit=10
                                    (navigations as any).navigate("ChecklistTab", {
                                        statusFilter: 'Completed',
                                        fromDashboard: true
                                    });
                                } else if (stat.id === '4' && userRole === 'Requester') {
                                    // Rejected Checklist - limit=10
                                    (navigations as any).navigate("ChecklistTab", {
                                        statusFilter: 'Rejected',
                                        fromDashboard: true
                                    });
                                } else if (userRole === 'Approver') {
                                    // Other Approver cards - limit=10
                                    const statusMap: any = {
                                        '2': 'All', // Total Checklist
                                        '3': 'Pending', // Pending Approval
                                        '4': 'Approved', // Approved
                                        '5': 'Rejected' // Rejected
                                    };
                                    (navigations as any).navigate("ChecklistTab", {
                                        statusFilter: statusMap[stat.id] || 'All',
                                        fromDashboard: true
                                    });
                                }
                            }
                        } : {};

                        return (
                            <CardWrapper key={stat.id} style={[styles.statBox, !isClickable && { opacity: 0.6 }]} {...cardProps}>
                                <SvgXml xml={stat.icon} width={30} height={30} />
                                <Text style={styles.statCount}>{stat.count}</Text>
                                <Text style={styles.statLabel}>{stat.label}</Text>
                            </CardWrapper>
                        );
                    })}
                </ScrollView>
            </View>

            <View style={styles.content}>
                <View style={styles.filterSection}>
                    <Text style={styles.sectionTitle}>Recently Pending Checklists</Text>
                    <View>
                        <TouchableOpacity style={styles.filterDropdown} onPress={() => setShowFilter(!showFilter)}>
                            {isFilterActive && <View style={styles.filterDot} />}
                            <Text style={styles.filterText}>{selectedFilter}</Text>
                            {showFilter ? <SvgXml xml={Chevron_Down} style={{ marginLeft: 5 }} /> : <SvgXml xml={Chevron_Up} style={{ marginLeft: 5 }} />}
                        </TouchableOpacity>
                        {showFilter && (
                            <View style={styles.dropdownMenu}>
                                {['All', 'High', 'Low', 'Medium'].map((f) => (
                                    <TouchableOpacity key={f} onPress={() => { setSelectedFilter(f); setShowFilter(false); }} style={styles.dropdownItem}>
                                        <Text style={{ color: "#717182", fontFamily: 'Arimo-Regular', fontSize: 12 }}>{f}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>
                </View>

                <FlatList
                    data={filteredChecklistData.slice(0, 3)}
                    renderItem={renderCard}
                    keyExtractor={(item, index) => {
                        const checklistId = userRole === 'Approver' ? item?.checklist?.checklistId : (item.checklistId || item.id || item._id);
                        return checklistId || `item-${index}`;
                    }}
                    onScrollBeginDrag={() => setShowFilter(false)} // Close dropdown on scroll
                    ListFooterComponent={ListFooter}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={{ alignItems: 'center', marginTop: 30, marginBottom: 30 }}>
                            <Text style={{ color: '#717182', fontSize: 14 }}>
                                No Data Found
                            </Text>
                        </View>
                    }
                />
            </View>

            {/* FILTER MODAL */}
            <Modal visible={isFilterModalVisible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Filter</Text>
                            <TouchableOpacity onPress={() => setFilterModalVisible(false)}><Text style={{ fontSize: 20 }}>✕</Text></TouchableOpacity>
                        </View>
                        <View style={styles.modalBody}>
                            <View style={styles.modalSidebar}>
                                <Text style={styles.sidebarActive}>Date Range</Text>
                                <Text style={styles.sidebarItem}>Monthly</Text>
                                <Text style={styles.sidebarItem}>Weekly</Text>
                            </View>
                            <View style={styles.modalForm}>
                                <Text style={{ fontWeight: 'bold', marginBottom: 10 }}>Select Date Range</Text>

                                <Text style={styles.inputLabelField}>From</Text>
                                <TouchableOpacity style={styles.datePickerInputBox} onPress={() => setOpenFrom(true)}>
                                    <SvgXml xml={Calendar_icon} width={14} height={14} style={{ marginRight: 8 }} />
                                    <Text style={styles.dateTextStringInput}>{fromDate.toLocaleDateString()}</Text>
                                </TouchableOpacity>

                                <Text style={styles.inputLabelField}>To</Text>
                                <TouchableOpacity style={styles.datePickerInputBox} onPress={() => setOpenTo(true)}>
                                    <SvgXml xml={Calendar_icon} width={14} height={14} style={{ marginRight: 8 }} />
                                    <Text style={styles.dateTextStringInput}>{toDate.toLocaleDateString()}</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={{ flexDirection: 'row', alignItems: 'center', marginTop: 15 }}
                                    onPress={() => setIsTodaySelected(!isTodaySelected)}
                                    activeOpacity={0.7}
                                >
                                    <View style={{
                                        width: 18,
                                        height: 18,
                                        borderRadius: 9,
                                        borderWidth: 1,
                                        borderColor: isTodaySelected ? '#3C00C6' : '#DDD',
                                        backgroundColor: isTodaySelected ? '#3C00C6' : 'transparent',
                                        marginRight: 8,
                                        justifyContent: 'center',
                                        alignItems: 'center'
                                    }}>
                                        {isTodaySelected && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: 'white' }} />}
                                    </View>
                                    <Text style={{ color: isTodaySelected ? '#3C00C6' : '#000' }}>Today</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                        <View style={styles.modalFooter}>
                            <TouchableOpacity
                                style={styles.resetBtn}
                                onPress={() => {
                                    setFromDate(new Date());
                                    setToDate(new Date());
                                    setIsTodaySelected(false);
                                    setFilterModalVisible(false);
                                    // Small timeout to ensure state update doesn't race with fetch
                                    setTimeout(() => fetchDashboardData(), 0);
                                }}
                            >
                                <Text style={{ color: '#666' }}>Reset All</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.applyBtn}
                                onPress={() => {
                                    setFilterModalVisible(false);
                                    fetchDashboardData();
                                }}
                            >
                                <Text style={{ color: 'white', fontWeight: 'bold' }}>Apply Filters</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Date Pickers */}
                <DatePicker
                    modal
                    open={openFrom}
                    date={fromDate}
                    mode="date"
                    onConfirm={(date) => {
                        setOpenFrom(false);
                        setFromDate(date);
                        setIsTodaySelected(false);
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
                        setIsTodaySelected(false);
                    }}
                    onCancel={() => setOpenTo(false)}
                />
            </Modal>

            {/* Custom Fill Message Modal */}
            <Modal transparent visible={isFillMessageModalVisible} animationType="fade">
                <View style={styles.overlay}>
                    <View style={styles.saveModalContent}>
                        <View style={[styles.saveIconWrapper, { backgroundColor: '#FEF0C7' }]}>
                            <SvgXml
                                xml={`<svg width="45" height="45" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`}
                            />
                        </View>
                        <Text style={styles.saveModalTitle}>Cannot Fill Checklist</Text>
                        <Text style={styles.saveModalText}>{currentFillMessage}</Text>

                        <View style={styles.saveModalButtons}>
                            <TouchableOpacity
                                style={[styles.modalSaveBtnAction, { backgroundColor: '#F59E0B', marginLeft: 0, width: '100%' }]}
                                onPress={() => {
                                    setIsFillMessageModalVisible(false);
                                    setCurrentFillMessage('');
                                }}
                            >
                                <Text style={styles.modalSaveBtnText}>Okay</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FB' },
    header: {
        backgroundColor: '#3F00B5',
        height: height * 0.29,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        paddingVertical: 20
    },
    topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', },
    headerTitle: { color: '#FFFFFF', fontSize: 20, fontFamily: 'Arimo-Bold' },
    userInfo: { marginTop: 15 },
    userName: { color: '#FFFFFF', fontSize: 24, fontFamily: 'Arimo-Bold' },
    userDate: { color: '#C7C7C7', fontSize: 12, marginTop: 5, fontFamily: 'Arimo-Regular' },
    statsRow: { position: 'absolute', bottom: -45, left: 0, right: 0 },
    statsScrollContent: { paddingHorizontal: 20, gap: 10, flexDirection: 'row' },
    statBox: {
        backgroundColor: 'white',
        width: (width - 60) / 3,
        padding: 12,
        borderRadius: 15,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    statCount: { fontSize: 24, fontFamily: 'Arimo-Bold', color: '#101828', marginTop: 8, marginLeft: 3 },
    statLabel: { fontSize: 10, color: '#6A7282', marginLeft: 3, fontFamily: 'Arimo-Regular' },
    content: { flex: 1, marginTop: 60, paddingHorizontal: 20 },
    filterSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, zIndex: 10 },
    sectionTitle: { fontSize: 18, fontFamily: 'Arimo-Bold', color: '#101828' },
    filterDropdown: {
        flexDirection: 'row',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        backgroundColor: 'white',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative'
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
    filterText: { fontSize: 12, color: '#717182', fontFamily: 'Arimo-Regular' },
    dropdownMenu: {
        position: 'absolute',
        top: 35,
        right: 0,
        backgroundColor: 'white',
        borderRadius: 8,
        elevation: 5,
        width: 100,
        zIndex: 1000,
    },
    dropdownItem: { padding: 10, borderBottomWidth: 0.5, borderColor: '#EEE' },
    card: {
        backgroundColor: 'white',
        borderRadius: 15,
        padding: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#E0E7FF',
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
    idCode: { fontSize: 12, color: '#3C00C6', fontFamily: 'Arimo-Bold' },
    pendingBadge: { backgroundColor: '#FEF9C2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
    pendingText: { color: '#A65F00', fontSize: 12, fontFamily: 'Arimo-Bold' },
    cardTitle: { fontSize: 16, fontFamily: 'Arimo-Bold', color: '#101828', marginVertical: 8 },
    tagRow: { flexDirection: 'row', marginBottom: 12 },
    priorityTag: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, marginRight: 8, borderColor: '#991B1B', borderWidth: 1 },
    priorityText: { color: '#991B1B', fontSize: 10, fontFamily: 'Arimo-Regular' },
    versionTag: { backgroundColor: '#3C00C61A', borderColor: '#3C00C6', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, borderWidth: 1 },
    versionText: { color: '#3C00C6', fontSize: 10, fontFamily: 'Arimo-Regular' },
    detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
    detailItemContainer: { width: '50%', flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    detailText: { fontSize: 12, color: '#374151', marginLeft: 6, fontFamily: 'Arimo-Regular', flexShrink: 1 },
    fillButton: { backgroundColor: '#FF6B35', height: 42, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    fillButton2: { backgroundColor: '#E4D9FF', height: 42, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    fillButtonText: { color: 'white', fontFamily: "Arimo-Bold", fontSize: 14 },
    fillButtonText2: { color: '#3C00C6', fontFamily: "Arimo-Bold", fontSize: 14 },
    viewAllBtn: { height: 45, borderRadius: 10, borderWidth: 1, borderColor: '#D0D5DD', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    viewAllText: { color: '#667085', fontWeight: '600' },
    insightsContainer: { backgroundColor: '#E8E7FD', borderRadius: 20, padding: 15 },
    insightHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    insightTitle: { fontSize: 18, fontWeight: 'bold' },
    insightFilterBtn: { backgroundColor: '#FF6B35', flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, alignItems: 'center' },
    insightFilterText: { color: 'white', fontSize: 12 },
    tabContainer: { flexDirection: 'row', backgroundColor: 'white', borderRadius: 10, marginTop: 15, padding: 4 },
    tabBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
    activeTabBtn: { backgroundColor: '#FF6B35' },
    tabText: { color: '#667085' },
    activeTabText: { color: 'white', fontWeight: 'bold' },
    legendContainer: { flexDirection: 'row', marginTop: 15, marginBottom: 10 },
    legendItem: { flexDirection: 'row', alignItems: 'center', marginRight: 15 },
    dot: { width: 8, height: 8, borderRadius: 4, marginRight: 5 },
    legendText: { fontSize: 10, color: '#667085' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: 'white', borderTopLeftRadius: 20, borderTopRightRadius: 20, height: height * 0.4 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 10, borderBottomWidth: 1, borderColor: '#EEE' },
    modalTitle: { fontSize: 18, fontWeight: 'bold' },
    modalBody: { flex: 1, flexDirection: 'row' },
    modalSidebar: { width: '30%', borderRightWidth: 1, borderColor: '#EEE' },
    sidebarActive: { padding: 15, color: '#3C00C6', fontWeight: 'bold', borderLeftWidth: 3, borderColor: '#3C00C6', backgroundColor: '#F8F9FB' },
    sidebarItem: { padding: 15, color: '#667085' },
    modalForm: { flex: 1, paddingHorizontal: 10, paddingVertical: 3 },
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
        width: "60%"
    },
    dateTextStringInput: {
        flex: 1,
        fontSize: 13,
        color: '#334155',
    },
    modalFooter: { flexDirection: 'row', padding: 20, justifyContent: 'space-between', borderTopWidth: 1, borderColor: '#EEE' },
    resetBtn: { paddingVertical: 8, paddingHorizontal: 15, backgroundColor: '#F2F2F7', borderRadius: 10 },
    applyBtn: { backgroundColor: '#FF6B35', paddingHorizontal: 30, borderRadius: 10, justifyContent: 'center' },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    submittedByBox: {
        flex: 0.3,
        height: 42,
        backgroundColor: '#F2EFFF',
        paddingHorizontal: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E4E7EC',
        justifyContent: 'center',
        marginRight: 10,
    },
    submittedByLabel: {
        fontSize: 9,
        color: '#667085',
        fontFamily: 'Arimo-Regular',
    },
    submittedByName: {
        fontSize: 11,
        color: '#101828',
        fontFamily: 'Arimo-SemiBold',
    },
    reviewButton: {
        flex: 0.7,
        height: 42,
        backgroundColor: '#FF6B35',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    reviewButtonText: {
        color: 'white',
        fontFamily: 'Arimo-Bold',
        fontSize: 14,
    },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    saveModalContent: { width: '90%', backgroundColor: 'white', borderRadius: 20, padding: 24, alignItems: 'center' },
    saveIconWrapper: { marginBottom: 15, padding: 10, borderRadius: 30 },
    saveModalTitle: { fontSize: 20, fontFamily: 'Arimo-Bold', color: '#101828', marginBottom: 10 },
    saveModalText: { fontSize: 14, fontFamily: 'Arimo-Regular', color: '#667085', textAlign: 'center', marginBottom: 25 },
    saveModalButtons: { flexDirection: 'row', width: '100%', justifyContent: 'space-between' },
    modalSaveBtnAction: { flex: 1, height: 48, backgroundColor: '#F35B04', borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
    modalSaveBtnText: { color: 'white', fontFamily: 'Arimo-Bold', fontSize: 16 },
    eyeBtn: {
        width: 42,
        height: 42,
        backgroundColor: '#F2EFFF',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#3C00C640'
    },
});

export default Dashboard;