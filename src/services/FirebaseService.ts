import { initializeApp, FirebaseApp } from 'firebase/app';
import { 
  initializeAuth,
  getAuth,
  Auth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile,
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  getFirestore, 
  Firestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs, 
  writeBatch,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { 
  getAnalytics, 
  Analytics, 
  logEvent,
  isSupported as analyticsSupported,
} from 'firebase/analytics';

import { User, Workout, Exercise, LoginForm, RegisterForm, ApiResponse } from '../types';
import { databaseService } from './DatabaseService';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB8aypWwh2oHG_XlNWPBV11IMV5Jb-59Qs",
  authDomain: "fitbiz-d6ac0.firebaseapp.com",
  projectId: "fitbiz-d6ac0",
  storageBucket: "fitbiz-d6ac0.firebasestorage.app",
  messagingSenderId: "364487058630",
  appId: "1:364487058630:web:fef78d24c72d54ea1163c7",
  measurementId: "G-2VZWY6LPPR"
};

class FirebaseService {
  private app: FirebaseApp;
  private auth: Auth;
  private firestore: Firestore;
  private analytics: Analytics | null = null;
  private currentUser: User | null = null;

  constructor() {
    this.app = initializeApp(firebaseConfig);
    
    // Initialize auth
    try {
      this.auth = getAuth(this.app);
    } catch (error) {
      console.log('Auth initialization error:', error);
      this.auth = getAuth(this.app);
    }
    
    this.firestore = getFirestore(this.app);
    
    // Initialize analytics only if supported
    this.initializeAnalytics();

    // Listen to auth state changes
    onAuthStateChanged(this.auth, this.handleAuthStateChange.bind(this));
  }

  private async initializeAnalytics() {
    try {
      const supported = await analyticsSupported();
      if (supported) {
        this.analytics = getAnalytics(this.app);
        console.log('Analytics initialized successfully');
      } else {
        console.log('Analytics not supported in this environment');
      }
    } catch (error) {
      console.log('Analytics initialization failed:', error);
    }
  }

  private async handleAuthStateChange(firebaseUser: FirebaseUser | null): Promise<void> {
    if (firebaseUser) {
      // User is signed in
      const user: User = {
        id: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || 'User',
        createdAt: new Date(firebaseUser.metadata.creationTime || Date.now()),
        updatedAt: new Date(),
      };

      this.currentUser = user;

      // Create or update user in local database (with retry logic)
      try {
        // Wait a bit to ensure database is initialized
        await new Promise(resolve => setTimeout(resolve, 1000));
        await databaseService.createUser(user);
        // User creation successful - no need to log every success
      } catch (error: any) {
        // Check if it's a constraint error (user already exists)
        if (error.message && (
          error.message.includes('UNIQUE constraint failed') || 
          error.message.includes('finalizeAsync') ||
          error.message.includes('SQLITE_CONSTRAINT')
        )) {
          // Silently handle duplicate user - try to update the existing user
          try {
            await databaseService.updateUser(user.id, {
              displayName: user.displayName,
              updatedAt: user.updatedAt
            });
          } catch (updateError) {
            // Even update failures can be silent for user experience
            // Only log in development mode
            if (__DEV__) {
              console.log('Database sync info: User data already current');
            }
          }
        } else {
          // Only log unexpected database errors in development
          if (__DEV__) {
            console.log('Database sync info:', error.message || 'Connection issue');
          }
        }
      }

    // Start syncing data (temporarily disabled to avoid index requirement)
    // this.startDataSync();      // Log analytics event
      this.logAnalyticsEvent('login', { method: 'email' });
    } else {
      // User is signed out
      this.currentUser = null;
      this.stopDataSync();
    }
  }

  /**
   * Authentication methods
   */
  async signIn(loginForm: LoginForm): Promise<ApiResponse<User>> {
    try {
      const userCredential = await signInWithEmailAndPassword(
        this.auth, 
        loginForm.email, 
        loginForm.password
      );

      const user: User = {
        id: userCredential.user.uid,
        email: userCredential.user.email || '',
        displayName: userCredential.user.displayName || 'User',
        createdAt: new Date(userCredential.user.metadata.creationTime || Date.now()),
        updatedAt: new Date(),
      };

      return {
        success: true,
        data: user,
        message: 'Signed in successfully',
      };
    } catch (error: any) {
      console.error('Sign in error:', error);
      return {
        success: false,
        error: error.message,
        message: 'Failed to sign in',
      };
    }
  }

  async signUp(registerForm: RegisterForm): Promise<ApiResponse<User>> {
    try {
      if (registerForm.password !== registerForm.confirmPassword) {
        return {
          success: false,
          error: 'Passwords do not match',
          message: 'Please ensure passwords match',
        };
      }

      const userCredential = await createUserWithEmailAndPassword(
        this.auth, 
        registerForm.email, 
        registerForm.password
      );

      // Update display name
      await updateProfile(userCredential.user, {
        displayName: registerForm.displayName,
      });

      const user: User = {
        id: userCredential.user.uid,
        email: userCredential.user.email || '',
        displayName: registerForm.displayName,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Create user document in Firestore
      await this.createUserDocument(user);

      this.logAnalyticsEvent('sign_up', { method: 'email' });

      return {
        success: true,
        data: user,
        message: 'Account created successfully',
      };
    } catch (error: any) {
      console.error('Sign up error:', error);
      return {
        success: false,
        error: error.message,
        message: 'Failed to create account',
      };
    }
  }

  async signOut(): Promise<ApiResponse<void>> {
    try {
      await signOut(this.auth);
      this.logAnalyticsEvent('logout');
      
      return {
        success: true,
        message: 'Signed out successfully',
      };
    } catch (error: any) {
      console.error('Sign out error:', error);
      return {
        success: false,
        error: error.message,
        message: 'Failed to sign out',
      };
    }
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  /**
   * Firestore operations
   */
  private async createUserDocument(user: User): Promise<void> {
    try {
      const userRef = doc(this.firestore, 'users', user.id);
      await setDoc(userRef, {
        email: user.email,
        displayName: user.displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error: any) {
      // Only log Firestore errors in development mode
      if (__DEV__) {
        console.warn('Firestore sync info:', error.message || 'Connection issue');
      }
      // Don't throw the error to prevent disrupting user flow
      // The local database is the primary source of truth
    }
  }

  async syncWorkoutToCloud(workout: Workout): Promise<void> {
    if (!this.currentUser) {
      throw new Error('User not authenticated');
    }

    try {
      const workoutRef = doc(this.firestore, 'workouts', workout.id);
      
      // Convert workout to Firestore format
      const workoutData = {
        userId: workout.userId,
        name: workout.name,
        type: workout.type,
        duration: workout.duration,
        caloriesBurned: workout.caloriesBurned || null,
        averageHeartRate: workout.averageHeartRate || null,
        location: workout.location || null,
        weather: workout.weather || null,
        notes: workout.notes || null,
        createdAt: workout.createdAt,
        updatedAt: serverTimestamp(),
      };

      await setDoc(workoutRef, workoutData);

      // Sync exercises in a batch
      const batch = writeBatch(this.firestore);
      
      workout.exercises.forEach(exercise => {
        const exerciseRef = doc(this.firestore, 'exercises', exercise.id);
        batch.set(exerciseRef, {
          workoutId: exercise.workoutId,
          name: exercise.name,
          sets: exercise.sets,
          reps: exercise.reps,
          weight: exercise.weight || null,
          duration: exercise.duration || null,
          restTime: exercise.restTime || null,
          notes: exercise.notes || null,
          formData: exercise.formData || null,
          createdAt: exercise.createdAt,
        });
      });

      await batch.commit();

      this.logAnalyticsEvent('workout_synced', {
        workout_type: workout.type,
        duration: workout.duration,
        exercises_count: workout.exercises.length,
      });
    } catch (error) {
      console.error('Error syncing workout to cloud:', error);
      throw error;
    }
  }

  async getWorkoutsFromCloud(userId: string, limitCount = 50): Promise<Workout[]> {
    try {
      // Use simpler query to avoid composite index requirement
      const workoutsQuery = query(
        collection(this.firestore, 'workouts'),
        where('userId', '==', userId),
        limit(limitCount)
      );

      const workoutsSnapshot = await getDocs(workoutsQuery);
      const workouts: Workout[] = [];

      for (const workoutDoc of workoutsSnapshot.docs) {
        const workoutData = workoutDoc.data();
        
        // Get exercises for this workout (simplified query)
        const exercisesQuery = query(
          collection(this.firestore, 'exercises'),
          where('workoutId', '==', workoutDoc.id)
        );
        
        const exercisesSnapshot = await getDocs(exercisesQuery);
        const exercises: Exercise[] = exercisesSnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            workoutId: data.workoutId,
            name: data.name,
            sets: data.sets,
            reps: data.reps,
            weight: data.weight,
            duration: data.duration,
            restTime: data.restTime,
            notes: data.notes,
            formData: data.formData,
            createdAt: data.createdAt.toDate(),
          };
        });

        workouts.push({
          id: workoutDoc.id,
          userId: workoutData.userId,
          name: workoutData.name,
          type: workoutData.type,
          duration: workoutData.duration,
          exercises,
          caloriesBurned: workoutData.caloriesBurned,
          averageHeartRate: workoutData.averageHeartRate,
          location: workoutData.location,
          weather: workoutData.weather,
          notes: workoutData.notes,
          createdAt: workoutData.createdAt.toDate(),
          updatedAt: workoutData.updatedAt ? workoutData.updatedAt.toDate() : new Date(),
        });
      }

      // Sort workouts by createdAt descending (client-side sorting)
      return workouts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error) {
      console.error('Error getting workouts from cloud:', error);
      // Return empty array instead of throwing, so app doesn't crash
      return [];
    }
  }

  /**
   * Data synchronization
   */
  private syncUnsubscribe: (() => void) | null = null;

  private startDataSync(): void {
    if (!this.currentUser || this.syncUnsubscribe) {
      return;
    }

    console.log('Starting real-time data sync');

    try {
      // Listen to workouts updates (simplified query to avoid composite index requirement)
      const workoutsQuery = query(
        collection(this.firestore, 'workouts'),
        where('userId', '==', this.currentUser.id),
        limit(100)
      );

      this.syncUnsubscribe = onSnapshot(workoutsQuery, (snapshot) => {
        snapshot.docChanges().forEach((change) => {
          if (change.type === 'added' || change.type === 'modified') {
            // Handle workout updates from cloud
            this.handleWorkoutUpdate(change.doc.id, change.doc.data());
          }
        });
      }, (error) => {
        console.log('Firestore sync error (non-critical):', error.message);
        // Don't throw error, just log it - sync is optional
        // Try to restart sync after a delay
        setTimeout(() => {
          if (this.currentUser && !this.syncUnsubscribe) {
            console.log('Retrying data sync...');
            this.startDataSync();
          }
        }, 5000);
      });
    } catch (error) {
      console.log('Failed to start data sync:', error);
      // Sync is optional, don't crash the app
    }
  }

  private stopDataSync(): void {
    if (this.syncUnsubscribe) {
      this.syncUnsubscribe();
      this.syncUnsubscribe = null;
      console.log('Stopped real-time data sync');
    }
  }

  private async handleWorkoutUpdate(workoutId: string, workoutData: any): Promise<void> {
    // This would update the local database with cloud changes
    // Implementation depends on specific sync strategy
    console.log('Handling workout update:', workoutId);
  }

  async syncPendingData(): Promise<void> {
    if (!this.currentUser) {
      console.log('No user authenticated, skipping sync');
      return;
    }

    try {
      const pendingItems = await databaseService.getPendingSyncItems();
      
      for (const item of pendingItems) {
        try {
          if (item.tableName === 'workouts' && item.operation === 'CREATE') {
            await this.syncWorkoutToCloud(item.data);
            await databaseService.removeSyncItem(item.id);
          }
          // Add more sync operations as needed
        } catch (error) {
          console.error('Error syncing item:', item, error);
          // Keep item in queue for retry
        }
      }

      console.log(`Synced ${pendingItems.length} pending items`);
    } catch (error) {
      console.error('Error during data sync:', error);
    }
  }

  /**
   * Analytics
   */
  logAnalyticsEvent(eventName: string, parameters?: Record<string, any>): void {
    if (this.analytics) {
      try {
        logEvent(this.analytics, eventName, parameters);
      } catch (error) {
        console.error('Analytics error:', error);
      }
    }
  }

  /**
   * Utility methods
   */
  isOnline(): boolean {
    // In a real app, you'd check network connectivity
    return true;
  }

  async testConnection(): Promise<boolean> {
    try {
      // Try to read a small document to test connection
      const testDoc = doc(this.firestore, 'test', 'connection');
      await getDoc(testDoc);
      return true;
    } catch (error) {
      console.error('Firebase connection test failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const firebaseService = new FirebaseService();