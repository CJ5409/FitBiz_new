import * as SQLite from 'expo-sqlite';
import { User, Workout, Exercise, WorkoutType, SensorData, LocationData, WeatherData } from '../types';

// Database name and version
const DATABASE_NAME = 'fitbiz.db';
const DATABASE_VERSION = 1;

class DatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;

  /**
   * Helper method to handle SQLite errors gracefully
   */
  private handleSQLiteError(error: any, operation: string): boolean {
    const errorMessage = error.message || '';
    
    // Check for known SQLite constraint errors that are expected
    if (
      errorMessage.includes('UNIQUE constraint failed') ||
      errorMessage.includes('finalizeAsync') ||
      errorMessage.includes('SQLITE_CONSTRAINT') ||
      errorMessage.includes('constraint failed')
    ) {
      // These are expected errors for duplicate data - handle silently
      if (__DEV__) {
        console.log(`Database info: ${operation} - data already exists or constraint applied`);
      }
      return true; // Indicates this is a handled/expected error
    }
    
    // For unexpected errors, log only in development
    if (__DEV__) {
      console.warn(`Database warning in ${operation}:`, errorMessage);
    }
    
    return false; // Indicates this is an unexpected error
  }

  /**
   * Initialize database connection and create tables
   */
  async initialize(): Promise<void> {
    try {
      this.db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await this.createTables();
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    }
  }

  /**
   * Initialize the database and create tables
   */
  async initializeDatabase(): Promise<void> {
    try {
      // First open the database connection if not already open
      if (!this.db) {
        this.db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      }
      await this.createTables();
      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    }
  }

  /**
   * Create all required tables
   */
  private async createTables(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      // Users table
      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          display_name TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
      `);

      // Workouts table
      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS workouts (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          name TEXT NOT NULL,
          type TEXT NOT NULL,
          duration INTEGER NOT NULL,
          calories_burned INTEGER,
          average_heart_rate INTEGER,
          location_data TEXT,
          weather_data TEXT,
          notes TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          synced_to_cloud INTEGER DEFAULT 0,
          FOREIGN KEY (user_id) REFERENCES users (id)
        );
      `);

      // Exercises table
      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS exercises (
          id TEXT PRIMARY KEY,
          workout_id TEXT NOT NULL,
          name TEXT NOT NULL,
          sets INTEGER NOT NULL,
          reps INTEGER NOT NULL,
          weight REAL,
          duration INTEGER,
          rest_time INTEGER,
          notes TEXT,
          form_data TEXT,
          created_at TEXT NOT NULL,
          FOREIGN KEY (workout_id) REFERENCES workouts (id) ON DELETE CASCADE
        );
      `);

      // User settings table
      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS user_settings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id TEXT NOT NULL,
          setting_key TEXT NOT NULL,
          setting_value TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          FOREIGN KEY (user_id) REFERENCES users (id),
          UNIQUE(user_id, setting_key)
        );
      `);

      // Sync queue for offline support
      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS sync_queue (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          table_name TEXT NOT NULL,
          record_id TEXT NOT NULL,
          operation TEXT NOT NULL,
          data TEXT NOT NULL,
          created_at TEXT NOT NULL
        );
      `);

      console.log('All tables created successfully');
    } catch (error) {
      console.error('Error creating tables:', error);
      throw error;
    }
  }

  /**
   * User operations
   */
  async createUser(user: Omit<User, 'createdAt' | 'updatedAt'>): Promise<User> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    const now = new Date().toISOString();
    const newUser: User = {
      ...user,
      createdAt: new Date(now),
      updatedAt: new Date(now),
    };

    try {
      await this.db.runAsync(
        'INSERT INTO users (id, email, display_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        [newUser.id, newUser.email, newUser.displayName, now, now]
      );

      return newUser;
    } catch (error: any) {
      // Use helper to handle SQLite errors gracefully
      const isExpectedError = this.handleSQLiteError(error, 'createUser');
      
      if (isExpectedError) {
        // For expected constraint errors, try to return the existing user
        try {
          const existingUser = await this.getUserById(user.id);
          if (existingUser) {
            return existingUser;
          }
        } catch (getUserError) {
          // If we can't get the existing user, just return the new user object
        }
        // Return the user object even if insertion failed (user exists)
        return newUser;
      }
      
      // For unexpected errors, still throw but with better handling
      throw new Error(`Database operation failed: ${error.message || 'Unknown error'}`);
    }
  }

  async getUserById(userId: string): Promise<User | null> {
    try {
      if (!this.db) {
        throw new Error('Database not initialized');
      }

      const result = await this.db.getFirstAsync<any>(
        'SELECT * FROM users WHERE id = ?',
        [userId]
      );

      if (!result) {
        return null;
      }

      return {
        id: result.id,
        email: result.email,
        displayName: result.display_name,
        createdAt: new Date(result.created_at),
        updatedAt: new Date(result.updated_at),
      };
    } catch (error) {
      console.error('Error getting user by ID:', error);
      throw error;
    }
  }

  async updateUser(userId: string, updates: Partial<User>): Promise<void> {
    try {
      if (!this.db) {
        throw new Error('Database not initialized');
      }

      const updateFields: string[] = [];
      const values: any[] = [];

      if (updates.email) {
        updateFields.push('email = ?');
        values.push(updates.email);
      }

      if (updates.displayName) {
        updateFields.push('display_name = ?');
        values.push(updates.displayName);
      }

      updateFields.push('updated_at = ?');
      values.push(new Date().toISOString());

      values.push(userId);

      const query = `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`;
      
      await this.db.runAsync(query, values);
      console.log('User updated successfully');
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  async getUserByEmail(email: string): Promise<User | null> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const result = await this.db.getFirstAsync<{
        id: string;
        email: string;
        display_name: string;
        created_at: string;
        updated_at: string;
      }>('SELECT * FROM users WHERE email = ?', [email]);

      if (!result) {
        return null;
      }

      return {
        id: result.id,
        email: result.email,
        displayName: result.display_name,
        createdAt: new Date(result.created_at),
        updatedAt: new Date(result.updated_at),
      };
    } catch (error) {
      console.error('Error getting user by email:', error);
      throw error;
    }
  }

  /**
   * Workout operations
   */
  async createWorkout(workout: Omit<Workout, 'createdAt' | 'updatedAt'>): Promise<Workout> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    const now = new Date().toISOString();
    const newWorkout: Workout = {
      ...workout,
      createdAt: new Date(now),
      updatedAt: new Date(now),
    };

    try {
      await this.db.runAsync(`
        INSERT INTO workouts (
          id, user_id, name, type, duration, calories_burned, average_heart_rate,
          location_data, weather_data, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        newWorkout.id,
        newWorkout.userId,
        newWorkout.name,
        newWorkout.type,
        newWorkout.duration,
        newWorkout.caloriesBurned || null,
        newWorkout.averageHeartRate || null,
        newWorkout.location ? JSON.stringify(newWorkout.location) : null,
        newWorkout.weather ? JSON.stringify(newWorkout.weather) : null,
        newWorkout.notes || null,
        now,
        now
      ]);

      // Create exercises for this workout
      for (const exercise of newWorkout.exercises) {
        await this.createExercise(exercise);
      }

      // Add to sync queue for cloud synchronization
      await this.addToSyncQueue('workouts', 'CREATE', newWorkout, newWorkout.id);

      console.log('Workout created successfully:', newWorkout.id);
      return newWorkout;
    } catch (error) {
      console.error('Error creating workout:', error);
      throw error;
    }
  }

    async getWorkoutsByUserId(userId: string, limit = 50): Promise<Workout[]> {
    try {
      if (!this.db) {
        throw new Error('Database not initialized');
      }

      const workouts = await this.db.getAllAsync<any>(
        'SELECT * FROM workouts WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
        [userId, limit]
      );

      const workoutsWithExercises: Workout[] = [];

      for (const workoutRow of workouts) {
        const exercises = await this.getExercisesByWorkoutId(workoutRow.id);
        
        workoutsWithExercises.push({
          id: workoutRow.id,
          userId: workoutRow.user_id,
          name: workoutRow.name,
          type: workoutRow.type as WorkoutType,
          duration: workoutRow.duration,
          exercises,
          caloriesBurned: workoutRow.calories_burned,
          averageHeartRate: workoutRow.average_heart_rate,
          location: workoutRow.location ? JSON.parse(workoutRow.location) : undefined,
          weather: workoutRow.weather ? JSON.parse(workoutRow.weather) : undefined,
          notes: workoutRow.notes,
          createdAt: new Date(workoutRow.created_at),
          updatedAt: new Date(workoutRow.updated_at),
        });
      }

      return workoutsWithExercises;
    } catch (error) {
      console.error('Error getting workouts by user ID:', error);
      throw error;
    }
  }

  async deleteWorkout(workoutId: string): Promise<void> {
    try {
      if (!this.db) {
        throw new Error('Database not initialized');
      }

      // Delete exercises first (foreign key constraint)
      await this.db.runAsync(
        'DELETE FROM exercises WHERE workout_id = ?',
        [workoutId]
      );

      // Delete workout
      await this.db.runAsync(
        'DELETE FROM workouts WHERE id = ?',
        [workoutId]
      );

      // Add to sync queue for cloud deletion
      await this.addToSyncQueue('workouts', 'DELETE', { id: workoutId }, workoutId);

      console.log('Workout deleted successfully');
    } catch (error) {
      console.error('Error deleting workout:', error);
      throw error;
    }
  }

  /**
   * Exercise operations
   */
  async createExercise(exercise: Exercise): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      await this.db.runAsync(`
        INSERT INTO exercises (
          id, workout_id, name, sets, reps, weight, duration, rest_time, notes, form_data, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        exercise.id,
        exercise.workoutId,
        exercise.name,
        exercise.sets,
        exercise.reps,
        exercise.weight || null,
        exercise.duration || null,
        exercise.restTime || null,
        exercise.notes || null,
        exercise.formData ? JSON.stringify(exercise.formData) : null,
        exercise.createdAt.toISOString()
      ]);
    } catch (error) {
      console.error('Error creating exercise:', error);
      throw error;
    }
  }

  async getExercisesByWorkoutId(workoutId: string): Promise<Exercise[]> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const exercises = await this.db.getAllAsync<{
        id: string;
        workout_id: string;
        name: string;
        sets: number;
        reps: number;
        weight: number | null;
        duration: number | null;
        rest_time: number | null;
        notes: string | null;
        form_data: string | null;
        created_at: string;
      }>('SELECT * FROM exercises WHERE workout_id = ? ORDER BY created_at ASC', [workoutId]);

      return exercises.map(exercise => ({
        id: exercise.id,
        workoutId: exercise.workout_id,
        name: exercise.name,
        sets: exercise.sets,
        reps: exercise.reps,
        weight: exercise.weight || undefined,
        duration: exercise.duration || undefined,
        restTime: exercise.rest_time || undefined,
        notes: exercise.notes || undefined,
        formData: exercise.form_data ? JSON.parse(exercise.form_data) : undefined,
        createdAt: new Date(exercise.created_at),
      }));
    } catch (error) {
      console.error('Error getting exercises:', error);
      throw error;
    }
  }

  /**
   * Settings operations
   */
  async saveSetting(userId: string, key: string, value: string): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const now = new Date().toISOString();
      await this.db.runAsync(`
        INSERT OR REPLACE INTO user_settings (user_id, setting_key, setting_value, updated_at)
        VALUES (?, ?, ?, ?)
      `, [userId, key, value, now]);
    } catch (error) {
      console.error('Error saving setting:', error);
      throw error;
    }
  }

  async getSetting(userId: string, key: string): Promise<string | null> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const result = await this.db.getFirstAsync<{ setting_value: string }>(
        'SELECT setting_value FROM user_settings WHERE user_id = ? AND setting_key = ?',
        [userId, key]
      );

      return result?.setting_value || null;
    } catch (error) {
      console.error('Error getting setting:', error);
      throw error;
    }
  }

  /**
   * Sync queue operations
   */
  /**
   * Add item to sync queue (public method)
   */
  async queueForSync(tableName: string, operation: 'CREATE' | 'UPDATE' | 'DELETE', data: any, recordId?: string): Promise<void> {
    return this.addToSyncQueue(tableName, operation, data, recordId);
  }

  private async addToSyncQueue(tableName: string, operation: 'CREATE' | 'UPDATE' | 'DELETE', data: any, recordId?: string): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      await this.db.runAsync(`
        INSERT INTO sync_queue (table_name, record_id, operation, data, created_at)
        VALUES (?, ?, ?, ?, ?)
      `, [tableName, recordId || '', operation, JSON.stringify(data), new Date().toISOString()]);
    } catch (error) {
      console.error('Error adding to sync queue:', error);
      // Don't throw error for sync queue failures
    }
  }

  async getPendingSyncItems(): Promise<Array<{
    id: number;
    tableName: string;
    recordId: string;
    operation: string;
    data: any;
    createdAt: Date;
  }>> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const items = await this.db.getAllAsync<{
        id: number;
        table_name: string;
        record_id: string;
        operation: string;
        data: string;
        created_at: string;
      }>('SELECT * FROM sync_queue ORDER BY created_at ASC');

      return items.map(item => ({
        id: item.id,
        tableName: item.table_name,
        recordId: item.record_id,
        operation: item.operation,
        data: JSON.parse(item.data),
        createdAt: new Date(item.created_at),
      }));
    } catch (error) {
      console.error('Error getting pending sync items:', error);
      throw error;
    }
  }

  async removeSyncItem(id: number): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      await this.db.runAsync('DELETE FROM sync_queue WHERE id = ?', [id]);
    } catch (error) {
      console.error('Error removing sync item:', error);
      throw error;
    }
  }

  /**
   * Statistics and analytics
   */
  async getWorkoutStats(userId: string, startDate: Date, endDate: Date): Promise<{
    totalWorkouts: number;
    totalDuration: number;
    totalCalories: number;
    workoutsByType: Record<WorkoutType, number>;
  }> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      const stats = await this.db.getFirstAsync<{
        total_workouts: number;
        total_duration: number;
        total_calories: number;
      }>(`
        SELECT 
          COUNT(*) as total_workouts,
          COALESCE(SUM(duration), 0) as total_duration,
          COALESCE(SUM(calories_burned), 0) as total_calories
        FROM workouts 
        WHERE user_id = ? AND created_at BETWEEN ? AND ?
      `, [userId, startDate.toISOString(), endDate.toISOString()]);

      const typeStats = await this.db.getAllAsync<{
        type: string;
        count: number;
      }>(`
        SELECT type, COUNT(*) as count
        FROM workouts 
        WHERE user_id = ? AND created_at BETWEEN ? AND ?
        GROUP BY type
      `, [userId, startDate.toISOString(), endDate.toISOString()]);

      const workoutsByType: Record<WorkoutType, number> = {
        [WorkoutType.STRENGTH]: 0,
        [WorkoutType.CARDIO]: 0,
        [WorkoutType.FLEXIBILITY]: 0,
        [WorkoutType.SPORTS]: 0,
        [WorkoutType.OTHER]: 0,
      };

      typeStats.forEach(stat => {
        if (stat.type in workoutsByType) {
          workoutsByType[stat.type as WorkoutType] = stat.count;
        }
      });

      return {
        totalWorkouts: stats?.total_workouts || 0,
        totalDuration: stats?.total_duration || 0,
        totalCalories: stats?.total_calories || 0,
        workoutsByType,
      };
    } catch (error) {
      console.error('Error getting workout stats:', error);
      throw error;
    }
  }

  /**
   * Database maintenance
   */
  async clearAllData(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized');
    }

    try {
      await this.db.execAsync('DELETE FROM exercises');
      await this.db.execAsync('DELETE FROM workouts');
      await this.db.execAsync('DELETE FROM user_settings');
      await this.db.execAsync('DELETE FROM sync_queue');
      await this.db.execAsync('DELETE FROM users');
      console.log('All data cleared successfully');
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
  }

  async close(): Promise<void> {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
      console.log('Database connection closed');
    }
  }
}

// Export singleton instance
export const databaseService = new DatabaseService();