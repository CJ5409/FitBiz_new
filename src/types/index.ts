// Navigation types
export type RootTabParamList = {
  WorkoutTracking: undefined;
  Analytics: undefined;
  Settings: undefined;
  SensorTest: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// User and Authentication types
export interface User {
  id: string;
  email: string;
  displayName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

// Workout and Exercise types
export interface Exercise {
  id: string;
  workoutId: string;
  name: string;
  sets: number;
  reps: number;
  weight?: number;
  duration?: number; // in seconds
  restTime?: number; // in seconds
  notes?: string;
  formData?: SensorData;
  createdAt: Date;
}

export interface Workout {
  id: string;
  userId: string;
  name: string;
  type: WorkoutType;
  duration: number; // in seconds
  exercises: Exercise[];
  caloriesBurned?: number;
  averageHeartRate?: number;
  location?: LocationData;
  weather?: WeatherData;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum WorkoutType {
  STRENGTH = 'strength',
  CARDIO = 'cardio',
  FLEXIBILITY = 'flexibility',
  SPORTS = 'sports',
  OTHER = 'other',
}

// Sensor and Location types
export interface SensorReading {
  type: 'accelerometer' | 'gyroscope' | 'magnetometer' | 'devicemotion' | 'lightsensor' | 'barometer';
  x: number;
  y: number;
  z: number;
  timestamp: number;
  // Additional motion data for DeviceMotion
  rotation?: {
    alpha: number;
    beta: number;
    gamma: number;
  };
  orientation?: number;
  // Light sensor data
  illuminance?: number;
  // Barometer data
  pressure?: number;
  relativeAltitude?: number;
}

export interface SensorData {
  accelerometer?: AccelerometerData[];
  gyroscope?: GyroscopeData[];
  timestamp: number;
}

export interface AccelerometerData {
  x: number;
  y: number;
  z: number;
  timestamp: number;
}

export interface GyroscopeData {
  x: number;
  y: number;
  z: number;
  timestamp: number;
}

export interface LocationData {
  latitude: number;
  longitude: number;
  altitude?: number;
  accuracy?: number;
  address?: string;
  timestamp: number;
}

// Weather types
export interface WeatherData {
  temperature: number;
  humidity: number;
  condition?: string;
  description: string;
  windSpeed: number;
  pressure?: number;
  visibility?: number;
  uvIndex?: number;
  icon?: string;
  location: string;
  timestamp: number;
}

// Analytics and Statistics types
export interface WorkoutStats {
  totalWorkouts: number;
  totalDuration: number; // in seconds
  totalCalories: number;
  averageWorkoutDuration: number;
  workoutsByType: Record<WorkoutType, number>;
  weeklyProgress: WeeklyProgress[];
  monthlyProgress: MonthlyProgress[];
}

export interface WeeklyProgress {
  week: string; // YYYY-WW format
  workouts: number;
  duration: number;
  calories: number;
}

export interface MonthlyProgress {
  month: string; // YYYY-MM format
  workouts: number;
  duration: number;
  calories: number;
}

// Health and Fitness APIs types
export interface HealthMetrics {
  steps: number;
  heartRate?: number;
  sleepHours?: number;
  activeMinutes: number;
  caloriesOut: number;
  date: string;
  source: 'device' | 'mock' | 'api';
}

// AI Recommendation types
export interface WorkoutRecommendation {
  id: string;
  type: WorkoutType;
  name: string;
  description: string;
  estimatedDuration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  equipment: string[];
  targetMuscles: string[];
  reason: string; // Why this workout is recommended
  weatherConsidered?: boolean;
  confidence: number; // 0-1
}

// Notification types
export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: NotificationType;
  scheduledTime?: Date;
  isRead: boolean;
  createdAt: Date;
}

export enum NotificationType {
  WORKOUT_REMINDER = 'workout_reminder',
  ACHIEVEMENT = 'achievement',
  WEATHER_ALERT = 'weather_alert',
  GOAL_PROGRESS = 'goal_progress',
  SOCIAL = 'social',
}

// Settings types
export interface AppSettings {
  theme: 'light' | 'dark' | 'auto';
  notifications: NotificationSettings;
  units: UnitSettings;
  privacy: PrivacySettings;
}

export interface NotificationSettings {
  workoutReminders: boolean;
  achievements: boolean;
  weatherAlerts: boolean;
  goalProgress: boolean;
  quietHours: {
    enabled: boolean;
    start: string; // HH:MM format
    end: string; // HH:MM format
  };
}

export interface UnitSettings {
  weight: 'kg' | 'lbs';
  distance: 'km' | 'miles';
  temperature: 'celsius' | 'fahrenheit';
}

export interface PrivacySettings {
  shareWorkouts: boolean;
  shareLocation: boolean;
  analytics: boolean;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
  displayName: string;
}

export interface WorkoutForm {
  name: string;
  type: WorkoutType;
  exercises: ExerciseForm[];
  notes?: string;
}

export interface ExerciseForm {
  name: string;
  sets: number;
  reps: number;
  weight?: number;
  duration?: number;
  restTime?: number;
  notes?: string;
}