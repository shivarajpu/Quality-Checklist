import React, { useEffect } from 'react';
import {
  StatusBar,
  useColorScheme,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';

// Redux Imports
import { Provider, useSelector, useDispatch } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor, RootState } from './redux/store';
import { logoutSuccess } from './redux/authSlice';

// Screens
import LoginScreen from './components/screens/authscreen/loginScreen';
import OtpScreen from './components/screens/authscreen/otpScreen';
import Dashboard from './components/screens/Home/dashboard';
import ChecklistScreen from './components/screens/checklist/checklist';
import SettingsScreen from './components/screens/setting/setting';
import FillChecklist from './components/screens/checklist/fillchecklist';
import ViewChecklist from './components/screens/checklist/viewChecklist';
import PersonalInformation from './components/screens/personalInfo/personalInformation';
import HelpCenter from './components/screens/helpCenter/helpCenter';
import Notifications from './components/screens/notification/notifications';
import ChecklistDetail from './components/screens/checklist/checklistDetail';
import MyDrawerContent from './components/screens/Home/customDrawer';
import MyCustomBottomTabBar from './components/screens/Home/myCustomBottomTabBar';
import ReviewChecklist from './components/screens/Home/ReviewChecklist';
import ReportsScreen from './components/screens/checklist/approver/reportsScreen';
import TermsOfService from './components/screens/setting/termsOfService';

export type RootStackParamList = {
  Login: undefined;
  OtpScreen: undefined;
  MainDrawer: undefined;
  FillChecklist: undefined;
  ViewChecklist: undefined;
  PersonalInformation: undefined;
  HelpCenter: undefined;
  Notifications: undefined;
  ChecklistDetail: undefined;
  ReviewChecklist: { id: string };
  TermsOfService: undefined;
};

export const navigationRef = createNavigationContainerRef<any>();

export function handleNotificationNavigation(data: any) {
  if (navigationRef.isReady()) {
    if (data?.screen === 'checklist' && data?.checklistId) {
      navigationRef.navigate('MainDrawer', {
        screen: 'Tabs',
        params: {
          screen: 'ChecklistTab',
          params: { checklistId: data.checklistId },
        },
      });
    } else if (data?.screen === 'FillChecklist' && data?.checklistId) {
      navigationRef.navigate('FillChecklist', {
        id: data.checklistId,
        // You can add other necessary params here if they come in the notification payload
      });
    }
  }
}

const Stack = createStackNavigator<RootStackParamList>();
const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

// ✅ Helper: Display local notification using Notifee (works in all states)
async function displayNotification(remoteMessage: any) {
  try {
    if (Platform.OS === 'android') {
      // Create Android channel (required for Android 8+)
      await notifee.createChannel({
        id: 'default',
        name: 'Default Channel',
        importance: AndroidImportance.HIGH,
        sound: 'default',
      });
    }

    await notifee.displayNotification({
      title: remoteMessage?.notification?.title || 'New Notification',
      body: remoteMessage?.notification?.body || '',
      data: remoteMessage?.data,
      android: {
        channelId: 'default',
        importance: AndroidImportance.HIGH,
        pressAction: { id: 'default' },
        sound: 'default',
      },
      ios: {
        sound: 'default',
      },
    });
  } catch (error) {
    console.log('Notifee display error:', error);
  }
}

// ✅ Helper: Request notification permission
async function requestUserPermission() {
  if (Platform.OS === 'ios') {
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    if (enabled) {
      console.log('iOS notification permission granted:', authStatus);
    }
  } else if (Platform.OS === 'android' && Platform.Version >= 33) {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
    console.log(
      'Android notification permission:',
      granted === PermissionsAndroid.RESULTS.GRANTED ? 'granted' : 'denied'
    );
  }
}

// ✅ Helper: Get and log FCM token
async function getFCMToken() {
  try {
    await messaging().registerDeviceForRemoteMessages();
    const token = await messaging().getToken();
    console.log('✅ FCM Token:', token);
    return token;
  } catch (error) {
    console.log('❌ FCM Token error:', error);
  }
}

export function NotImplementedScreen() {
  const dispatch = useDispatch();
  return (
    <View style={styles.centerContainer}>
      <Text style={styles.errorText}>⚠️ Section under development</Text>
      <Text style={styles.subText}>This feature is not implemented now.</Text>
      <TouchableOpacity style={styles.logoutBtn} onPress={() => dispatch(logoutSuccess())}>
        <Text style={styles.logoutText}>Back to Login</Text>
      </TouchableOpacity>
    </View>
  );
}

function TabNavigator() {
  const userRole = useSelector((state: RootState) => state.auth.role);
  return (
    <Tab.Navigator
      tabBar={(props) => <MyCustomBottomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      {userRole === 'Requester' ? (
        <>
          <Tab.Screen name="DashboardTab" component={Dashboard} />
          <Tab.Screen name="ChecklistTab" component={ChecklistScreen} />
          <Tab.Screen name="SettingsTab" component={SettingsScreen} />
        </>
      ) : userRole === 'Approver' ? (
        <>
          <Tab.Screen name="DashboardTab" component={Dashboard} />
          <Tab.Screen name="ReportsTab" component={ReportsScreen} />
          <Tab.Screen name="ChecklistTab" component={ChecklistScreen} />
          <Tab.Screen name="SettingsTab" component={SettingsScreen} />
        </>
      ) : (
        <Tab.Screen name="NotImplementedTab" component={NotImplementedScreen} />
      )}
    </Tab.Navigator>
  );
}

function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <MyDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: { width: '80%' },
        drawerType: 'front',
        swipeEnabled: false,
      }}
    >
      <Drawer.Screen name="Tabs" component={TabNavigator} />
    </Drawer.Navigator>
  );
}

function AppContent() {
  const token = useSelector((state: RootState) => state.auth.token);

  useEffect(() => {
    // ✅ Step 1: Request permission and get FCM token
    requestUserPermission();

    // If logged in, ensure we have a fresh token and sync it with the server
    if (token) {
      getFCMToken().then(fcmToken => {
        if (fcmToken) {
          console.log('Syncing FCM Token with backend for current user...', fcmToken);
          // TODO: apiService.post('/user/update-fcm', { fcmToken }, token);
        }
      });
    }

    // ✅ Step 2: FOREGROUND notification handler
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      console.log('📩 Foreground notification:', remoteMessage);
      // Display notification manually when app is open
      await displayNotification(remoteMessage);
    });
    
    // FOREGROUND notification tap handler
    const unsubscribeNotifee = notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS) {
        handleNotificationNavigation(detail.notification?.data);
      }
    });

    // ✅ Step 3: BACKGROUND → app opened via notification tap
    messaging().onNotificationOpenedApp(remoteMessage => {
      console.log('📩 Background notification tap:', remoteMessage.notification);
      if (remoteMessage?.data) {
        handleNotificationNavigation(remoteMessage.data);
      }
    });

    // ✅ Step 4: KILL/QUIT state → app opened via notification tap
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage?.data) {
          console.log('📩 Kill state notification tap:', remoteMessage.data);
          // Small delay to ensure navigator is mounted in cold boot
          setTimeout(() => handleNotificationNavigation(remoteMessage.data), 1500);
        }
      });

    return () => {
      unsubscribeForeground();
      unsubscribeNotifee();
    };
  }, [token]);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {token ? (
        <>
          <Stack.Screen name="MainDrawer" component={DrawerNavigator} />
          <Stack.Screen name="FillChecklist" component={FillChecklist} />
          <Stack.Screen name="ViewChecklist" component={ViewChecklist} />
          <Stack.Screen name="PersonalInformation" component={PersonalInformation} />
          <Stack.Screen name="HelpCenter" component={HelpCenter} />
          <Stack.Screen name="Notifications" component={Notifications} />
          <Stack.Screen name="ChecklistDetail" component={ChecklistDetail} />
          <Stack.Screen name="ReviewChecklist" component={ReviewChecklist} />
          <Stack.Screen name="TermsOfService" component={TermsOfService} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="OtpScreen" component={OtpScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  const isDarkMode = useColorScheme() === 'dark';
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <SafeAreaProvider>
          <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
          <NavigationContainer ref={navigationRef}>
            <AppContent />
          </NavigationContainer>
        </SafeAreaProvider>
      </PersistGate>
    </Provider>
  );
}

const styles = StyleSheet.create({
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FB', padding: 20 },
  errorText: { fontSize: 22, fontWeight: 'bold', color: '#101828', marginBottom: 10 },
  subText: { fontSize: 16, color: '#6A7282', textAlign: 'center', marginBottom: 30 },
  logoutBtn: { backgroundColor: '#FF6B35', paddingVertical: 12, paddingHorizontal: 30, borderRadius: 10 },
  logoutText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});