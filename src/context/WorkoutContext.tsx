import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Workout, Exercise, WorkoutType, LocationData, SensorReading, WeatherData } from '../types';
import { databaseService } from '../services/DatabaseService';
import { sensorAPIService } from '../services/SensorAPIService';
import { firebaseService } from '../services/FirebaseService';
import { useAuth } from './AuthContext';

interface WorkoutContextType {
  // Current workout state
  currentWorkout: Workout | null;
  isWorkoutActive: boolean;
  workoutStartTime: Date | null;
  workoutDuration: number; // in seconds
  
  // Workout history
  workoutHistory: Workout[];
  isLoadingHistory: boolean;
  
  // Sensor data
  currentLocation: LocationData | null;
  currentWeather: WeatherData | null;
  sensorData: SensorReading[];
  stepCount: number;
  
  // Workout management
  startWorkout: (type: WorkoutType, name: string) => Promise<void>;
  pauseWorkout: () => void;
  resumeWorkout: () => void;
  stopWorkout: () => Promise<Workout>;
  addExercise: (exercise: Omit<Exercise, 'id' | 'workoutId' | 'createdAt'>) => void;
  updateExercise: (exerciseId: string, updates: Partial<Exercise>) => void;
  removeExercise: (exerciseId: string) => void;
  
  // Data management
  loadWorkoutHistory: () => Promise<void>;
  deleteWorkout: (workoutId: string) => Promise<void>;
  
  // Sensor controls
  startSensorTracking: () => Promise<void>;
  stopSensorTracking: () => Promise<void>;
  updateLocation: () => Promise<void>;
  updateWeather: () => Promise<void>;
}

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

interface WorkoutProviderProps {
  children: ReactNode;
}

export const WorkoutProvider: React.FC<WorkoutProviderProps> = ({ children }) => {
  const { user } = useAuth();
  
  // Workout state
  const [currentWorkout, setCurrentWorkout] = useState<Workout | null>(null);
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);
  const [workoutStartTime, setWorkoutStartTime] = useState<Date | null>(null);
  const [workoutDuration, setWorkoutDuration] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  // History and data
  const [workoutHistory, setWorkoutHistory] = useState<Workout[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  
  // Sensor data
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(null);
  const [sensorData, setSensorData] = useState<SensorReading[]>([]);
  const [stepCount, setStepCount] = useState(0);
  
  // Timer for workout duration
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isWorkoutActive && !isPaused && workoutStartTime) {
      interval = setInterval(() => {
        const now = new Date();
        const duration = Math.floor((now.getTime() - workoutStartTime.getTime()) / 1000);
        setWorkoutDuration(duration);
      }, 1000);
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isWorkoutActive, isPaused, workoutStartTime]);

  // Load workout history when user changes
  useEffect(() => {
    if (user) {
      loadWorkoutHistory();
      updateStepCount();
    }
  }, [user]);

  const startWorkout = async (type: WorkoutType, name: string): Promise<void> => {
    if (!user) {
      throw new Error('User must be authenticated to start a workout');
    }

    try {
      const workout: Workout = {
        id: `workout_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: user.id,
        name,
        type,
        duration: 0,
        exercises: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      setCurrentWorkout(workout);
      setIsWorkoutActive(true);
      setWorkoutStartTime(new Date());
      setWorkoutDuration(0);
      setIsPaused(false);

      // Start sensor tracking
      await startSensorTracking();
      
      // Get initial location and weather
      await updateLocation();
      await updateWeather();

      console.log('Workout started:', workout.name);
    } catch (error) {
      console.error('Error starting workout:', error);
      throw error;
    }
  };

  const pauseWorkout = (): void => {
    if (isWorkoutActive) {
      setIsPaused(true);
      console.log('Workout paused');
    }
  };

  const resumeWorkout = (): void => {
    if (isWorkoutActive && isPaused) {
      setIsPaused(false);
      console.log('Workout resumed');
    }
  };

  const stopWorkout = async (): Promise<Workout> => {
    if (!currentWorkout || !user) {
      throw new Error('No active workout to stop');
    }

    try {
      // Calculate final stats
      const finalDuration = workoutDuration;
      const caloriesBurned = sensorAPIService.calculateCaloriesBurned(
        currentWorkout.type,
        finalDuration / 60,
        75, // Default weight, should come from user profile
        'moderate'
      );

      const completedWorkout: Workout = {
        ...currentWorkout,
        duration: finalDuration,
        caloriesBurned,
        location: currentLocation || undefined,
        weather: currentWeather || undefined,
        updatedAt: new Date(),
      };

      // Save to local database
      await databaseService.createWorkout(completedWorkout);

      // Add to sync queue for Firebase
      await databaseService.queueForSync('workouts', 'CREATE', completedWorkout, completedWorkout.id);

      // Update state
      setCurrentWorkout(null);
      setIsWorkoutActive(false);
      setWorkoutStartTime(null);
      setWorkoutDuration(0);
      setIsPaused(false);

      // Stop sensor tracking
      await stopSensorTracking();

      // Reload history
      await loadWorkoutHistory();

      // Log analytics
      firebaseService.logAnalyticsEvent('workout_completed', {
        workout_type: completedWorkout.type,
        duration_minutes: Math.round(finalDuration / 60),
        exercises_count: completedWorkout.exercises.length,
        calories_burned: caloriesBurned,
      });

      console.log('Workout completed and saved:', completedWorkout.name);
      return completedWorkout;
    } catch (error) {
      console.error('Error stopping workout:', error);
      throw error;
    }
  };

  const addExercise = (exerciseData: Omit<Exercise, 'id' | 'workoutId' | 'createdAt'>): void => {
    if (!currentWorkout) {
      throw new Error('No active workout');
    }

    const exercise: Exercise = {
      ...exerciseData,
      id: `exercise_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      workoutId: currentWorkout.id,
      createdAt: new Date(),
    };

    const updatedWorkout = {
      ...currentWorkout,
      exercises: [...currentWorkout.exercises, exercise],
      updatedAt: new Date(),
    };

    setCurrentWorkout(updatedWorkout);
    console.log('Exercise added:', exercise.name);
  };

  const updateExercise = (exerciseId: string, updates: Partial<Exercise>): void => {
    if (!currentWorkout) {
      throw new Error('No active workout');
    }

    const updatedExercises = currentWorkout.exercises.map(exercise =>
      exercise.id === exerciseId
        ? { ...exercise, ...updates }
        : exercise
    );

    const updatedWorkout = {
      ...currentWorkout,
      exercises: updatedExercises,
      updatedAt: new Date(),
    };

    setCurrentWorkout(updatedWorkout);
    console.log('Exercise updated:', exerciseId);
  };

  const removeExercise = (exerciseId: string): void => {
    if (!currentWorkout) {
      throw new Error('No active workout');
    }

    const updatedExercises = currentWorkout.exercises.filter(
      exercise => exercise.id !== exerciseId
    );

    const updatedWorkout = {
      ...currentWorkout,
      exercises: updatedExercises,
      updatedAt: new Date(),
    };

    setCurrentWorkout(updatedWorkout);
    console.log('Exercise removed:', exerciseId);
  };

  const loadWorkoutHistory = async (): Promise<void> => {
    if (!user) return;

    try {
      setIsLoadingHistory(true);
      const workouts = await databaseService.getWorkoutsByUserId(user.id);
      setWorkoutHistory(workouts);
    } catch (error) {
      console.error('Error loading workout history:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const deleteWorkout = async (workoutId: string): Promise<void> => {
    try {
      await databaseService.deleteWorkout(workoutId);
      await loadWorkoutHistory();
      console.log('Workout deleted:', workoutId);
    } catch (error) {
      console.error('Error deleting workout:', error);
      throw error;
    }
  };

  const startSensorTracking = async (): Promise<void> => {
    try {
      // Start device motion tracking for movement detection (simulator-friendly)
      await sensorAPIService.startDeviceMotionTracking((data) => {
        setSensorData(prev => [...prev.slice(-99), data]); // Keep last 100 readings
      }, 1000); // Update every second

      // Start step counting
      await sensorAPIService.startStepCountTracking((stepCount) => {
        setStepCount(stepCount);
      }, 5000); // Update every 5 seconds

      // Optionally start light and barometer tracking for environmental data
      await sensorAPIService.startLightSensorTracking((lightData) => {
        console.log('💡 Light level:', lightData.illuminance, 'lux');
      }, 10000); // Update every 10 seconds

      await sensorAPIService.startBarometerTracking((barometerData) => {
        console.log('🌡️ Pressure:', barometerData.pressure, 'hPa');
      }, 15000); // Update every 15 seconds

      console.log('✅ Simulator-friendly sensor tracking started');
    } catch (error) {
      console.error('Error starting sensor tracking:', error);
    }
  };

  const stopSensorTracking = async (): Promise<void> => {
    try {
      await sensorAPIService.stopAllTracking();
      setSensorData([]);
      console.log('Sensor tracking stopped');
    } catch (error) {
      console.error('Error stopping sensor tracking:', error);
    }
  };

  const updateLocation = async (): Promise<void> => {
    try {
      const result = await sensorAPIService.getCurrentLocation();
      if (result.success && result.data) {
        setCurrentLocation(result.data);
        await sensorAPIService.cacheLocation(result.data);
      }
    } catch (error) {
      console.error('Error updating location:', error);
    }
  };

  const updateWeather = async (): Promise<void> => {
    try {
      if (!currentLocation) {
        // Try to get cached location first
        const cachedLocation = await sensorAPIService.getCachedLocation();
        if (cachedLocation) {
          setCurrentLocation(cachedLocation);
        } else {
          await updateLocation();
          return; // Will update weather after location is set
        }
      }

      if (currentLocation) {
        const result = await sensorAPIService.getWeatherByLocation(
          currentLocation.latitude,
          currentLocation.longitude
        );

        if (result.success && result.data) {
          setCurrentWeather(result.data);
          await sensorAPIService.cacheWeatherData(result.data);
        }
      }
    } catch (error) {
      console.error('Error updating weather:', error);
    }
  };

  const updateStepCount = async (): Promise<void> => {
    try {
      const result = await sensorAPIService.getTodayStepCount();
      if (result.success && result.data !== undefined) {
        setStepCount(result.data);
      }
    } catch (error) {
      console.error('Error updating step count:', error);
    }
  };

  const contextValue: WorkoutContextType = {
    // Current workout state
    currentWorkout,
    isWorkoutActive,
    workoutStartTime,
    workoutDuration,
    
    // Workout history
    workoutHistory,
    isLoadingHistory,
    
    // Sensor data
    currentLocation,
    currentWeather,
    sensorData,
    stepCount,
    
    // Workout management
    startWorkout,
    pauseWorkout,
    resumeWorkout,
    stopWorkout,
    addExercise,
    updateExercise,
    removeExercise,
    
    // Data management
    loadWorkoutHistory,
    deleteWorkout,
    
    // Sensor controls
    startSensorTracking,
    stopSensorTracking,
    updateLocation,
    updateWeather,
  };

  return (
    <WorkoutContext.Provider value={contextValue}>
      {children}
    </WorkoutContext.Provider>
  );
};

export const useWorkout = (): WorkoutContextType => {
  const context = useContext(WorkoutContext);
  if (context === undefined) {
    throw new Error('useWorkout must be used within a WorkoutProvider');
  }
  return context;
};