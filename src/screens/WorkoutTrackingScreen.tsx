import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { WorkoutType, Workout } from '../types';

const { width } = Dimensions.get('window');

const WorkoutTrackingScreen: React.FC = () => {
  const { theme } = useTheme();
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);
  const [workoutTimer, setWorkoutTimer] = useState(0);
  const [selectedWorkoutType, setSelectedWorkoutType] = useState<WorkoutType>(WorkoutType.STRENGTH);

  // Mock sensor data
  const [sensorData, setSensorData] = useState({
    steps: 0,
    heartRate: 72,
    calories: 0,
  });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isWorkoutActive) {
      interval = setInterval(() => {
        setWorkoutTimer(prev => prev + 1);
        // Mock sensor data updates during workout
        setSensorData(prev => ({
          steps: prev.steps + Math.floor(Math.random() * 3),
          heartRate: 70 + Math.floor(Math.random() * 30),
          calories: prev.calories + Math.floor(Math.random() * 2),
        }));
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isWorkoutActive]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const startWorkout = () => {
    setIsWorkoutActive(true);
    setSensorData({ steps: 0, heartRate: 72, calories: 0 });
    setWorkoutTimer(0);
  };

  const stopWorkout = () => {
    Alert.alert(
      'End Workout',
      'Are you sure you want to end this workout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Workout',
          style: 'destructive',
          onPress: () => {
            setIsWorkoutActive(false);
            // Here you would save the workout data
            Alert.alert('Workout Saved', 'Your workout has been saved successfully!');
          },
        },
      ]
    );
  };

  const workoutTypes = [
    { type: WorkoutType.STRENGTH, icon: 'barbell', label: 'Strength' },
    { type: WorkoutType.CARDIO, icon: 'heart', label: 'Cardio' },
    { type: WorkoutType.FLEXIBILITY, icon: 'body', label: 'Flexibility' },
    { type: WorkoutType.SPORTS, icon: 'football', label: 'Sports' },
  ];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContent: {
      padding: 20,
    },
    timerCard: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 24,
      marginBottom: 20,
      alignItems: 'center',
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    timerText: {
      fontSize: 48,
      fontWeight: 'bold',
      color: theme.primary,
      marginBottom: 8,
    },
    timerLabel: {
      fontSize: 16,
      color: theme.textSecondary,
      marginBottom: 20,
    },
    actionButton: {
      backgroundColor: theme.primary,
      borderRadius: 30,
      paddingHorizontal: 32,
      paddingVertical: 12,
      minWidth: 140,
      alignItems: 'center',
    },
    stopButton: {
      backgroundColor: theme.error,
    },
    actionButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    sensorCard: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 20,
      marginBottom: 20,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    sensorTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 16,
    },
    sensorRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    sensorItem: {
      alignItems: 'center',
      flex: 1,
    },
    sensorValue: {
      fontSize: 24,
      fontWeight: 'bold',
      color: theme.primary,
    },
    sensorLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 4,
    },
    workoutTypeCard: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 20,
      marginBottom: 20,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    workoutTypeGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    workoutTypeButton: {
      width: (width - 80) / 2,
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginBottom: 12,
      borderWidth: 2,
      borderColor: 'transparent',
    },
    selectedWorkoutType: {
      borderColor: theme.primary,
      backgroundColor: theme.primary + '10',
    },
    workoutTypeIcon: {
      marginBottom: 8,
    },
    workoutTypeLabel: {
      fontSize: 14,
      fontWeight: '500',
      color: theme.text,
    },
    weatherCard: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 20,
      marginBottom: 20,
      elevation: 2,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    weatherText: {
      fontSize: 16,
      color: theme.text,
      textAlign: 'center',
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Workout Timer Card */}
        <View style={styles.timerCard}>
          <Text style={styles.timerText}>{formatTime(workoutTimer)}</Text>
          <Text style={styles.timerLabel}>
            {isWorkoutActive ? 'Workout in Progress' : 'Ready to Start'}
          </Text>
          <TouchableOpacity
            style={[styles.actionButton, isWorkoutActive && styles.stopButton]}
            onPress={isWorkoutActive ? stopWorkout : startWorkout}
          >
            <Text style={styles.actionButtonText}>
              {isWorkoutActive ? 'End Workout' : 'Start Workout'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Real-time Sensor Data */}
        <View style={styles.sensorCard}>
          <Text style={styles.sensorTitle}>Real-time Data</Text>
          <View style={styles.sensorRow}>
            <View style={styles.sensorItem}>
              <Text style={styles.sensorValue}>{sensorData.steps}</Text>
              <Text style={styles.sensorLabel}>Steps</Text>
            </View>
            <View style={styles.sensorItem}>
              <Text style={styles.sensorValue}>{sensorData.heartRate}</Text>
              <Text style={styles.sensorLabel}>BPM</Text>
            </View>
            <View style={styles.sensorItem}>
              <Text style={styles.sensorValue}>{sensorData.calories}</Text>
              <Text style={styles.sensorLabel}>Calories</Text>
            </View>
          </View>
        </View>

        {/* Workout Type Selection */}
        <View style={styles.workoutTypeCard}>
          <Text style={styles.sensorTitle}>Workout Type</Text>
          <View style={styles.workoutTypeGrid}>
            {workoutTypes.map((workout) => (
              <TouchableOpacity
                key={workout.type}
                style={[
                  styles.workoutTypeButton,
                  selectedWorkoutType === workout.type && styles.selectedWorkoutType,
                ]}
                onPress={() => setSelectedWorkoutType(workout.type)}
              >
                <Ionicons
                  name={workout.icon as keyof typeof Ionicons.glyphMap}
                  size={32}
                  color={selectedWorkoutType === workout.type ? theme.primary : theme.textSecondary}
                  style={styles.workoutTypeIcon}
                />
                <Text style={styles.workoutTypeLabel}>{workout.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Weather-based Recommendation */}
        <View style={styles.weatherCard}>
          <Text style={styles.sensorTitle}>Weather Recommendation</Text>
          <Text style={styles.weatherText}>
            ☀️ Perfect weather for outdoor cardio! Consider a 20-minute run.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default WorkoutTrackingScreen;