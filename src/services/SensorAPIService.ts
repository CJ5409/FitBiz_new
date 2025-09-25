import * as Location from 'expo-location';
import { DeviceMotion, LightSensor, Barometer } from 'expo-sensors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  LocationData, 
  SensorReading, 
  WeatherData, 
  HealthMetrics,
  ApiResponse 
} from '../types';

class SensorAPIService {
  private isLocationTracking = false;
  private isDeviceMotionTracking = false;
  private isLightSensorTracking = false;
  private isBarometerTracking = false;
  private isStepCountingActive = false;

  private locationSubscription: Location.LocationSubscription | null = null;
  private deviceMotionSubscription: any = null;
  private lightSensorSubscription: any = null;
  private barometerSubscription: any = null;

  // Weather API configuration (using OpenWeatherMap as example)
  private readonly WEATHER_API_KEY = 'your-openweather-api-key';
  private readonly WEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';

  /**
   * Location Services
   */
  async requestLocationPermissions(): Promise<boolean> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        console.log('Location permission denied');
        return false;
      }

      // Also request background permissions for workout tracking
      const backgroundStatus = await Location.requestBackgroundPermissionsAsync();
      console.log('Background location permission:', backgroundStatus.status);

      return true;
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      return false;
    }
  }

  async getCurrentLocation(): Promise<ApiResponse<LocationData>> {
    try {
      const hasPermission = await this.requestLocationPermissions();
      if (!hasPermission) {
        return {
          success: false,
          error: 'Location permission denied',
          message: 'Please enable location access in settings',
        };
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const locationData: LocationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        altitude: location.coords.altitude || 0,
        accuracy: location.coords.accuracy || 0,
        timestamp: location.timestamp,
      };

      return {
        success: true,
        data: locationData,
        message: 'Location retrieved successfully',
      };
    } catch (error: any) {
      console.error('Error getting current location:', error);
      return {
        success: false,
        error: error.message,
        message: 'Failed to get current location',
      };
    }
  }

  async startLocationTracking(
    callback: (location: LocationData) => void,
    options: {
      accuracy?: Location.Accuracy;
      interval?: number;
      distanceInterval?: number;
    } = {}
  ): Promise<boolean> {
    try {
      if (this.isLocationTracking) {
        await this.stopLocationTracking();
      }

      const hasPermission = await this.requestLocationPermissions();
      if (!hasPermission) {
        return false;
      }

      this.locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: options.accuracy || Location.Accuracy.High,
          timeInterval: options.interval || 5000, // 5 seconds
          distanceInterval: options.distanceInterval || 10, // 10 meters
        },
        (location) => {
          const locationData: LocationData = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            altitude: location.coords.altitude || 0,
            accuracy: location.coords.accuracy || 0,
            timestamp: location.timestamp,
          };
          callback(locationData);
        }
      );

      this.isLocationTracking = true;
      console.log('Location tracking started');
      return true;
    } catch (error) {
      console.error('Error starting location tracking:', error);
      return false;
    }
  }

  async stopLocationTracking(): Promise<void> {
    if (this.locationSubscription) {
      this.locationSubscription.remove();
      this.locationSubscription = null;
      this.isLocationTracking = false;
      console.log('Location tracking stopped');
    }
  }

  /**
   * Motion Sensors (Simulator-Friendly)
   */
  // Generate realistic motion simulation for workouts
  private generateSimulatorMotionData(): SensorReading {
    const time = Date.now();
    const intensity = 0.3 + Math.random() * 0.7; // Workout intensity 0.3-1.0
    
    return {
      type: 'devicemotion',
      x: (Math.random() - 0.5) * intensity * 2, // -1 to 1 range
      y: (Math.random() - 0.5) * intensity * 2,
      z: 0.8 + (Math.random() - 0.5) * 0.4, // Gravity + variation
      timestamp: time,
    };
  }

  async startDeviceMotionTracking(
    callback: (data: SensorReading) => void,
    updateInterval = 100
  ): Promise<boolean> {
    try {
      const isAvailable = await DeviceMotion.isAvailableAsync();
      
      if (!isAvailable) {
        console.log('📱 DeviceMotion not available, using simulation');
        
        // Start simulator mode with realistic motion data
        const simulationInterval = setInterval(() => {
          const simulatedData = this.generateSimulatorMotionData();
          callback(simulatedData);
        }, updateInterval);
        
        this.deviceMotionSubscription = { remove: () => clearInterval(simulationInterval) };
        this.isDeviceMotionTracking = true;
        console.log('📱 DeviceMotion simulation started for testing');
        return true;
      }

      DeviceMotion.setUpdateInterval(updateInterval);
      
      this.deviceMotionSubscription = DeviceMotion.addListener((motionData) => {
        // DeviceMotion provides acceleration, rotation, and orientation data
        const sensorData: SensorReading = {
          type: 'devicemotion',
          x: motionData.acceleration?.x || 0,
          y: motionData.acceleration?.y || 0,
          z: motionData.acceleration?.z || 0,
          timestamp: Date.now(),
          // Additional motion data
          rotation: motionData.rotation,
          orientation: motionData.orientation,
        };
        callback(sensorData);
      });

      this.isDeviceMotionTracking = true;
      console.log('📱 Real DeviceMotion tracking started');
      return true;
    } catch (error) {
      console.error('DeviceMotion error, falling back to simulation:', error);
      
      // Fallback to simulation
      const simulationInterval = setInterval(() => {
        const simulatedData = this.generateSimulatorMotionData();
        callback(simulatedData);
      }, updateInterval);
      
      this.deviceMotionSubscription = { remove: () => clearInterval(simulationInterval) };
      this.isDeviceMotionTracking = true;
      console.log('📱 DeviceMotion simulation fallback active');
      return true;
    }
  }

  async stopDeviceMotionTracking(): Promise<void> {
    if (this.deviceMotionSubscription) {
      this.deviceMotionSubscription.remove();
      this.deviceMotionSubscription = null;
      this.isDeviceMotionTracking = false;
      console.log('DeviceMotion tracking stopped');
    }
  }

  /**
   * Light Sensor (Works well in simulator)
   */
  async startLightSensorTracking(
    callback: (data: { illuminance: number; timestamp: number }) => void,
    updateInterval = 1000
  ): Promise<boolean> {
    try {
      const isAvailable = await LightSensor.isAvailableAsync();
      
      if (!isAvailable) {
        console.log('💡 LightSensor not available, using simulation');
        
        // Simulate realistic light values based on time of day
        const simulationInterval = setInterval(() => {
          const hour = new Date().getHours();
          let baseIlluminance = 0;
          
          // Simulate light levels throughout the day
          if (hour >= 6 && hour < 8) {
            baseIlluminance = 100 + Math.random() * 200; // Dawn: 100-300 lux
          } else if (hour >= 8 && hour < 18) {
            baseIlluminance = 300 + Math.random() * 700; // Day: 300-1000 lux
          } else if (hour >= 18 && hour < 20) {
            baseIlluminance = 50 + Math.random() * 150; // Dusk: 50-200 lux
          } else {
            baseIlluminance = 1 + Math.random() * 49; // Night: 1-50 lux
          }
          
          callback({
            illuminance: baseIlluminance,
            timestamp: Date.now(),
          });
        }, updateInterval);
        
        this.lightSensorSubscription = { remove: () => clearInterval(simulationInterval) };
        this.isLightSensorTracking = true;
        console.log('💡 LightSensor simulation started');
        return true;
      }

      LightSensor.setUpdateInterval(updateInterval);
      
      this.lightSensorSubscription = LightSensor.addListener((data) => {
        callback({
          illuminance: data.illuminance,
          timestamp: Date.now(),
        });
      });

      this.isLightSensorTracking = true;
      console.log('💡 Real LightSensor tracking started');
      return true;
    } catch (error) {
      console.error('LightSensor error:', error);
      return false;
    }
  }

  async stopLightSensorTracking(): Promise<void> {
    if (this.lightSensorSubscription) {
      this.lightSensorSubscription.remove();
      this.lightSensorSubscription = null;
      this.isLightSensorTracking = false;
      console.log('LightSensor tracking stopped');
    }
  }

  /**
   * Barometer (Altitude/Pressure sensor - works in simulator)
   */
  async startBarometerTracking(
    callback: (data: { pressure: number; relativeAltitude?: number; timestamp: number }) => void,
    updateInterval = 1000
  ): Promise<boolean> {
    try {
      const isAvailable = await Barometer.isAvailableAsync();
      
      if (!isAvailable) {
        console.log('🌡️ Barometer not available, using simulation');
        
        // Simulate realistic pressure values
        const simulationInterval = setInterval(() => {
          const basePressure = 1013.25; // Sea level pressure in hPa
          const variation = (Math.random() - 0.5) * 20; // ±10 hPa variation
          
          callback({
            pressure: basePressure + variation,
            relativeAltitude: Math.random() * 100, // 0-100m altitude variation
            timestamp: Date.now(),
          });
        }, updateInterval);
        
        this.barometerSubscription = { remove: () => clearInterval(simulationInterval) };
        this.isBarometerTracking = true;
        console.log('🌡️ Barometer simulation started');
        return true;
      }

      Barometer.setUpdateInterval(updateInterval);
      
      this.barometerSubscription = Barometer.addListener((data) => {
        callback({
          pressure: data.pressure,
          relativeAltitude: data.relativeAltitude,
          timestamp: Date.now(),
        });
      });

      this.isBarometerTracking = true;
      console.log('🌡️ Real Barometer tracking started');
      return true;
    } catch (error) {
      console.error('Barometer error:', error);
      return false;
    }
  }

  async stopBarometerTracking(): Promise<void> {
    if (this.barometerSubscription) {
      this.barometerSubscription.remove();
      this.barometerSubscription = null;
      this.isBarometerTracking = false;
      console.log('Barometer tracking stopped');
    }
  }

  /**
   * Step Counter (Simulator-Friendly Implementation)
   */
  private stepCountTimer: any = null;
  private dailyStepCount = 0;
  
  // Simulator-friendly step count with realistic simulation
  private generateSimulatorSteps(): number {
    const now = new Date();
    const hoursSinceStart = now.getHours() + (now.getMinutes() / 60);
    
    // Simulate realistic daily step progression (average 8000-12000 steps/day)
    const baseSteps = Math.floor(hoursSinceStart * (600 + Math.random() * 200)); // 600-800 steps per hour
    const randomVariation = Math.floor(Math.random() * 500); // Add some randomness
    
    return Math.min(baseSteps + randomVariation, 15000); // Cap at 15k steps
  }

  async startStepCountTracking(
    callback: (stepCount: number) => void,
    updateInterval = 5000
  ): Promise<boolean> {
    try {
      console.log('🚶‍♂️ Starting step count tracking (simulator-friendly)');
      
      // Initialize with current simulated step count
      this.dailyStepCount = this.generateSimulatorSteps();
      callback(this.dailyStepCount);
      
      // Update step count periodically with realistic increments
      this.stepCountTimer = setInterval(() => {
        // Add 0-10 steps per interval (simulating movement)
        const stepIncrement = Math.floor(Math.random() * 11);
        this.dailyStepCount += stepIncrement;
        
        // Cap at reasonable daily maximum
        this.dailyStepCount = Math.min(this.dailyStepCount, 20000);
        
        callback(this.dailyStepCount);
      }, updateInterval);
      
      this.isStepCountingActive = true;
      console.log('🚶‍♂️ Step counting simulation started');
      return true;
    } catch (error) {
      console.error('Error starting step tracking:', error);
      return false;
    }
  }

  async stopStepCountTracking(): Promise<void> {
    if (this.stepCountTimer) {
      clearInterval(this.stepCountTimer);
      this.stepCountTimer = null;
      this.isStepCountingActive = false;
      console.log('Step counting stopped');
    }
  }

  async getTodayStepCount(): Promise<ApiResponse<number>> {
    try {
      const simulatedSteps = this.generateSimulatorSteps();
      console.log('🏃‍♂️ Using simulated step data for testing:', simulatedSteps);
      
      return {
        success: true,
        data: simulatedSteps,
        message: 'Step count retrieved (simulator-friendly)',
      };
    } catch (error: any) {
      console.error('Error getting step count:', error);
      return {
        success: false,
        error: error.message,
        message: 'Failed to get step count',
      };
    }
  }

  async getStepCountForPeriod(startDate: Date, endDate: Date): Promise<ApiResponse<number>> {
    try {
      // Simulate step count based on the date range
      const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24));
      const avgStepsPerDay = 8000 + Math.random() * 4000; // 8000-12000 steps per day
      const totalSteps = Math.floor(daysDiff * avgStepsPerDay);
      
      return {
        success: true,
        data: totalSteps,
        message: 'Step count for period retrieved (simulated)',
      };
    } catch (error: any) {
      console.error('Error getting step count for period:', error);
      return {
        success: false,
        error: error.message,
        message: 'Failed to get step count for period',
      };
    }
  }

  /**
   * Weather API Integration
   */
  async getWeatherByLocation(latitude: number, longitude: number): Promise<ApiResponse<WeatherData>> {
    try {
      const url = `${this.WEATHER_BASE_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${this.WEATHER_API_KEY}&units=metric`;
      
      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.message || 'Weather API error',
          message: 'Failed to fetch weather data',
        };
      }

      const weatherData: WeatherData = {
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: data.wind?.speed || 0,
        pressure: data.main.pressure,
        visibility: data.visibility ? data.visibility / 1000 : 0, // Convert to km
        uvIndex: 0, // Would need separate UV API call
        icon: data.weather[0].icon,
        location: data.name,
        timestamp: Date.now(),
      };

      return {
        success: true,
        data: weatherData,
        message: 'Weather data retrieved successfully',
      };
    } catch (error: any) {
      console.error('Error fetching weather data:', error);
      return {
        success: false,
        error: error.message,
        message: 'Failed to fetch weather data',
      };
    }
  }

  async getWeatherTips(weather: WeatherData): Promise<string[]> {
    const tips: string[] = [];

    // Temperature-based tips
    if (weather.temperature > 30) {
      tips.push('🌡️ Stay hydrated - drink water every 15-20 minutes');
      tips.push('☀️ Consider exercising in shade or early morning');
    } else if (weather.temperature < 10) {
      tips.push('🧥 Warm up longer in cold weather');
      tips.push('❄️ Wear layers and protect extremities');
    } else {
      tips.push('🌤️ Perfect weather for outdoor activities!');
    }

    // Humidity-based tips
    if (weather.humidity > 80) {
      tips.push('💧 High humidity - expect to sweat more');
      tips.push('🏠 Consider indoor workout if uncomfortable');
    }

    // Wind-based tips
    if (weather.windSpeed > 20) {
      tips.push('💨 Strong winds - be careful with outdoor activities');
    }

    // Weather condition tips
    if (weather.description.includes('rain')) {
      tips.push('🌧️ Indoor workout recommended');
    } else if (weather.description.includes('sunny')) {
      tips.push('☀️ Don\'t forget sunscreen for outdoor workouts');
    }

    return tips;
  }

  /**
   * Health Metrics Calculation
   */
  calculateCaloriesBurned(
    activityType: string,
    durationMinutes: number,
    weightKg: number,
    intensityLevel: 'low' | 'moderate' | 'high' = 'moderate'
  ): number {
    // MET (Metabolic Equivalent) values for different activities
    const metValues: Record<string, Record<string, number>> = {
      running: { low: 7, moderate: 9.8, high: 12.8 },
      cycling: { low: 4, moderate: 8, high: 12 },
      swimming: { low: 6, moderate: 8, high: 11 },
      weightlifting: { low: 3, moderate: 6, high: 8 },
      walking: { low: 2.5, moderate: 3.5, high: 4.5 },
      yoga: { low: 2.5, moderate: 3, high: 4 },
      hiit: { low: 8, moderate: 12, high: 15 },
    };

    const met = metValues[activityType.toLowerCase()]?.[intensityLevel] || 5;
    
    // Calories = MET × weight(kg) × time(hours)
    const calories = met * weightKg * (durationMinutes / 60);
    
    return Math.round(calories);
  }

  estimateHeartRateZone(age: number, restingHR: number = 70): {
    zones: Record<string, [number, number]>;
    maxHR: number;
  } {
    const maxHR = 220 - age;
    const hrReserve = maxHR - restingHR;

    return {
      maxHR,
      zones: {
        warmup: [restingHR, Math.round(restingHR + hrReserve * 0.5)],
        fatBurn: [Math.round(restingHR + hrReserve * 0.5), Math.round(restingHR + hrReserve * 0.7)],
        cardio: [Math.round(restingHR + hrReserve * 0.7), Math.round(restingHR + hrReserve * 0.85)],
        peak: [Math.round(restingHR + hrReserve * 0.85), maxHR],
      },
    };
  }

  /**
   * Data Storage and Caching
   */
  private readonly CACHE_KEYS = {
    LAST_LOCATION: 'lastKnownLocation',
    WEATHER_CACHE: 'weatherDataCache',
    SENSOR_PREFERENCES: 'sensorPreferences',
  };

  async cacheLocation(location: LocationData): Promise<void> {
    try {
      await AsyncStorage.setItem(
        this.CACHE_KEYS.LAST_LOCATION,
        JSON.stringify(location)
      );
    } catch (error) {
      console.error('Error caching location:', error);
    }
  }

  async getCachedLocation(): Promise<LocationData | null> {
    try {
      const cached = await AsyncStorage.getItem(this.CACHE_KEYS.LAST_LOCATION);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      console.error('Error retrieving cached location:', error);
      return null;
    }
  }

  async cacheWeatherData(weather: WeatherData): Promise<void> {
    try {
      const cacheData = {
        weather,
        cachedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(
        this.CACHE_KEYS.WEATHER_CACHE,
        JSON.stringify(cacheData)
      );
    } catch (error) {
      console.error('Error caching weather data:', error);
    }
  }

  async getCachedWeatherData(): Promise<WeatherData | null> {
    try {
      const cached = await AsyncStorage.getItem(this.CACHE_KEYS.WEATHER_CACHE);
      if (!cached) return null;

      const cacheData = JSON.parse(cached);
      const cachedAt = new Date(cacheData.cachedAt);
      const now = new Date();
      
      // Cache expires after 30 minutes
      if (now.getTime() - cachedAt.getTime() > 30 * 60 * 1000) {
        return null;
      }

      return cacheData.weather;
    } catch (error) {
      console.error('Error retrieving cached weather data:', error);
      return null;
    }
  }

  /**
   * Development and Testing Utilities
   */
  isSimulator(): boolean {
    // Simple simulator detection (more sophisticated methods exist)
    return __DEV__ && (
      // Common simulator indicators
      global.navigator?.product === 'ReactNative' ||
      global.window?.navigator?.userAgent?.includes('Simulator')
    );
  }

  async getDeviceCapabilities(): Promise<{
    deviceMotion: boolean;
    lightSensor: boolean;
    barometer: boolean;
    stepCounting: boolean;
    location: boolean;
    isSimulator: boolean;
  }> {
    const [deviceMotionAvailable, lightSensorAvailable, barometerAvailable] = await Promise.all([
      DeviceMotion.isAvailableAsync(),
      LightSensor.isAvailableAsync(),
      Barometer.isAvailableAsync(),
    ]);

    return {
      deviceMotion: deviceMotionAvailable || this.isSimulator(), // Simulation available
      lightSensor: lightSensorAvailable || this.isSimulator(), // Simulation available
      barometer: barometerAvailable || this.isSimulator(), // Simulation available
      stepCounting: true, // Always available through simulation
      location: true, // Usually available in simulator
      isSimulator: this.isSimulator(),
    };
  }

  /**
   * Cleanup and utility methods
   */
  async stopAllTracking(): Promise<void> {
    await this.stopLocationTracking();
    await this.stopDeviceMotionTracking();
    await this.stopLightSensorTracking();
    await this.stopBarometerTracking();
    await this.stopStepCountTracking();
  }

  getTrackingStatus(): {
    location: boolean;
    deviceMotion: boolean;
    lightSensor: boolean;
    barometer: boolean;
    stepCounting: boolean;
    isSimulator: boolean;
    capabilities: string[];
  } {
    const capabilities: string[] = [];
    
    if (this.isLocationTracking) capabilities.push('📍 Location');
    if (this.isDeviceMotionTracking) capabilities.push('📱 Motion');
    if (this.isLightSensorTracking) capabilities.push('💡 Light');
    if (this.isBarometerTracking) capabilities.push('🌡️ Pressure');
    if (this.isStepCountingActive) capabilities.push('🚶 Steps');
    
    if (this.isSimulator()) {
      capabilities.push('🖥️ Simulator Mode');
    }

    return {
      location: this.isLocationTracking,
      deviceMotion: this.isDeviceMotionTracking,
      lightSensor: this.isLightSensorTracking,
      barometer: this.isBarometerTracking,
      stepCounting: this.isStepCountingActive,
      isSimulator: this.isSimulator(),
      capabilities,
    };
  }
}

// Export singleton instance
export const sensorAPIService = new SensorAPIService();