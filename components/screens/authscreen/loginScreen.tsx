import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Dimensions,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { Change_email, email_icon, Login_Screen_logo } from '../../../assets/svg';
import { useNavigation } from '@react-navigation/native';
const { width, height } = Dimensions.get('window');
import { BASE_URL } from '@env';
import { apiService } from '../../../api/apiService';
const LoginScreen = () => {
    const [email, setEmail] = useState('');
    const navigation = useNavigation()
    const [loading, setLoading] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const isEmailEntered = email.length > 0;
    const [errorMessage, setErrorMessage] = useState(''); // Error message store karne ke liye

    const handleSendOtp = async () => {
        setLoading(true);
        setErrorMessage('');

        try {
            // Dhan rakhein: endpoint se pehle slash mat lagana agar BASE_URL ke end mein slash hai
            const data = await apiService.post('/auth/send-otp', { email: email });

            console.log("Send OTP API Response:", data);
            if (data.data?.otp) {
                console.log("Received OTP:", data.data.otp);
            }
            if (data.success || data.status === "success") {
                setToastMessage("OTP sent successfully to your email");
                setTimeout(() => {
                    setToastMessage('');
                    navigation.navigate("OtpScreen", { userEmail: email });
                }, 2000);
            } else {
                setErrorMessage(data.message || "User with this email does not exist");
                setTimeout(() => {
                    setErrorMessage('');
                }, 2000);
            }
        } catch (error: any) {
            console.log("API Error Log:", error.message);

            // Agar backend se "User not found" wala message humne throw kiya hai
            if (error.message.includes("does not exist") || error.message.includes("not found")) {
                setErrorMessage("User with this email does not exist");
                setTimeout(() => {
                    setErrorMessage('');
                }, 2000);

            } else if (error.message.includes("Non-JSON")) {
                setErrorMessage("API URL invalid ya server down hai (Check BASE_URL)");
                setTimeout(() => {
                    setErrorMessage('');
                }, 2000);
            } else { 
                setErrorMessage(error.message || "Network error. Please try again.");
                setTimeout(() => {
                    setErrorMessage('');
                }, 2000);
            }
        } finally {
            setLoading(false);
        }
    };
    return (
        <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
            {toastMessage ? (
                <View style={styles.toastContainer}>
                    <View style={styles.successIconCircle}>
                        <Text style={styles.successIconText}>✓</Text>
                    </View>
                    <Text style={styles.toastText}>{toastMessage}</Text>
                </View>
            ) : null}

            {/* Error Message Box */}
            {errorMessage ? (
                <View style={styles.errorBox}>
                    {/* Red Round Icon */}
                    <View style={styles.errorIconCircle}>
                        <Text style={styles.errorIconText}>!</Text>
                    </View>
                    <Text style={styles.errorText}>{errorMessage}</Text>
                </View>
            ) : null}

            <StatusBar backgroundColor="#3F00B5" barStyle="light-content" />

            <View style={styles.headerBackground}>
                <View style={styles.logoContainer}>
                    <SvgXml xml={Login_Screen_logo} />
                    <Text style={styles.subHeaderText}>Quality Management System</Text>
                </View>
            </View>

            {/* White Card Section */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.cardContainer}
            >
                <View style={styles.card}>
                    <Text style={styles.welcomeText}>Welcome Back</Text>
                    <Text style={styles.loginSubtitle}>Login to continue</Text>

                    <View>
                        <Text style={styles.label}>Email Address</Text>
                        <View style={[
                            styles.inputContainer,
                            isEmailEntered && { backgroundColor: '#B9C3D0' } // Box color changes when email entered
                        ]}>
                            <SvgXml xml={email_icon} style={{ marginRight: 5 }} />
                            <TextInput
                                placeholder="worker@example.com"
                                placeholderTextColor="#99A1AF"
                                style={[styles.input, isEmailEntered && { color: 'white' }]}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={(text) => setEmail(text)}
                            />
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.button,
                            { backgroundColor: isEmailEntered ? '#FF6B35' : '#E0E0E0' }
                        ]}
                        disabled={!isEmailEntered || loading}
                        onPress={handleSendOtp}
                    >
                        <Text style={styles.buttonText}>Send OTP</Text>
                    </TouchableOpacity>

                    {/* Change Email Option - Only visible when email is typed */}
                    {isEmailEntered && (
                        <TouchableOpacity style={styles.changeEmailContainer} onPress={() => setEmail("")}>
                            <SvgXml xml={Change_email} width="16" height="16" fill="#3C00C6" style={{ marginRight: 5 }} />
                            <Text style={styles.changeEmailText}>Change Email</Text>
                        </TouchableOpacity>
                    )}

                    <Text style={styles.infoText}>
                        We will send a verification code to your email
                    </Text>

                </View>
                {/* Footer Section */}
                <View style={[styles.footer,]}>
                    <Text style={styles.footerText}>Requester App v1.0</Text>
                    <Text style={styles.footerSubText}>Developed by Space To Tech Technology</Text>
                </View>
            </KeyboardAvoidingView>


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
        height: height * 0.35, // ऊंचाई को वापस पहले जैसा कर दिया गया है
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
        alignItems: 'center',
        justifyContent: 'center', // Responsiveness के लिए paddingTop की जगह इसका इस्तेमाल किया गया है
    },

    toastContainer: {
        position: 'absolute',
        flexDirection: 'row',
        backgroundColor: '#FFFFFF', // Light red background
        borderWidth: 1,
        top: 50, // Aap ise adjust kar sakte hain jahan text dikhana ho
        borderRadius: 10,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        paddingHorizontal: 30,
        paddingVertical: 10,

    },
    successIconCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderColor: '#4CAF50', // Green Background
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10, // Text se thodi doori
    },
    successIconText: {
        color: '#4CAF50',
        fontSize: 14,
        fontWeight: 'bold',
        lineHeight: 16,
    },
    toastText: {
        color: '#4CAF50',
        fontSize: 16,
        fontFamily: 'Arimo-Regular',
        textAlign: 'center',
        // Text ko highlight karne ke liye halki si shadow (Optional)
        textShadowColor: 'rgba(0, 0, 0, 0.1)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 1,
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
        marginTop: -height * 0.1, // मार्जिन को भी वापस पहले जैसा कर दिया गया है
        paddingHorizontal: 25,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 20,
        marginTop: 20,
        padding: 25,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    welcomeText: {
        fontSize: 24,
        color: '#101828',
        fontFamily: 'Arimo-Bold'
    },
    loginSubtitle: {
        fontSize: 16,
        color: '#6A7282',
        marginTop: 5,
        marginBottom: 30,
        fontFamily: "Arimo-Regular"
    },
    label: {
        fontSize: 14,
        color: "#364153",
        marginBottom: 8,
        fontFamily: 'Arimo-Regular'
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        paddingHorizontal: 15,
        height: 55,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#101828',
        fontFamily: 'Arimo-Regular'
    },
    button: {
        height: 55,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 25,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontFamily: 'Arimo-Bold',
    },
    changeEmailContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 15,
    },
    changeEmailText: {
        color: '#3C00C6',
        fontSize: 13,
        fontWeight: 'bold',
        fontFamily: 'Arimo-Regular'
    },
    infoText: {
        textAlign: 'center',
        color: '#6A7282',
        fontSize: 14,
        marginTop: 20,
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
        fontSize: 12,
        marginTop: 4,
        fontFamily: 'Arimo-Regular'
    },

    errorIconCircle: {
        width: 20,
        height: 20,
        borderWidth: 1,
        borderRadius: 10, // Round shape
        borderColor: '#F04438', // Solid Red color
        backgroundColor: "#FFFFFF",
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    errorBox: {
        backgroundColor: '#FFFFFF', // Light red background
        borderWidth: 1,
        borderColor: '#FF0000', // Red border
        borderRadius: 10,
        paddingHorizontal: 30,
        paddingVertical: 10,
        top: 50,
        position: 'absolute',
        marginBottom: 15,
        alignSelf: 'center',
        zIndex: 999,
        flexDirection: 'row',
        alignItems: 'center',
    },
    errorIconText: {
        color: '#FF0000',
        fontSize: 14,
        fontWeight: 'bold',
        lineHeight: 16,
    },
    errorText: {
        color: '#FF0000', // Red text color
        fontSize: 16,
        fontFamily: 'Arimo-Regular', // Aapke project ka font
    },
});

export default LoginScreen;