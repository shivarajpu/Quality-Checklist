import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { Dashboard_icon, Checklist_icon, Setting_icon, Notification_icon, Reports_icon } from '../../../assets/svg';

const MyCustomBottomTabBar = ({ state, navigation }: any) => {
    return (
        <View style={styles.bottomNav}>
            {state.routes.map((route: any, index: number) => {
                const isFocused = state.index === index;

                const onPress = () => {
                    navigation.navigate(route.name);
                };

                let icon, label;
                if (route.name === 'DashboardTab') {
                    icon = Dashboard_icon; label = 'Dashboard';
                } else if (route.name === 'ChecklistTab') {
                    icon = Checklist_icon; label = 'Checklist';
                } else if (route.name === 'SettingsTab') {
                    icon = Setting_icon; label = 'Settings';
                } else if (route.name === 'ReportsTab') {
                    icon = Reports_icon; label = 'Reports'; // Use appropriate icon if Reports_icon exists
                } else {
                    // Admin & Approver ke single screen tab logic ke liye
                    icon = Dashboard_icon; label = 'Home';
                }

                const activeColor = "#3C00C6";
                const inactiveColor = "#494456";
                const currentColor = isFocused ? activeColor : inactiveColor;

                const updatedXml = icon
                    .replace(/fill="#494456"/g, `fill="${currentColor}"`)
                    .replace(/stroke="#494456"/g, `stroke="${currentColor}"`);

                return (
                    <TouchableOpacity key={index} onPress={onPress} style={styles.navItem}>
                        <View style={[styles.navIconBg, isFocused && styles.activeNavBg]}>
                            <SvgXml
                                xml={updatedXml}
                                width={label == "Dashboard" || label == "Home" ? 28 : 24}
                                height={label == "Dashboard" || label == "Home" ? 28 : 24}
                            />
                            <Text style={[styles.navLabel, isFocused && styles.activeNavText]}>{label}</Text>
                        </View>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

// (पुराने styles की ऑब्जेक्ट यहाँ सामान रहेगी...)
const styles = StyleSheet.create({
    bottomNav: { flexDirection: 'row', backgroundColor: 'white', height: 70, borderTopWidth: 1, borderTopColor: '#F0F0F0', justifyContent: 'space-around', alignItems: 'center' },
    navItem: { alignItems: 'center' },
    navIconBg: { alignItems: 'center', padding: 5, borderRadius: 10 },
    activeNavBg: { backgroundColor: '#E8DDFF', borderRadius: 15, padding: 10 },
    navLabel: { fontSize: 12, color: '#494456', marginTop: 4, fontFamily: 'Arimo-Regular' },
    activeNavText: { fontSize: 12, color: '#3F00B5', fontFamily: 'Arimo-Regular' },
});

export default MyCustomBottomTabBar;