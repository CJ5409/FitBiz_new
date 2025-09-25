import React, { useEffect, useRef } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, Animated, Dimensions } from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { RootTabParamList } from '../types';

// Import screens
import WorkoutTrackingScreen from '../screens/WorkoutTrackingScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { SensorTest } from '../components/SensorTest';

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
    inputRange: [0, 1, 2, 3],
    outputRange: [0, width / 4, (2 * width) / 4, (3 * width) / 4],
  });

  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 3,
        backgroundColor: 'transparent',
        zIndex: 1,
      }}
    >
      <Animated.View
        style={{
          width: width / 4,
          height: 3,
          backgroundColor: theme.primary,
          transform: [{ translateX }],
        }}
      />
    </View>
  );
};

// Tab bar icon component
const TabBarIcon: React.FC<{ routeName: string; focused: boolean }> = ({
  routeName,
  focused,
}) => {
  const { theme } = useTheme();
  
  let iconName: keyof typeof Ionicons.glyphMap;

  switch (routeName) {
    case 'WorkoutTracking':
      iconName = focused ? 'fitness' : 'fitness-outline';
      break;
    case 'Analytics':
      iconName = focused ? 'stats-chart' : 'stats-chart-outline';
      break;
    case 'Settings':
      iconName = focused ? 'settings' : 'settings-outline';
      break;
    case 'SensorTest':
      iconName = focused ? 'hardware-chip' : 'hardware-chip-outline';
      break;
    default:
      iconName = 'help-outline';
  }

  return (
    <Ionicons
      name={iconName}
      size={24}
      color={focused ? theme.primary : theme.textSecondary}
    />
  );
};

const MainTabNavigator: React.FC = () => {
  const { theme } = useTheme();
  const [activeTabIndex, setActiveTabIndex] = React.useState(0);

  return (
    <View style={{ flex: 1 }}>
      <AnimatedProgressBar activeIndex={activeTabIndex} />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused }) => (
            <TabBarIcon routeName={route.name} focused={focused} />
          ),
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
          headerShown: true,
          headerStyle: {
            backgroundColor: theme.surface,
            borderBottomColor: theme.border,
            borderBottomWidth: 1,
          },
          headerTintColor: theme.text,
          headerTitleStyle: {
            fontWeight: '600',
            fontSize: 18,
          },
        })}
        screenListeners={{
          state: (e) => {
            const index = e.data.state?.index || 0;
            setActiveTabIndex(index);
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
        <Tab.Screen
          name="SensorTest"
          component={SensorTest}
          options={{
            title: 'Sensors',
            headerTitle: 'Sensor Test',
          }}
        />
      </Tab.Navigator>
    </View>
  );
};

export default MainTabNavigator;