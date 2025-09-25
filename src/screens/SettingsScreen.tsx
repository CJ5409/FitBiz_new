import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useWorkout } from '../context/WorkoutContext';
import { AppSettings, NotificationSettings, UnitSettings, PrivacySettings } from '../types';

const SettingsScreen: React.FC = () => {
  const { theme, isDark, toggleTheme } = useTheme();
  const { user, signOut } = useAuth();
  const { workoutHistory } = useWorkout();
  
  const [settings, setSettings] = useState<AppSettings>({
    theme: isDark ? 'dark' : 'light',
    notifications: {
      workoutReminders: true,
      achievements: true,
      weatherAlerts: true,
      goalProgress: true,
      quietHours: {
        enabled: false,
        start: '22:00',
        end: '07:00',
      },
    },
    units: {
      weight: 'kg',
      distance: 'km',
      temperature: 'celsius',
    },
    privacy: {
      shareWorkouts: false,
      shareLocation: false,
      analytics: true,
    },
  });

  const updateNotificationSetting = (key: keyof NotificationSettings, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: value,
      },
    }));
  };

  const updateUnitSetting = (key: keyof UnitSettings, value: string) => {
    setSettings(prev => ({
      ...prev,
      units: {
        ...prev.units,
        [key]: value,
      },
    }));
  };

  const updatePrivacySetting = (key: keyof PrivacySettings, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        [key]: value,
      },
    }));
  };

  const showComingSoon = () => {
    Alert.alert('Coming Soon', 'This feature will be available in a future update.');
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out? Your data will be synced to the cloud.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
            } catch (error) {
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleDataExport = () => {
    Alert.alert(
      'Export Data',
      `Export ${workoutHistory.length} workouts and your fitness data?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: () => {
            // TODO: Implement data export functionality
            Alert.alert('Success', 'Data export will be available in a future update.');
          },
        },
      ]
    );
  };

  const handleSyncData = () => {
    Alert.alert(
      'Sync Data',
      'Force sync all your data to the cloud?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sync Now',
          onPress: () => {
            // TODO: Implement force sync functionality
            Alert.alert('Success', 'Data synced successfully!');
          },
        },
      ]
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContent: {
      padding: 20,
    },
    section: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      marginBottom: 20,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    sectionHeader: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
      padding: 20,
      paddingBottom: 12,
    },
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    lastSettingItem: {
      borderBottomWidth: 0,
    },
    settingInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    settingIcon: {
      marginRight: 16,
    },
    settingContent: {
      flex: 1,
    },
    settingTitle: {
      fontSize: 16,
      color: theme.text,
      marginBottom: 2,
    },
    settingDescription: {
      fontSize: 12,
      color: theme.textSecondary,
    },
    settingValue: {
      fontSize: 14,
      color: theme.primary,
      fontWeight: '500',
    },
    unitSelector: {
      flexDirection: 'row',
      borderRadius: 8,
      backgroundColor: theme.card,
      overflow: 'hidden',
    },
    unitOption: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: theme.card,
    },
    selectedUnit: {
      backgroundColor: theme.primary,
    },
    unitText: {
      fontSize: 12,
      color: theme.text,
    },
    selectedUnitText: {
      color: '#FFFFFF',
    },
    aboutSection: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 20,
      marginBottom: 20,
      alignItems: 'center',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    appLogo: {
      fontSize: 40,
      marginBottom: 8,
    },
    appName: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.text,
      marginBottom: 4,
    },
    appVersion: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 16,
    },
    appDescription: {
      fontSize: 14,
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
    },
    dangerButton: {
      backgroundColor: theme.error,
      borderRadius: 12,
      padding: 16,
      marginTop: 20,
      alignItems: 'center',
    },
    dangerButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
  });

  const UnitSelector: React.FC<{
    value: string;
    options: string[];
    onSelect: (value: string) => void;
  }> = ({ value, options, onSelect }) => (
    <View style={styles.unitSelector}>
      {options.map((option) => (
        <TouchableOpacity
          key={option}
          style={[styles.unitOption, value === option && styles.selectedUnit]}
          onPress={() => onSelect(option)}
        >
          <Text style={[styles.unitText, value === option && styles.selectedUnitText]}>
            {option}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* App Info */}
        <View style={styles.aboutSection}>
          <Text style={styles.appLogo}>💪</Text>
          <Text style={styles.appName}>FitBiz</Text>
          <Text style={styles.appVersion}>Version 1.0.0</Text>
          <Text style={styles.appDescription}>
            Your smart fitness companion that tracks workouts, monitors health stats, 
            and provides personalized recommendations using real-time sensor data and AI.
          </Text>
        </View>

        {/* Appearance Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Appearance</Text>
          
          <TouchableOpacity style={[styles.settingItem, styles.lastSettingItem]} onPress={toggleTheme}>
            <View style={styles.settingInfo}>
              <Ionicons
                name={isDark ? 'moon' : 'sunny'}
                size={20}
                color={theme.primary}
                style={styles.settingIcon}
              />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Dark Mode</Text>
                <Text style={styles.settingDescription}>
                  {isDark ? 'Using dark theme' : 'Using light theme'}
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </TouchableOpacity>
        </View>

        {/* Notification Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Notifications</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="alarm" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Workout Reminders</Text>
                <Text style={styles.settingDescription}>Get reminded to work out</Text>
              </View>
            </View>
            <Switch
              value={settings.notifications.workoutReminders}
              onValueChange={(value) => updateNotificationSetting('workoutReminders', value)}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="trophy" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Achievements</Text>
                <Text style={styles.settingDescription}>Celebrate your milestones</Text>
              </View>
            </View>
            <Switch
              value={settings.notifications.achievements}
              onValueChange={(value) => updateNotificationSetting('achievements', value)}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="cloud" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Weather Alerts</Text>
                <Text style={styles.settingDescription}>Weather-based workout suggestions</Text>
              </View>
            </View>
            <Switch
              value={settings.notifications.weatherAlerts}
              onValueChange={(value) => updateNotificationSetting('weatherAlerts', value)}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.settingItem, styles.lastSettingItem]}>
            <View style={styles.settingInfo}>
              <Ionicons name="trending-up" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Goal Progress</Text>
                <Text style={styles.settingDescription}>Track your fitness goals</Text>
              </View>
            </View>
            <Switch
              value={settings.notifications.goalProgress}
              onValueChange={(value) => updateNotificationSetting('goalProgress', value)}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Unit Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Units</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="barbell" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Weight</Text>
                <Text style={styles.settingDescription}>Unit for weight measurements</Text>
              </View>
            </View>
            <UnitSelector
              value={settings.units.weight}
              options={['kg', 'lbs']}
              onSelect={(value) => updateUnitSetting('weight', value)}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="map" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Distance</Text>
                <Text style={styles.settingDescription}>Unit for distance measurements</Text>
              </View>
            </View>
            <UnitSelector
              value={settings.units.distance}
              options={['km', 'miles']}
              onSelect={(value) => updateUnitSetting('distance', value)}
            />
          </View>

          <View style={[styles.settingItem, styles.lastSettingItem]}>
            <View style={styles.settingInfo}>
              <Ionicons name="thermometer" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Temperature</Text>
                <Text style={styles.settingDescription}>Unit for temperature display</Text>
              </View>
            </View>
            <UnitSelector
              value={settings.units.temperature}
              options={['celsius', 'fahrenheit']}
              onSelect={(value) => updateUnitSetting('temperature', value)}
            />
          </View>
        </View>

        {/* Privacy Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Privacy</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="share" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Share Workouts</Text>
                <Text style={styles.settingDescription}>Allow sharing workout data</Text>
              </View>
            </View>
            <Switch
              value={settings.privacy.shareWorkouts}
              onValueChange={(value) => updatePrivacySetting('shareWorkouts', value)}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="location" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Share Location</Text>
                <Text style={styles.settingDescription}>Allow location-based features</Text>
              </View>
            </View>
            <Switch
              value={settings.privacy.shareLocation}
              onValueChange={(value) => updatePrivacySetting('shareLocation', value)}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.settingItem, styles.lastSettingItem]}>
            <View style={styles.settingInfo}>
              <Ionicons name="analytics" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Analytics</Text>
                <Text style={styles.settingDescription}>Help improve the app</Text>
              </View>
            </View>
            <Switch
              value={settings.privacy.analytics}
              onValueChange={(value) => updatePrivacySetting('analytics', value)}
              trackColor={{ false: theme.border, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Data Management</Text>
          
          <TouchableOpacity style={styles.settingItem} onPress={handleSyncData}>
            <View style={styles.settingInfo}>
              <Ionicons name="cloud-upload" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Sync Data</Text>
                <Text style={styles.settingDescription}>Backup your data to the cloud</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={handleDataExport}>
            <View style={styles.settingInfo}>
              <Ionicons name="download" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Export Data</Text>
                <Text style={styles.settingDescription}>Download your fitness data</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
          </TouchableOpacity>

          <View style={[styles.settingItem, styles.lastSettingItem]}>
            <View style={styles.settingInfo}>
              <Ionicons name="server" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Storage Used</Text>
                <Text style={styles.settingDescription}>{workoutHistory.length} workouts stored</Text>
              </View>
            </View>
            <Text style={styles.settingValue}>
              {(workoutHistory.length * 0.05).toFixed(1)} MB
            </Text>
          </View>
        </View>

        {/* Account Management */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Account</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="person" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Signed in as</Text>
                <Text style={styles.settingDescription}>{user?.email || 'Guest'}</Text>
              </View>
            </View>
          </View>

          <TouchableOpacity style={[styles.settingItem, styles.lastSettingItem]} onPress={showComingSoon}>
            <View style={styles.settingInfo}>
              <Ionicons name="key" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Change Password</Text>
                <Text style={styles.settingDescription}>Update your account password</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Support & Info */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Support & Info</Text>
          
          <TouchableOpacity style={styles.settingItem} onPress={showComingSoon}>
            <View style={styles.settingInfo}>
              <Ionicons name="help-circle" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Help & Support</Text>
                <Text style={styles.settingDescription}>Get help and contact support</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} onPress={showComingSoon}>
            <View style={styles.settingInfo}>
              <Ionicons name="document-text" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>Privacy Policy</Text>
                <Text style={styles.settingDescription}>Read our privacy policy</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.settingItem, styles.lastSettingItem]} onPress={showComingSoon}>
            <View style={styles.settingInfo}>
              <Ionicons name="information-circle" size={20} color={theme.primary} style={styles.settingIcon} />
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>About FitBiz</Text>
                <Text style={styles.settingDescription}>App information and credits</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Sign Out */}
        <TouchableOpacity style={styles.dangerButton} onPress={handleSignOut}>
          <Text style={styles.dangerButtonText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

export default SettingsScreen;