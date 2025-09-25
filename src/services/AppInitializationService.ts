import { databaseService } from './DatabaseService';

class AppInitializationService {
  private isInitialized = false;
  private initializationPromise: Promise<void> | null = null;

  async initialize(): Promise<void> {
    // Return existing promise if initialization is already in progress
    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    if (this.isInitialized) {
      return;
    }

    this.initializationPromise = this.performInitialization();
    return this.initializationPromise;
  }

  private async performInitialization(): Promise<void> {
    try {
      console.log('🚀 Starting app initialization...');
      
      // Initialize database first
      await databaseService.initializeDatabase();
      console.log('✅ Database initialized');

      // Firebase service initializes automatically when imported
      console.log('✅ Firebase service ready');

      this.isInitialized = true;
      console.log('🎉 App initialization complete');
    } catch (error) {
      console.error('❌ App initialization failed:', error);
      this.initializationPromise = null; // Reset so it can be retried
      throw error;
    }
  }

  getInitializationStatus(): boolean {
    return this.isInitialized;
  }

  async waitForInitialization(): Promise<void> {
    if (this.initializationPromise) {
      await this.initializationPromise;
    }
  }
}

export const appInitializationService = new AppInitializationService();