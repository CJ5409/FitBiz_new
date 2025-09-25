import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useWorkout } from '../context/WorkoutContext';
import { useAuth } from '../context/AuthContext';
import { WorkoutType, Workout, Exercise } from '../types';
import ExerciseManagementModal from '../components/ExerciseManagementModal';

const { width } = Dimensions.get('window');

const WorkoutTrackingScreen: React.FC = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const {
    currentWorkout,
    isWorkoutActive,
    workoutDuration,
    currentLocation,
    currentWeather,
    stepCount,
    startWorkout: startWorkoutContext,
    pauseWorkout,
    resumeWorkout,
    stopWorkout: stopWorkoutContext,
    addExercise,
    updateExercise,
    removeExercise,
  } = useWorkout();

  const [selectedWorkoutType, setSelectedWorkoutType] = useState<WorkoutType>(WorkoutType.STRENGTH);
  const [workoutName, setWorkoutName] = useState('');
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [newExercise, setNewExercise] = useState({
    name: '',
    sets: 1,
    reps: 1,
    weight: 0,
  });

  // Display sensor data from context or mock data
  const sensorData = {
    steps: stepCount || 0,
    heartRate: isWorkoutActive ? 70 + Math.floor(Math.random() * 30) : 72,
    calories: isWorkoutActive ? Math.floor(workoutDuration / 60) * 5 : 0,
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleStartWorkout = async () => {
    if (!user) {
      Alert.alert('Authentication Required', 'Please log in to start a workout.');
      return;
    }

    if (!workoutName.trim()) {
      Alert.alert('Workout Name Required', 'Please enter a name for your workout.');
      return;
    }

    try {
      await startWorkoutContext(selectedWorkoutType, workoutName.trim());
      Alert.alert('Workout Started!', `Your ${selectedWorkoutType.toLowerCase()} workout has begun.`);
    } catch (error) {
      Alert.alert('Error', 'Failed to start workout. Please try again.');
    }
  };

  const handleStopWorkout = () => {
    Alert.alert(
      'End Workout',
      'Are you sure you want to end this workout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Workout',
          style: 'destructive',
          onPress: async () => {
            try {
              await stopWorkoutContext();
              setWorkoutName('');
              Alert.alert(
                'Workout Complete!',
                `Great job! You worked out for ${formatTime(workoutDuration)}.`
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to save workout. Please try again.');
            }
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
    workoutNameInput: {
      backgroundColor: theme.card,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 16,
      width: '100%',
      fontSize: 16,
      color: theme.text,
      borderWidth: 1,
      borderColor: theme.border,
    },
    workoutActions: {
      flexDirection: 'row',
      marginTop: 16,
      gap: 12,
    },
    pauseButton: {
      backgroundColor: theme.warning || '#FFA500',
    },
    resumeButton: {
      backgroundColor: theme.success || '#28A745',
    },
    exercisesCard: {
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
    exercisesHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    addExerciseButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.primary,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
      gap: 4,
    },
    addExerciseText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
    },
    exercisesList: {
      maxHeight: 200,
    },
    exerciseItem: {
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 12,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: theme.border,
    },
    exerciseHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    exerciseName: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.text,
      flex: 1,
    },
    removeExerciseButton: {
      padding: 4,
    },
    exerciseDetails: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    exerciseDetail: {
      fontSize: 12,
      color: theme.textSecondary,
    },
    emptyExercises: {
      alignItems: 'center',
      paddingVertical: 30,
    },
    emptyExercisesText: {
      fontSize: 16,
      color: theme.textSecondary,
      marginTop: 8,
    },
    emptyExercisesSubtext: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 4,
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
          <Text style={styles.timerText}>{formatTime(workoutDuration)}</Text>
          <Text style={styles.timerLabel}>
            {isWorkoutActive ? 'Workout in Progress' : 'Ready to Start'}
          </Text>
          
          {!isWorkoutActive && (
            <TextInput
              style={styles.workoutNameInput}
              placeholder="Enter workout name..."
              placeholderTextColor={theme.textSecondary}
              value={workoutName}
              onChangeText={setWorkoutName}
            />
          )}

          <TouchableOpacity
            style={[styles.actionButton, isWorkoutActive && styles.stopButton]}
            onPress={isWorkoutActive ? handleStopWorkout : handleStartWorkout}
          >
            <Text style={styles.actionButtonText}>
              {isWorkoutActive ? 'End Workout' : 'Start Workout'}
            </Text>
          </TouchableOpacity>

          {isWorkoutActive && (
            <View style={styles.workoutActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.pauseButton]}
                onPress={pauseWorkout}
              >
                <Text style={styles.actionButtonText}>Pause</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.resumeButton]}
                onPress={resumeWorkout}
              >
                <Text style={styles.actionButtonText}>Resume</Text>
              </TouchableOpacity>
            </View>
          )}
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

        {/* Current Workout Exercises */}
        {isWorkoutActive && currentWorkout && (
          <View style={styles.exercisesCard}>
            <View style={styles.exercisesHeader}>
              <Text style={styles.sensorTitle}>Current Exercises</Text>
              <TouchableOpacity
                style={styles.addExerciseButton}
                onPress={() => setShowExerciseModal(true)}
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
                <Text style={styles.addExerciseText}>Add Exercise</Text>
              </TouchableOpacity>
            </View>
            
            {currentWorkout.exercises.length > 0 ? (
              <ScrollView style={styles.exercisesList} nestedScrollEnabled>
                {currentWorkout.exercises.map((exercise) => (
                  <View key={exercise.id} style={styles.exerciseItem}>
                    <View style={styles.exerciseHeader}>
                      <Text style={styles.exerciseName}>{exercise.name}</Text>
                      <TouchableOpacity
                        onPress={() => removeExercise(exercise.id)}
                        style={styles.removeExerciseButton}
                      >
                        <Ionicons name="trash" size={16} color={theme.error} />
                      </TouchableOpacity>
                    </View>
                    <View style={styles.exerciseDetails}>
                      <Text style={styles.exerciseDetail}>
                        {exercise.sets} sets × {exercise.reps} reps
                      </Text>
                      {exercise.weight && (
                        <Text style={styles.exerciseDetail}>
                          {exercise.weight}kg
                        </Text>
                      )}
                      {exercise.restTime && (
                        <Text style={styles.exerciseDetail}>
                          Rest: {exercise.restTime}s
                        </Text>
                      )}
                    </View>
                  </View>
                ))}
              </ScrollView>
            ) : (
              <View style={styles.emptyExercises}>
                <Ionicons name="fitness" size={40} color={theme.textSecondary} />
                <Text style={styles.emptyExercisesText}>
                  No exercises added yet
                </Text>
                <Text style={styles.emptyExercisesSubtext}>
                  Tap "Add Exercise" to get started
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Weather-based Recommendation */}
        <View style={styles.weatherCard}>
          <Text style={styles.sensorTitle}>Weather Recommendation</Text>
          <Text style={styles.weatherText}>
            {currentWeather ? (
              `${currentWeather.temperature}°C, ${currentWeather.description} - Perfect weather for ${selectedWorkoutType.toLowerCase()}!`
            ) : (
              '☀️ Perfect weather for outdoor cardio! Consider a 20-minute run.'
            )}
          </Text>
        </View>
      </ScrollView>

      {/* Exercise Management Modal */}
      <ExerciseManagementModal
        visible={showExerciseModal}
        onClose={() => setShowExerciseModal(false)}
        onAddExercise={(exerciseData) => {
          addExercise(exerciseData);
          setShowExerciseModal(false);
        }}
        onRemoveExercise={removeExercise}
        exercises={currentWorkout?.exercises || []}
      />
    </View>
  );
};

export default WorkoutTrackingScreen;