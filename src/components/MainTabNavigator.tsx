import React, { useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Animated, Dimensions } from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { RootTabParamList } from '../types';

// Import screens
import WorkoutTrackingScreen from '../screens/WorkoutTrackingScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();
const { width } = Dimensions.get('window');

// Animated progress bar component
const AnimatedProgressBar: React.FC<{ activeIndex: number }> = ({ activeIndex }) => {
  const { theme } = useTheme();
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: activeIndex,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [activeIndex]);

  const translateX = slideAnim.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, width / 3, (width * 2) / 3],
  });

  return (
    <View style={{
      position: 'absolute',
      top: 0,
      height: 3,
      width: width / 3,
      backgroundColor: theme.primary,
      transform: [{ translateX }],
    }} />
  );
};

const MainTabNavigator: React.FC = () => {
  const { theme, isDark } = useTheme();
  const [activeTabIndex, setActiveTabIndex] = React.useState(0);

  const getTabBarIcon = (routeName: keyof RootTabParamList, focused: boolean) => {
    let iconName: keyof typeof Ionicons.glyphMap;

    switch (routeName) {
      case 'WorkoutTracking':
        iconName = focused ? 'fitness' : 'fitness-outline';
        break;
      case 'Analytics':
        iconName = focused ? 'analytics' : 'analytics-outline';
        break;
      case 'Settings':
        iconName = focused ? 'settings' : 'settings-outline';
        break;
      default:
        iconName = 'help-circle-outline';
    }

    return (
      <Ionicons
        name={iconName}
        size={24}
        color={focused ? theme.primary : theme.textSecondary}
      />
    );
  };

  return (
    <NavigationContainer
      theme={{
        dark: isDark,
        colors: {
          primary: theme.primary,
          background: theme.background,
          card: theme.surface,
          text: theme.text,
          border: theme.border,
          notification: theme.notification,
        },
        fonts: {
          regular: {
            fontFamily: 'System',
            fontWeight: '400',
          },
          medium: {
            fontFamily: 'System',
            fontWeight: '500',
          },
          bold: {
            fontFamily: 'System',
            fontWeight: '700',
          },
          heavy: {
            fontFamily: 'System',
            fontWeight: '900',
          },
        },
      }}
    >
      <View style={{ flex: 1 }}>
        <AnimatedProgressBar activeIndex={activeTabIndex} />
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: ({ focused }) => getTabBarIcon(route.name, focused),
            tabBarActiveTintColor: theme.primary,
            tabBarInactiveTintColor: theme.textSecondary,
            tabBarStyle: {
              backgroundColor: theme.surface,
              borderTopColor: theme.border,
              borderTopWidth: 1,
              paddingBottom: 8,
              paddingTop: 8,
              height: 80,
            },
            tabBarLabelStyle: {
              fontSize: 12,
              fontWeight: '600',
              marginTop: 4,
            },
            headerStyle: {
              backgroundColor: theme.surface,
              borderBottomColor: theme.border,
              borderBottomWidth: 1,
              elevation: 0,
              shadowOpacity: 0,
            },
            headerTitleStyle: {
              color: theme.text,
              fontSize: 20,
              fontWeight: '700',
            },
            headerTintColor: theme.text,
          })}
          screenListeners={{
            state: (e) => {
              const index = e.data.state?.index;
              if (index !== undefined) {
                setActiveTabIndex(index);
              }
            },
          }}
        >
          <Tab.Screen
            name="WorkoutTracking"
            component={WorkoutTrackingScreen}
            options={{
              title: 'Workout',
              headerTitle: 'Workout Tracking',
            }}
          />
          <Tab.Screen
            name="Analytics"
            component={AnalyticsScreen}
            options={{
              title: 'Analytics',
              headerTitle: 'Health Analytics',
            }}
          />
          <Tab.Screen
            name="Settings"
            component={SettingsScreen}
            options={{
              title: 'Settings',
              headerTitle: 'Settings',
            }}
          />
        </Tab.Navigator>
      </View>
    </NavigationContainer>
  );
};

export default MainTabNavigator;