import React, { useState, useEffect, useRef } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Dimensions,
    StatusBar,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { Login_Screen_logo } from '../../../assets/svg';
import { useNavigation, useRoute } from '@react-navigation/native';
import messaging from '@react-native-firebase/messaging';
import { apiService } from '../../../api/apiService';

// --- REDUX IMPORTS ---
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../../../redux/authSlice'; // सुनिश्चित करें कि आपका authSlice पाथ सही है

const { width, height } = Dimensions.get('window');

const OtpScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const dispatch = useDispatch(); // Redux Action डिस्पैच करने के लिए

    const { userEmail } = route.params as { userEmail: string };

    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [timer, setTimer] = useState(30);
    const [loading, setLoading] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const inputRefs = useRef<Array<TextInput | null>>([]);

    // Timer logic
    useEffect(() => {
        const interval = setInterval(() => {
            if (timer > 0) setTimer(timer - 1);
        }, 1000);
        return () => clearInterval(interval);
    }, [timer]);

    const handleChange = (text: string, index: number) => {
        const newOtp = [...otp];
        newOtp[index] = text;
        setOtp(newOtp);

        if (text.length !== 0 && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    // VERIFY OTP FUNCTION
    const handleVerifyOtp = async () => {
        const otpString = otp.join('');
        if (otpString.length < 6) {
            setErrorMessage("Please enter 6 digit OTP");
            return;
        }

        setLoading(true);
        setErrorMessage('');

        try {
            // Get the FCM token for the device
            const fcmToken = await messaging().getToken();

            const response = await apiService.post('/auth/verify-otp', {
                email: userEmail,
                otp: otpString,
                fcmToken: fcmToken
            });

            if (response.success) {
                setLoading(false);

                setToastMessage("Login successfully");

                const token = response.data?.accessToken || 'dummy-access-token';
                const role = response.data?.user?.role?.[0] || 'Requester';
                const name = response.data?.user?.name || 'User';
                const email = response.data?.user?.email || userEmail;
                const id = response.data?.user?._id || 0

                setTimeout(() => {
                    setToastMessage('');
                    // 4. अब स्टेट बदलिए, जिससे ऐप डैशबोर्ड पर जाएगा
                    dispatch(loginSuccess({ token, role, name, email, id }));
                }, 2000);

            } else {
                setLoading(false); // फेल होने पर भी लोडिंग बंद करें
                setErrorMessage(response.message || "Invalid OTP");
            }
        } catch (error: any) {
            setLoading(false); // एरर आने पर लोडिंग बंद करें
            setErrorMessage(error.message || "Verification failed. Try again.");
        }
        // finally ब्लॉक को हटा दिया गया है ताकि स्कोप एरर खत्म हो सके
    };

    const handleResendOtp = async () => {
        if (timer > 0) return; // Prevent resend if timer is still running

        setLoading(true); // Use the same loading state
        setErrorMessage('');
        try {
            const response = await apiService.post('/auth/send-otp', { email: userEmail });
            console.log("Resend OTP API Response:", response);
            if (response.success) {
                setToastMessage("New OTP sent successfully");
                setTimer(30); // Reset timer
                setOtp(['', '', '', '', '', '']); // Clear OTP fields
                inputRefs.current[0]?.focus(); // Focus first input
            } else {
                setErrorMessage(response.message || "Failed to resend OTP. Please try again.");
            }
        } catch (error: any) {
            setErrorMessage(error.message || "An error occurred while resending OTP.");
        } finally {
            setLoading(false);
            setTimeout(() => {
                setToastMessage('');
                setErrorMessage('');
            }, 2500);
        }
    };

    const watchIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6A7282" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
</svg>`;

    const resendIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;

    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            <StatusBar backgroundColor="#3F00B5" barStyle="light-content" />

            {/* Success Toast */}
            {toastMessage ? (
                <View style={styles.toastContainer}>
                    <View style={styles.successIconCircle}>
                        <Text style={styles.successIconText}>✓</Text>
                    </View>
                    <Text style={styles.toastText}>{toastMessage}</Text>
                </View>
            ) : null}

            {/* Error Box */}
            {errorMessage ? (
                <View style={styles.errorBox}>
                    <View style={styles.errorIconCircle}>
                        <Text style={styles.errorIconText}>!</Text>
                    </View>
                    <Text style={styles.errorText}>{errorMessage}</Text>
                </View>
            ) : null}

            <View style={styles.headerBackground}>
                <View style={styles.logoContainer}>
                    <SvgXml xml={Login_Screen_logo} />
                    <Text style={styles.subHeaderText}>Quality Management System</Text>
                </View>
            </View>

            <View style={styles.cardContainer}>
                <View style={styles.card}>
                    <Text style={styles.verifyText}>Verify Email</Text>
                    <Text style={styles.otpSubtitle}>Enter the 6-digit code sent to {userEmail}</Text>

                    <View style={styles.otpContainer}>
                        {otp.map((digit, index) => (
                            <TextInput
                                key={index}
                                ref={(ref) => (inputRefs.current[index] = ref)}
                                style={[
                                    styles.otpInput,
                                    digit !== '' && styles.otpInputActive
                                ]}
                                keyboardType="number-pad"
                                maxLength={1}
                                value={digit}
                                onChangeText={(text) => handleChange(text, index)}
                                onKeyPress={(e) => handleKeyPress(e, index)}
                            />
                        ))}
                    </View>

                    <TouchableOpacity
                        style={[styles.button, loading && { opacity: 0.7 }]}
                        onPress={handleVerifyOtp}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <Text style={styles.buttonText}>Verify & Continue</Text>
                        )}
                    </TouchableOpacity>

                    {timer > 0 ? (
                        <View style={styles.timerContainer}>
                            <SvgXml xml={watchIcon} width={16} height={16} style={{ marginRight: 5 }} />
                            <Text style={styles.resendText}>
                                Resend in {timer}s
                            </Text>
                        </View>
                    ) : (
                        <TouchableOpacity style={styles.timerContainer} onPress={handleResendOtp} disabled={loading}>
                            <Text style={styles.resendButtonText}>Resend OTP </Text>
                            <SvgXml xml={resendIcon} />
                        </TouchableOpacity>
                    )}

                    <Text style={styles.infoText}>
                        We will send a verification code to your email
                    </Text>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>Requester App v1.0</Text>
                    <Text style={styles.footerSubText}>Developed by Space To Tech Technology</Text>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FB',
    },
    headerBackground: {
        backgroundColor: '#3F00B5',
        height: height * 0.34,
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoContainer: {
        alignItems: 'center',
    },
    subHeaderText: {
        color: '#FFFFFF',
        fontSize: 21,
        marginTop: 20,
        fontFamily: "Inter_24pt-Bold",
    },
    cardContainer: {
        flex: 1,
        marginTop: -height * 0.1,
        paddingHorizontal: 25,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 25,
        marginTop: 30,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        alignItems: 'center',
    },
    verifyText: {
        fontSize: 24,
        color: '#101828',
        fontFamily: 'Arimo-Bold',
        alignSelf: 'flex-start'
    },
    otpSubtitle: {
        fontSize: 16,
        color: '#6A7282',
        marginTop: 20,
        marginBottom: 20,
        alignSelf: 'flex-start',
        fontFamily: "Arimo-Regular"
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 30,
    },
    otpInput: {
        width: (width - 120) / 6,
        height: 55,
        borderWidth: 1,
        borderColor: '#3C00C666',
        borderRadius: 12,
        textAlign: 'center',
        fontSize: 18,
        fontWeight: 'bold',
        color: '#101828',
        backgroundColor: '#FFFFFF',
    },
    otpInputActive: {
        borderColor: '#3C00C6',
        backgroundColor: '#FFFFFF',
    },
    button: {
        backgroundColor: '#FF6B35',
        width: '100%',
        height: 55,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        elevation: 3,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'Arimo-Bold'
    },
    timerContainer: {
        marginTop: 25,
        flexDirection: 'row',
        alignItems: 'center',
    },
    resendText: {
        color: '#6A7282',
        fontSize: 12,
        fontFamily: 'Arimo-Regular'
    },
    resendButtonText: {
        color: '#DC2626',
        fontSize: 13,
        fontFamily: 'Arimo-Bold',
    },
    infoText: {
        textAlign: 'center',
        color: '#99A1AF',
        fontSize: 14,
        marginTop: 10,
        fontFamily: 'Arimo-Regular'
    },
    footer: {
        alignItems: 'center',
        marginTop: 30
    },
    footerText: {
        color: '#99A1AF',
        fontSize: 12,
        fontFamily: 'Arimo-Regular'
    },
    footerSubText: {
        color: '#99A1AF',
        fontSize: 11,
        marginTop: 4,
        fontFamily: 'Arimo-Regular'
    },
    toastContainer: {
        position: 'absolute',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#4CAF50',
        top: 50,
        borderRadius: 10,
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 9999,
        paddingHorizontal: 20,
        paddingVertical: 12,
        elevation: 5,
    },
    successIconCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#4CAF50',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    successIconText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
    toastText: {
        color: '#4CAF50',
        fontSize: 16,
        fontFamily: 'Arimo-Regular',
    },
    errorBox: {
        position: 'absolute',
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#FF0000',
        top: 50,
        borderRadius: 10,
        paddingHorizontal: 20,
        paddingVertical: 12,
        alignSelf: 'center',
        zIndex: 999,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 5,
    },
    errorIconCircle: {
        width: 20,
        height: 20,
        borderWidth: 1,
        borderRadius: 10,
        borderColor: '#F04438',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    errorIconText: {
        color: '#FF0000',
        fontWeight: 'bold',
    },
    errorText: {
        color: '#FF0000',
        fontSize: 16,
    },
});

export default OtpScreen;