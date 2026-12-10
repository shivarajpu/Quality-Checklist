import React, { useState, useEffect, useCallback  ,useRef} from 'react';
import {
    StyleSheet, View, Text, TouchableOpacity, FlatList,
    TextInput, Dimensions, Modal, ScrollView, ActivityIndicator, Alert, RefreshControl, StatusBar,
    Platform
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { Filter_icon } from '../../../assets/svg';
import NetInfo from "@react-native-community/netinfo";
import { offlineSync, SyncQueueItem } from './offlineSync';
import DatePicker from 'react-native-date-picker';
import { apiService } from '../../../api/apiService';
import { useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';
import { useFocusEffect } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
const { width } = Dimensions.get('window');

const EYE_ICON_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3C00C6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;

const ChecklistScreen = ({ navigation, route }: any) => {
    const navigations = useNavigation();
    const insets = useSafeAreaInsets();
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
    const calendarIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;

    const handleOpenDrawer = () => {
        if (navigation?.openDrawer) {
            navigation.openDrawer();
        } else {
            console.warn("Drawer Navigator is not configured!");
        }
    };

    // States
    const [activeFilter, setActiveFilter] = useState('All');
    const [filterModal, setFilterModal] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('Date Range');
    const [filterPriority, setFilterPriority] = useState('All');
    const [filterPlant, setFilterPlant] = useState('All');
    const [plants, setPlants] = useState<any[]>([]);

    // Filter Modal Date States
    const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)));
    const [toDate, setToDate] = useState(new Date());
    const [openFrom, setOpenFrom] = useState(false);
    const [openTo, setOpenTo] = useState(false);
    const [searchText, setSearchText] = useState('');

    // API & Loading States
    const [checklistData, setChecklistData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [offlineQueue, setOfflineQueue] = useState<SyncQueueItem[]>([]);
    const [isFillMessageModalVisible, setIsFillMessageModalVisible] = useState(false);
    const [currentFillMessage, setCurrentFillMessage] = useState('');

    const [isFromDashboard, setIsFromDashboard] = useState(false);
    const navigatingToDetailRef = useRef(false); // NEW — track karta hai ki hum khud detail screen pe gaye the
    const isDefaultDateRange = () => {
        const defaultFrom = new Date(new Date().setDate(new Date().getDate() - 30));
        return fromDate.toDateString() === defaultFrom.toDateString() && toDate.toDateString() === new Date().toDateString();
    };

    // --- CHECK IF FILTERS ARE APPLIED ---
    const isFilterActive =
        filterPriority !== 'All' || filterPlant !== 'All' || searchText !== '' || !isDefaultDateRange();


    const { checklistId: targetChecklistId, statusFilter: initialStatusFilter, isTodayCard, dateFrom: todayDateFrom, dateTo: todayDateTo, fromDashboard, level: userLevel } = (route.params || {}) as any;
    // --- REDUX ROLE & TOKEN ---
    const { role: userRole, token: token, id: loggedInUserId } = useSelector((state: RootState) => state.auth);

    const tabs = userRole === 'Approver'
        ? ['All Checklist', 'Pending Checklist', 'Completed Checklist']
        : ['All Checklist', 'Pending Checklist', 'Overdue Checklist', 'Completed Checklist'];

    const handleResetFilters = () => {
        setFilterPriority('All');
        setFilterPlant('All');
        setSearchText('');
        setActiveFilter('All');
        setFromDate(new Date(new Date().setDate(new Date().getDate() - 30)));
        setToDate(new Date());
        if (targetChecklistId) {
            navigation.setParams({ checklistId: undefined, statusFilter: undefined });
        } else if (initialStatusFilter) {
            navigation.setParams({ statusFilter: undefined });
        }
    };

useEffect(() => {
    const unsubscribe = navigation.addListener('focus', (e: any) => {
        const { statusFilter, isTodayCard, dateFrom, dateTo, fromDashboard, level, checklistId } = (route.params || {}) as any;

        // Case 1: Fresh navigate with explicit intent from Dashboard
        if (fromDashboard) {
            const defaultFrom = new Date(new Date().setDate(new Date().getDate() - 30));
            const defaultTo = new Date();

            setFilterPriority('All');
            setFilterPlant('All');
            setSearchText('');
            setActiveFilter(statusFilter || 'All');
            setFromDate(isTodayCard && dateFrom ? new Date(dateFrom) : defaultFrom);
            setToDate(isTodayCard && dateTo ? new Date(dateTo) : defaultTo);

            setIsFromDashboard(true);
            navigatingToDetailRef.current = false;
            navigation.setParams({
                fromDashboard: undefined,
                isTodayCard: undefined,
                dateFrom: undefined,
                dateTo: undefined,
                level: undefined,
            });
            return;
        }

        // Case 2: Fresh navigate carrying only a statusFilter (e.g. from a notification)
        if (statusFilter) {
            setIsFromDashboard(true);
            setActiveFilter(statusFilter);
            navigatingToDetailRef.current = false;
            navigation.setParams({ statusFilter: undefined });
            return;
        }

        // Case 3: Targeted single checklist highlight (notification / deep-link with checklistId)
        if (checklistId) {
            setIsFromDashboard(false);
            setFilterPriority('All');
            setFilterPlant('All');
            setSearchText('');
            setActiveFilter('All');
            setFromDate(new Date(new Date().setDate(new Date().getDate() - 30)));
            setToDate(new Date());
            navigatingToDetailRef.current = false;
            return;
        }

        // -----------------------------------------------------------------
        // FIX: actionType (GO_BACK/POP) detect karna nested navigators me
        // reliable nahi hai. Isliye ab hum khud track karte hain ki humne
        // ViewChecklist/FillChecklist/ReviewChecklist par navigate kiya tha
        // ya nahi (navigatingToDetailRef flag — set hota hai onPress
        // handlers me navigate call se pehle).
        //
        // Case 4: Agar flag TRUE hai -> matlab hum ViewChecklist/
        // FillChecklist se WAPAS aaye hain -> filters/tab PRESERVE karo,
        // kuch reset mat karo.
        // -----------------------------------------------------------------
        if (navigatingToDetailRef.current) {
            navigatingToDetailRef.current = false; // consume the flag
            return;
        }

        // Case 5: Flag FALSE hai -> matlab yeh focus kisi aur jagah se aaya
        // hai (Drawer, bottom-tab re-select, dusre screen se navigate,
        // login ke baad pehli baar, etc.) -> filters ko DEFAULT par
        // RESET karo.
        setIsFromDashboard(false);
        handleResetFilters();
    });

    return unsubscribe;
}, [navigation, route.params]);

    const fetchOfflineQueue = useCallback(async () => {
        const queue = await offlineSync.getQueue();
        setOfflineQueue(queue);
    }, []);

    useFocusEffect(
        useCallback(() => {
            // This hook now only fetches data that doesn't change often,
            // like master data for filters and the offline queue.
            // It no longer handles filter state to avoid race conditions.
            fetchMasterData();
            fetchOfflineQueue();
        }, [token]) // Depends on token to re-fetch if user logs in/out.
    );

    useEffect(() => {
        // This is now the definitive effect for handling navigation params.
        const { statusFilter, checklistId } = (route.params || {}) as any;
        if (statusFilter) {
            setActiveFilter(statusFilter);
            navigation.setParams({ statusFilter: undefined }); // Consume param
            return;
        }

        // -----------------------------------------------------------------
        // FIX (Background-resume case): jab app background se resume hoti
        // hai aur notification pehle se hi Checklist screen ke checklistId
        // ko target karta hai, to agar user pehle se hi isi screen par tha
        // jab app background gayi thi, React Navigation is baar ek naya
        // 'focus' event FIRE NAHI karta (koi blur->focus transition nahi
        // hua). Isliye 'focus' listener ke andar wala Case 3 reset kabhi
        // chalta hi nahi is scenario mein — sirf route.params badalta hai.
        //
        // Ye effect sirf route.params par depend karta hai (focus event par
        // nahi), isliye ye har baar chalega jab checklistId set/update ho —
        // chahe screen already focused ho ya na ho. Isse:
        //   1) UI filters (tab/date/priority/plant/search) reset ho jaate
        //      hain, taaki purana restrictive state na rahe.
        //   2) fetchChecklistData() explicitly call kiya jaata hai, kyunki
        //      agar activeFilter pehle se hi 'All' tha, setActiveFilter
        //      no-op hoga aur wo dependency-based fetch effect dobara
        //      trigger hi nahi hoga — is wajah se backend se purani
        //      (restrictive) statusTab ke saath hi data aata rehta tha aur
        //      target checklist kabhi return hi nahi hoti thi.
        // -----------------------------------------------------------------
        if (checklistId) {
            setIsFromDashboard(false);
            setFilterPriority('All');
            setFilterPlant('All');
            setSearchText('');
            setActiveFilter('All');
            setFromDate(new Date(new Date().setDate(new Date().getDate() - 30)));
            setToDate(new Date());
            // Force a fresh fetch regardless of whether any of the above
            // setState calls actually changed a value (e.g. activeFilter
            // was already 'All') — otherwise the fetch-trigger effect
            // might not re-run and stale/filtered data would remain.
            fetchChecklistData();
        }
    }, [route.params]);

    useEffect(() => {
        const runSync = async () => {
            if (token) {
                await offlineSync.processSync(token);
                // Always refresh data to clear "Syn" status once syncing attempt finishes.
                // We pass 'false' to refresh silently without showing the full-screen loader.
                fetchChecklistData(false);
                fetchOfflineQueue();
            }
        };

        const unsubscribe = NetInfo.addEventListener(state => {
            if (state.isConnected) {
                runSync();
            }
        });

        // Check initial connectivity and sync if online
        NetInfo.fetch().then(state => {
            if (state.isConnected) runSync();
        });

        return () => unsubscribe();
    }, [token, fetchChecklistData, fetchOfflineQueue]);

    const fetchMasterData = async () => {
        try {
            const res = userRole === 'Approver'
                ? await apiService.get('/approver/master-data', token)
                : await apiService.get('/requester/master-data', token);
            if (res && res.success) {
                setPlants(res.data.plants || []);
            }
        } catch (error) {
            console.error("Master Data Fetch Error:", error);
        }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchChecklistData();
        setRefreshing(false);
    }, [fetchChecklistData]);

    const fetchChecklistData = useCallback(async (showLoading = true) => {
        if (showLoading) setLoading(true);
        try {
            // Use role-based and filter-based API endpoint
            let url;
            if (userRole === 'Approver') {
                url = activeFilter === 'Pending' ? '/approver/pending' : '/approver/all';
            } else {
                url = '/requester/assigned-checklists';
            }

            const formatDateForAPI = (date: Date) => {
                const y = date.getFullYear();
                const m = String(date.getMonth() + 1).padStart(2, '0');
                const d = String(date.getDate()).padStart(2, '0');
                return `${y}-${m}-${d}`;
            };

            // If coming from "Today Checklists", force statusTab to 'All' and only use date filters.
            const isTodayChecklistNavigation = userLevel === "Today Checklists";
            let st = isTodayChecklistNavigation ? 'All' : (activeFilter === 'Overdue' ? 'Overdue' : activeFilter);

            if (userRole === 'Requester') {
                if (activeFilter === 'Completed') {
                    st = 'Completed,Rejected'; // Completed tab shows both Completed and Rejected
                } else if (fromDashboard) {
                    // Logic for dashboard navigation from previous changes
                    if (initialStatusFilter === 'Completed') st = 'approved';
                    else if (initialStatusFilter === 'Rejected') st = 'rejected';
                    else if (initialStatusFilter === 'All') st = 'all';
                }
            }

            const queryParams = new URLSearchParams({
                statusTab: st,
                search: searchText,
                page: '1',
                limit: '1000',
            });

            // Only send a date range when the user has actually applied a custom one.
            // The default 30-day window is treated as "no filter" (see isDefaultDateRange),
            // so the tabs fetch everything for that status instead of hiding older items.
            const defaultFromDate = new Date(new Date().setDate(new Date().getDate() - 30));
            const useDateRange = !(fromDate.toDateString() === defaultFromDate.toDateString() && toDate.toDateString() === new Date().toDateString());

            if (userRole === 'Approver') {
                if (useDateRange) {
                    queryParams.append('dateFrom', formatDateForAPI(fromDate));
                    queryParams.append('dateTo', formatDateForAPI(toDate));
                }

                // Plant filter for Approver
                if (filterPlant !== 'All') {
                    queryParams.append('plant', filterPlant);
                }
            } else {
                if (useDateRange) {
                    queryParams.append('startDate', formatDateForAPI(fromDate));
                    queryParams.append('endDate', formatDateForAPI(toDate));
                }
                // Plant filter for Requester
                if (filterPlant !== 'All') {
                    queryParams.append('plantId', filterPlant);
                }
            }
            url += `?${queryParams.toString()}`;

            console.log("TODAY CHECKLIST DEBUG: API URL ->", url, "from date:", fromDate.toDateString(), "to date:", toDate.toDateString());
            console.log("CHECKLIST SCREEN: Calling API ->", url);

            const resJson = await apiService.get(url, token);

            if (resJson.success) {
                // Extract data based on role response structure
                console.log("CHECKLIST SCREEN: API Response Data ->", JSON.stringify(resJson.data, null, 2));
                const data = userRole === 'Approver'
                    ? resJson.data?.submissions
                    : resJson.data?.tasks || resJson.data?.checklists || resJson.data?.assignedTasks;

                setChecklistData(data || []);
                console.log("Fetched Checklist Data:", data);
            } else {
                console.error("API Error:", resJson.message);
            }
        } catch (error) {
            console.error("Fetch Checklist Error:", error);
        } finally {
            setLoading(false);
        }
    }, [token, userRole, activeFilter, searchText, fromDate, toDate, filterPlant]);

    useEffect(() => {
        // This is now the single source of truth for fetching checklist data.
        // It runs ONLY when the activeFilter or searchText changes.
        // The check for activeFilter prevents an initial call with a stale "All" value
        // before the navigation parameter is processed.
        if (activeFilter) {
            fetchChecklistData();
        } else {
            // If no filter is active (e.g., initial load from bottom tab), reset and fetch.
            handleResetFilters();
        }

    }, [activeFilter, searchText, fromDate, toDate, filterPlant, userRole]);

    const getFilteredData = () => {
        // -----------------------------------------------------------------
        // FIX: Jab notification / deep-link se ek specific checklist target
        // ki gayi ho (targetChecklistId present), to us item ko sirf ID/Code
        // se match karke seedha return kar do. Iske baad tab-status filter,
        // search filter, priority filter, plant filter, date-range filter —
        // koi bhi filter is item ko exclude nahi karega.
        //
        // Pehle: match hone ke baad bhi neeche wale saare filters isi
        // 'filtered' array par chalte the, aur agar item ka status/date
        // active tab ya date-range se match nahi karta tha to who item
        // discard ho jaata tha -> list empty -> "No records available".
        // Yahi wajah thi ki Background/Foreground me (jahan purane filters
        // ya restrictive tab/date state already set ho sakta hai) data
        // nahi dikhta tha, jabki Kill mode me (fresh defaults ki wajah se)
        // dikh jaata tha.
        // -----------------------------------------------------------------
        if (targetChecklistId) {
            return checklistData.filter(item => {
                if (userRole === 'Approver') {
                    // Actual API response (submissions list) ke hisaab se ek submission
                    // object mein ye possible identifiers hote hain:
                    //   item._id                  -> Mongo _id of the submission
                    //   item.submissionId          -> human-readable code, e.g. "SUB030820260008"
                    //   item.checklist._id         -> Mongo _id of the checklist template
                    //   item.checklist.checklistId -> human-readable code, e.g. "CHK030820260031"
                    //
                    // Pehle sirf checklist._id aur checklist.checklistId check ho rahe
                    // the — item.submissionId (jo backend notification me sabse zyada
                    // likely bheja jaata hai, kyunki wahi is specific submission ka
                    // unique human code hai) check hi nahi ho raha tha. Isi wajah se
                    // Approver ke case mein match kabhi hota hi nahi tha.
                    const checklistDefId = item?.checklist?._id;
                    const checklistCode = item?.checklist?.checklistId;
                    const submissionMongoId = item?._id;
                    const submissionCode = item?.submissionId;
                    return (
                        submissionCode === targetChecklistId ||
                        submissionMongoId === targetChecklistId ||
                        checklistDefId === targetChecklistId ||
                        checklistCode === targetChecklistId
                    );
                }
                const itemId = item.id;
                const itemCode = item.checklistId;
                return itemId === targetChecklistId || itemCode === targetChecklistId;
            });
        }

        let filtered = [...checklistData];

        // Merge local queue status: if an item is pending sync, we display its status as "Syn"
        if (userRole === 'Requester') {
            filtered = filtered.map(item => {
                const offline = offlineQueue.find(q => q.checklistId === item.id || q.checklistId === item.checklistId);
                if (offline && offline.status === 'Pending') {
                    // Store original status to keep item in correct tab while syncing
                    return { ...item, status: 'Syn', originalStatus: item.status };
                }
                return item;
            });
        }

        // 1. Tab Status Filter
        if (activeFilter === 'Pending') {
            filtered = filtered.filter(item => item.status === 'Pending'|| item.status === 'Overdue'|| item.status === 'In Progress' || item.status === 'Draft' || (item.status === 'Syn' && (item.originalStatus === 'Pending' || item.originalStatus === 'In Progress' || item.originalStatus === 'Draft'|| item.status === 'Overdue')));
        } else if (activeFilter === 'Completed') {
            filtered = filtered.filter(item => item.status === 'Approved' || item.status === 'Rejected' || item.status === 'Completed' || (item.status === 'Syn' && (item.originalStatus === 'Approved' || item.originalStatus === 'Rejected' || item.originalStatus === 'Completed')));
        } else if (activeFilter === 'Overdue') {
            filtered = filtered.filter(item => item.status === 'Overdue' || item.status === 'Expired' || (item.status === 'Syn' && (item.originalStatus === 'Overdue' || item.originalStatus === 'Expired')));
        }


        // 2. Search Box Filter
        if (searchText) {
            filtered = filtered.filter(item =>
            (userRole === 'Approver'
                ? item.checklist?.title?.toLowerCase().includes(searchText.toLowerCase()) || item.checklist?.checklistId?.toLowerCase().includes(searchText.toLowerCase())
                : item.checklistName?.toLowerCase().includes(searchText.toLowerCase()) || item.checklistId?.toLowerCase().includes(searchText.toLowerCase())
            )
            );
        }

        // 3. Modal Priority Filter
        if (filterPriority !== 'All') {
            filtered = filtered.filter(item =>
                (userRole === 'Approver' ? item.checklist?.priority : item.priority) === filterPriority
            );
        }

        // 4. Modal Plant Filter
        if (userRole === 'Approver' && filterPlant !== 'All') {
        }

        // 6. Date Range Filter — only when a custom range is applied.
        // Use the assignment date (not createdOn, which is the template's old creation date)
        // so recurring checklists aren't filtered out.
        if (!isDefaultDateRange()) {
            const start = new Date(fromDate);
            start.setHours(0, 0, 0, 0);
            const end = new Date(toDate);
            end.setHours(23, 59, 59, 999);

            filtered = filtered.filter(item => {
                const rawDate = userRole === 'Approver'
                    ? item.createdOn
                    : (item.assignedDate || item.lastActivityDate || item.createdOn);
                if (!rawDate) return true;
                const itemDate = new Date(rawDate);
                return itemDate >= start && itemDate <= end;
            });
        }

        return filtered;
    };

    const renderCard = ({ item }: any) => {
        // Dynamic Styles based on Status
        let statusColor = '#FFB800';
        let statusBg = '#FFF9E5';

        let btnText = 'Continue';
        let btnBg = '#FF6B35';
        let btnTextColor = 'white';

        const targetId = userRole === 'Approver' ? item?.checklist?._id : (item.id || item._id);
        const targetSubmissionId = userRole === 'Approver' ? item?._id : item.submissionId;

        // Map fields based on role
        const checklistId = userRole === 'Approver' ? item?.checklist?.checklistId : item.checklistId;
        const checklistName = userRole === 'Approver' ? item?.checklist?.title : item.checklistName;
        const priority = userRole === 'Approver' ? item?.checklist?.priority : item.priority;
        const version = userRole === 'Approver' ? item?.checklist?.version : item.version;
        const plantDisplay = userRole === 'Approver'
            ? (item.plant ? `${item.plant.plantCode} - ${item.plant.plantName}` : 'N/A')
            : (item?.plantDept || "N/A");
        const departmentName = userRole === 'Approver' ? item?.department?.departmentName : ""; // Department is now part of plantDept for Requester
        const category = userRole === 'Approver' ? item?.category?.categoryName : item?.category;

        // New logic for "Review" button visibility for Approvers
        let showReviewButton = false;
        if (userRole === 'Approver' && (item.status === 'Pending' || item.status === 'In Progress')) {
            const currentApprovalLevel = item.approvals?.find((app: any) => app.levelNumber === item.currentLevel);
            if (currentApprovalLevel && currentApprovalLevel.status === 'Pending') {
                // Check if the logged-in user is one of the approvers at the current pending level
                showReviewButton = currentApprovalLevel.approvers?.some((approver: any) => approver._id === loggedInUserId);
            }
        }

        if (item.status === 'Overdue' || item.status === "Expired") {
            statusColor = '#FFFFFF';
            statusBg = '#000000';
        } else if (item.status === 'Rejected') {
            statusColor = '#DC2626';
            statusBg = '#FEE2E2';
        } else if (item.status === 'In Progress' || item.status === 'Pending') {
            statusColor = '#FFB800';
            statusBg = '#FFF9E5';
        } else if (item.status === 'Approved' || item.status === 'Completed') {
            statusColor = '#27AE60';
            statusBg = '#EFFFF4';
            btnText = 'View';
            btnBg = '#F2EFFF';
            btnTextColor = '#3F00B5';
        } else if (item.status === 'Draft') {
            statusColor = '#2F80ED';
            statusBg = '#F2F8FF';
            btnText = 'Continue';
            btnBg = '#FF6B35';
        } else if (item.status === 'Syn') {
            statusColor = '#717171';
            statusBg = '#F2F4F7';
        }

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

                        if (userRole === 'Approver') {
                            navigatingToDetailRef.current = true; // ADD THIS
                            navigation.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, checklistId: targetId, statusFilter: activeFilter, fromDashboard: isFromDashboard });
                        } else {
                            if (item.action === 'Filled') {
                                navigatingToDetailRef.current = true; // ADD THIS
                                isFromDashboard === true ? navigation.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, checklistId: targetId, statusFilter: activeFilter, fromDashboard: isFromDashboard }) : navigation.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, checklistId: targetId, });
                            } else {
                                navigatingToDetailRef.current = true; 
                                navigation.navigate("FillChecklist", {
                                    id: targetId,
                                    submissionId: targetSubmissionId,
                                    submissionNumber: item.submissionNumber,
                                    preloadedData: item,
                                    isFillAgain: item.action === 'Fill Again'
                                });
                            }
                        }
                    }} >
                        <Text style={[styles.idCode, (item.status === 'Expired' || item.status === 'Deactivated') ? { color: '#ccc' } : { color: '#3C00C6' }]}>{checklistId}</Text>
                    </TouchableOpacity>
                    <View style={[styles.statusBadge, { backgroundColor: statusBg }]}>
                        <Text style={{ color: statusColor, fontSize: 10, fontWeight: 'bold' }}>{item.status}</Text>
                    </View>
                </View>

                <Text style={styles.cardTitle}>{checklistName}</Text>

                <View style={styles.tagRow}>
                    <View style={styles.priorityTag}><Text style={styles.priorityText}>{priority}</Text></View>
                    <View style={styles.versionTag}><Text style={styles.versionText}>V {version ? `${parseFloat(version).toFixed(1)}` : 'N/A'}</Text></View>
                </View>

                <View style={styles.detailsGrid}>
                    <View style={styles.detailItemContainerDashList}>
                        <SvgXml xml={plantIcon} width={16} height={16} />
                        <Text style={styles.detailText} numberOfLines={1}>{plantDisplay || "N/A"}</Text>
                    </View>

                    {userRole === 'Approver' && (
                        <View style={styles.detailItemContainerDashList}>
                            <SvgXml xml={deptIcon} width={16} height={16} />
                            <Text style={styles.detailText} numberOfLines={1}>{departmentName || "N/A"}</Text>
                        </View>
                    )}

                    <View style={styles.detailItemContainerDashList}>
                        <SvgXml xml={categoryIcon} width={16} height={16} />
                        <Text style={styles.detailText} numberOfLines={1}>{category || "N/A"}</Text>
                    </View>

                    <View style={styles.detailItemContainerDashList}>
                        <SvgXml xml={freqIcon} width={16} height={16} />
                        <Text style={styles.detailText} numberOfLines={1}>{item.frequency || "N/A"}</Text>
                    </View>
                </View>

                <View style={styles.actionRow}>
                    {userRole === 'Approver' ? (
                        <>
                            <View style={styles.submittedByBox}>
                                <Text style={styles.submittedByLabel}>Submitted by:</Text>
                                <Text style={styles.submittedByName} numberOfLines={1}>{item?.submittedBy?.name || 'N/A'}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', flex: 0.65, gap: 10, }}>
                                <TouchableOpacity
                                    style={[
                                        styles.reviewButton,
                                        { flex: 1 },
                                        (item.status === 'Approved' || item.status === 'Rejected') && { backgroundColor: '#F2EFFF' }
                                    ]}
                                    onPress={() => {
                                        navigatingToDetailRef.current = true; // ADD THIS
                                        if (showReviewButton) {
                                            navigation.navigate("ReviewChecklist", { id: targetSubmissionId });
                                        } else {
                                            navigation.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, checklistId: targetId, statusFilter: activeFilter, fromDashboard: isFromDashboard });
                                        }
                                    }}
                                    disabled={item.status === 'Deactivated' || item.status === 'Expired'}
                                >
                                    <Text style={[
                                        styles.reviewButtonText,
                                        (item.status === 'Approved' || item.status === 'Rejected') && { color: '#3C00C6' }
                                    ]}>
                                        {showReviewButton ? 'Review' : 'View'}
                                    </Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.eyeBtn]}
                                    onPress={() => {
                                        navigatingToDetailRef.current = true; // ADD THIS
                                        navigation.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, checklistId: targetId, statusFilter: activeFilter, fromDashboard: isFromDashboard })
                                    }}
                                    disabled={item.status === 'Deactivated' || item.status === 'Expired'}
                                >
                                    <SvgXml xml={EYE_ICON_SVG} />
                                </TouchableOpacity>
                            </View>
                        </>
                    ) : (
                        <View style={{ flexDirection: 'row', flex: 1, gap: 10, alignItems: 'center', justifyContent: 'flex-end' }}>
                            <TouchableOpacity
                                style={[
                                    item?.action === 'Filled' ? styles.fillButton2 : styles.fillButton,
                                    { flex: 1 },
                                    (item.action === 'Expired' || item.status === 'Deactivated') && { backgroundColor: '#D0D5DD', borderWidth: 0 },
                                ]}
                                onPress={() => {
                                    if (item.action === 'Expired') return;
                                    // Check for canFill and fillMessage for Requester
                                    if (item.status === 'Deactivated') return;
                                    if (userRole === 'Requester' && item.action !== 'Filled' && item.canFill === false && item.fillMessage) {
                                        setCurrentFillMessage(item.fillMessage);
                                        setIsFillMessageModalVisible(true);
                                        return; // Prevent navigation
                                    }
                                    navigatingToDetailRef.current = true; 
                                    item.action === "Filled"
                                        ? navigation.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, preloadedData: item, checklistId: targetId, statusFilter: activeFilter, fromDashboard: isFromDashboard })
                                        : navigation.navigate("FillChecklist", {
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
                                <Text style={[
                                    item?.action === "Filled" ? styles.fillButtonText2 : styles.fillButtonText,
                                ]}>
                                    {(item.status === 'Draft' || item.status === 'Deactivated' || item.status === 'Expired') ? (item.status === 'Expired' ? 'Expired' : (item.status === 'Deactivated' ? 'Deactivated' : btnText)) : item?.action}
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.eyeBtn, { marginTop: userRole === 'Requester' ? 8 : 0 }, (item.status === 'Deactivated' || item.status === 'Expired') && { backgroundColor: '#D0D5DD', borderColor: '#D0D5DD' }]}
                                disabled={item.status === 'Deactivated' || item.status === 'Expired'}
                                
                                onPress={() => {
                                    navigatingToDetailRef.current = true;
                                    isFromDashboard === true ? navigation.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, preloadedData: item, checklistId: targetId, statusFilter: activeFilter, fromDashboard: isFromDashboard }) : navigation.navigate("ViewChecklist", { id: targetId, submissionId: targetSubmissionId, preloadedData: item, checklistId: targetId, })
                                }}
                            >
                                <SvgXml xml={EYE_ICON_SVG} />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']} >
            <StatusBar backgroundColor="#3F00B5" barStyle="light-content" />
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top, }]}>
                <TouchableOpacity onPress={handleOpenDrawer}>
                    <Text style={{ color: 'white', fontSize: 24 }}>☰</Text>
                </TouchableOpacity>
                <Text style={styles.headerText}>Checklist</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Search & Filter */}
            <View style={styles.searchSection}>
                <View style={styles.searchBar}>
                    <TextInput
                        placeholder="Search checklists..."
                        placeholderTextColor="#667085"
                        style={styles.searchInput}
                        value={searchText}
                        onChangeText={setSearchText}
                    />
                </View>
                <TouchableOpacity style={styles.filterBtn} onPress={() => setFilterModal(true)}>
                    <SvgXml xml={Filter_icon} />
                    {isFilterActive && <View style={styles.filterDot} />}
                </TouchableOpacity>
            </View>

            {/* Tabs */}
            <View style={{ height: 50 }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
                    {tabs.map(tab => (
                        <TouchableOpacity
                            key={tab}
                            onPress={() => setActiveFilter(tab.split(' ')[0])}
                            style={[styles.tabItem, activeFilter === tab.split(' ')[0] && styles.activeTabItem]}
                        >
                            <Text style={[styles.tabText, activeFilter === tab.split(' ')[0] && styles.activeTabText]}>{tab}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <Text style={styles.sectionTitle}>{activeFilter} Checklist</Text>

            {loading ? (
                <View style={{ flex: 1, justifyContent: 'center' }}>
                    <ActivityIndicator size="large" color="#3F00B5" />
                </View>
            ) : (
                <FlatList
                    data={getFilteredData()}
                    renderItem={renderCard}
                    keyExtractor={(item, index) => String(item.cycleId || item.id || item._id || index)}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    ListEmptyComponent={() => (
                        <View style={styles.emptyListContainer}>
                            <Text style={styles.emptyListText}>No records available.</Text>
                        </View>
                    )}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Filter Modal */}
            <Modal
                visible={filterModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setFilterModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Filter</Text>
                            <TouchableOpacity onPress={() => setFilterModal(false)}>
                                <Text style={{ fontSize: 20 }}>×</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.filterBody}>
                            <View style={styles.leftFilter}>
                                {['Date Range', 'Priority', 'Plant'].map(cat => (
                                    <TouchableOpacity
                                        key={cat}
                                        onPress={() => setSelectedCategory(cat)}
                                        style={[styles.catItem, selectedCategory === cat && styles.activeCat]}
                                    >
                                        <Text style={{ color: selectedCategory === cat ? '#3F00B5' : '#494456', fontWeight: selectedCategory === cat ? 'bold' : 'normal' }}>{cat}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>

                            <View style={styles.rightFilter}>
                                {selectedCategory === 'Date Range' && (
                                    <>
                                        <Text style={styles.filterSubLabel}>Select Date Range</Text>
                                        <Text style={styles.inputLabelField}>From</Text>
                                        <TouchableOpacity style={styles.datePickerInputBox} onPress={() => setOpenFrom(true)}>
                                            <SvgXml xml={calendarIcon} style={{ marginRight: 8 }} />
                                            <Text style={styles.dateTextStringInput}>{fromDate.toLocaleDateString()}</Text>
                                        </TouchableOpacity>

                                        <Text style={styles.inputLabelField}>To</Text>
                                        <TouchableOpacity style={styles.datePickerInputBox} onPress={() => setOpenTo(true)}>
                                            <SvgXml xml={calendarIcon} style={{ marginRight: 8 }} />
                                            <Text style={styles.dateTextStringInput}>{toDate.toLocaleDateString()}</Text>
                                        </TouchableOpacity>
                                    </>
                                )}

                                {selectedCategory === 'Priority' && (
                                    <View>
                                        <Text style={styles.filterSubLabel}>Select Priority</Text>
                                        {['All', 'High', 'Medium', 'Low'].map((p) => (
                                            <TouchableOpacity key={p} style={styles.radioRow} onPress={() => setFilterPriority(p)}>
                                                <View style={[styles.radio, filterPriority === p && styles.radioSelected]}>
                                                    {filterPriority === p && <View style={styles.radioInner} />}
                                                </View>
                                                <Text style={{ color: filterPriority === p ? '#3F00B5' : '#101828' }}>{p}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}

                                {selectedCategory === 'Plant' && (
                                    <ScrollView style={{ minHeight: 250 }}>
                                        <Text style={styles.filterSubLabel}>Select Plant</Text>
                                        <TouchableOpacity style={styles.radioRow} onPress={() => setFilterPlant('All')}>
                                            <View style={[styles.radio, filterPlant === 'All' && styles.radioSelected]}>
                                                {filterPlant === 'All' && <View style={styles.radioInner} />}
                                            </View>
                                            <Text style={{ color: filterPlant === 'All' ? '#3F00B5' : '#101828' }}>All</Text>
                                        </TouchableOpacity>
                                        {plants.map((plant: any) => (
                                            <TouchableOpacity key={plant._id} style={styles.radioRow} onPress={() => setFilterPlant(plant._id)}>
                                                <View style={[styles.radio, filterPlant === plant._id && styles.radioSelected]}>
                                                    {filterPlant === plant._id && <View style={styles.radioInner} />}
                                                </View>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
                                                    <Text style={{ color: filterPlant === plant._id ? '#3F00B5' : '#101828' }} numberOfLines={2}>
                                                        {plant.plantCode} - {plant.plantName}
                                                    </Text>
                                                </View>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                )}
                            </View>
                        </View>

                        <View style={styles.modalFooter}>
                            <TouchableOpacity style={styles.resetBtn} onPress={() => {
                                handleResetFilters();
                            }}>
                                <Text style={{ color: '#3F00B5', fontWeight: 'bold' }}>Reset All</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.applyBtn} onPress={() => setFilterModal(false)}>
                                <Text style={{ color: 'white', fontWeight: 'bold' }}>Apply Filters</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                <DatePicker
                    modal
                    open={openFrom}
                    date={fromDate}
                    mode="date"
                    androidVariant="nativeAndroid"
                    title="Select From Date"
                    confirmText="Confirm"
                    cancelText="Cancel"
                    onConfirm={(date) => {
                        setOpenFrom(false);
                        setFromDate(date);
                    }}
                    onCancel={() => {
                        setOpenFrom(false);
                    }}
                />

                <DatePicker
                    modal
                    open={openTo}
                    date={toDate}
                    mode="date"
                    androidVariant="nativeAndroid"
                    title="Select To Date"
                    onConfirm={(date) => {
                        setOpenTo(false);
                        setToDate(date);
                    }}
                    onCancel={() => {
                        setOpenTo(false);
                    }}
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
    container: { flex: 1, backgroundColor: '#FFFFFF' },
    header: {
        backgroundColor: '#3F00B5',
        height: Platform.OS === 'ios' ? 100 : 80,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },

    detailsGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
    detailItemContainerDashList: { width: '50%', flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    detailText: {
        fontSize: 12,
        color: '#374151',
        marginLeft: 6,
        fontFamily: 'Arimo-Regular',
        flexShrink: 1,
    },
    headerText: { color: '#FFFFFF', fontSize: 20, fontFamily: "Arimo-Bold" },
    searchSection: { flexDirection: 'row', padding: 20, gap: 10 },
    searchBar: { flex: 1, backgroundColor: '#F8F9FB', borderRadius: 10, borderWidth: 1, borderColor: '#E0E0E0', paddingHorizontal: 15 },
    searchInput: { height: 45 },
    filterBtn: { width: 45, height: 45, backgroundColor: 'white', borderRadius: 10, borderWidth: 1, borderColor: '#E0E0E0', justifyContent: 'center', alignItems: 'center' },
    filterDot: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF6B35',
        borderWidth: 1,
        borderColor: 'white'
    },
    tabScroll: { paddingHorizontal: 20 },
    tabItem: { paddingHorizontal: 20, height: 35, borderRadius: 20, borderWidth: 1, borderColor: '#E0E0E0', marginRight: 10, justifyContent: 'center' },
    activeTabItem: { backgroundColor: '#FF6B35', borderColor: '#FF6B35' },
    tabText: { color: '#6A7282', fontSize: 12, fontFamily: 'Arimo-Bold' },
    activeTabText: { color: '#FFFFFF', fontFamily: 'Arimo-Bold', fontSize: 12 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginLeft: 20, marginTop: 10, color: '#101828' },
    card: { backgroundColor: 'white', margin: 20, padding: 15, borderRadius: 20, borderWidth: 1, borderColor: '#F0F0F0', elevation: 2 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
    idCode: { fontSize: 12, color: '#3C00C6', fontFamily: 'Arimo-Bold' },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
    cardTitle: { fontSize: 16, fontFamily: 'Arimo-Bold', color: '#101828', marginVertical: 8 },
    tagRow: { flexDirection: 'row', marginBottom: 12 },
    priorityTag: { backgroundColor: '#FEE2E2', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, marginRight: 8, borderColor: '#991B1B', borderWidth: 1 },
    priorityText: { color: '#991B1B', fontSize: 10, fontFamily: 'Arimo-Regular' },
    versionTag: { backgroundColor: '#3C00C61A', borderColor: '#3C00C6', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, borderWidth: 1 },
    versionText: { color: '#3C00C6', fontSize: 10, fontFamily: 'Arimo-Regular' },
    detailItem: { width: '45%', fontSize: 12, color: '#6A7282' },
    fillButton: { flex: 1, backgroundColor: '#FF6B35', height: 42, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginTop: 10, },
    fillButton2: { flex: 1, backgroundColor: '#E4D9FF', height: 42, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginTop: 10, borderWidth: 1, borderColor: '#3C00C640' },
    fillButtonText: { color: 'white', fontFamily: "Arimo-Bold", fontSize: 14 },
    fillButtonText2: { color: '#3C00C6', fontFamily: "Arimo-Bold", fontSize: 14 },

    // Modal Styles
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' },
    modalContent: { backgroundColor: 'white', borderTopLeftRadius: 30, borderTopRightRadius: 30, height: '55%', padding: 20 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    modalTitle: { fontSize: 18, fontWeight: 'bold' },
    filterBody: { flex: 1, flexDirection: 'row' },
    leftFilter: { width: '35%', borderRightWidth: 1, borderColor: '#EEE' },
    rightFilter: { flex: 1, paddingLeft: 20 },
    catItem: { paddingVertical: 15, borderLeftWidth: 3, borderColor: 'transparent', paddingLeft: 10 },
    activeCat: { borderColor: '#3F00B5', backgroundColor: '#F2EFFF' },
    filterSubLabel: { fontWeight: 'bold', marginBottom: 15, color: '#101828' },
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
    radioRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 15 },
    radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#D0D5DD', justifyContent: 'center', alignItems: 'center' },
    radioSelected: { borderColor: '#3F00B5' },
    radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#3F00B5' },
    modalFooter: { flexDirection: 'row', gap: 10, paddingVertical: 10 },
    resetBtn: { flex: 1, height: 50, backgroundColor: '#F2EFFF', borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
    applyBtn: { flex: 1, height: 50, backgroundColor: '#FF6B35', borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
    actionRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    submittedByBox: {
        flex: 0.35,
        height: 42,
        backgroundColor: '#F2EFFF',
        paddingHorizontal: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E4E7EC',
        justifyContent: 'center',
        marginRight: 10,
    },
    submittedByLabel: { fontSize: 9, color: '#667085', fontFamily: 'Arimo-Regular' },
    submittedByName: { fontSize: 11, color: '#101828', fontFamily: 'Arimo-SemiBold' },
    reviewButton: {
        flex: 0.65,
        height: 42,
        backgroundColor: '#FF6B35',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    reviewButtonText: { color: 'white', fontFamily: 'Arimo-Bold', fontSize: 14 },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    saveModalContent: { width: '90%', backgroundColor: 'white', borderRadius: 20, padding: 24, alignItems: 'center' },
    notificationFilterBanner: { backgroundColor: '#F2EFFF', padding: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#3C00C620' },
    notificationFilterText: { fontSize: 12, color: '#3C00C6', fontFamily: 'Arimo-SemiBold' },
    clearFilterText: { fontSize: 12, color: '#FF6B35', fontFamily: 'Arimo-Bold', textDecorationLine: 'underline' },
    saveIconWrapper: { marginBottom: 15, padding: 10, borderRadius: 30 },
    saveModalTitle: { fontSize: 20, fontFamily: 'Arimo-Bold', color: '#101828', marginBottom: 10 },
    saveModalText: { fontSize: 14, fontFamily: 'Arimo-Regular', color: '#667085', textAlign: 'center', marginBottom: 25 },
    saveModalButtons: { flexDirection: 'row', width: '100%', justifyContent: 'space-between' },
    modalSaveBtnAction: { flex: 1, height: 48, backgroundColor: '#F35B04', borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
    modalSaveBtnText: { color: 'white', fontFamily: 'Arimo-Bold', fontSize: 16 },
    emptyListContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    emptyListText: { fontSize: 16, color: '#6A7282', fontFamily: 'Arimo-Regular' },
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

export default ChecklistScreen;
