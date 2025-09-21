import * as Location from 'expo-location';
import { Accelerometer, Gyroscope, Magnetometer, Pedometer } from 'expo-sensors';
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
  private isAccelerometerTracking = false;
  private isGyroscopeTracking = false;
  private isMagnetometerTracking = false;
  private isPedometerTracking = false;

  private locationSubscription: Location.LocationSubscription | null = null;
  private accelerometerSubscription: any = null;
  private gyroscopeSubscription: any = null;
  private magnetometerSubscription: any = null;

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
   * Motion Sensors
   */
  async startAccelerometerTracking(
    callback: (data: SensorReading) => void,
    updateInterval = 100
  ): Promise<boolean> {
    try {
      const { status } = await Accelerometer.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log('Accelerometer permission denied');
        return false;
      }

      Accelerometer.setUpdateInterval(updateInterval);
      
      this.accelerometerSubscription = Accelerometer.addListener((accelerometerData) => {
        const sensorData: SensorReading = {
          type: 'accelerometer',
          x: accelerometerData.x,
          y: accelerometerData.y,
          z: accelerometerData.z,
          timestamp: Date.now(),
        };
        callback(sensorData);
      });

      this.isAccelerometerTracking = true;
      console.log('Accelerometer tracking started');
      return true;
    } catch (error) {
      console.error('Error starting accelerometer tracking:', error);
      return false;
    }
  }

  async stopAccelerometerTracking(): Promise<void> {
    if (this.accelerometerSubscription) {
      this.accelerometerSubscription.remove();
      this.accelerometerSubscription = null;
      this.isAccelerometerTracking = false;
      console.log('Accelerometer tracking stopped');
    }
  }

  async startGyroscopeTracking(
    callback: (data: SensorReading) => void,
    updateInterval = 100
  ): Promise<boolean> {
    try {
      const { status } = await Gyroscope.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log('Gyroscope permission denied');
        return false;
      }

      Gyroscope.setUpdateInterval(updateInterval);
      
      this.gyroscopeSubscription = Gyroscope.addListener((gyroscopeData) => {
        const sensorData: SensorReading = {
          type: 'gyroscope',
          x: gyroscopeData.x,
          y: gyroscopeData.y,
          z: gyroscopeData.z,
          timestamp: Date.now(),
        };
        callback(sensorData);
      });

      this.isGyroscopeTracking = true;
      console.log('Gyroscope tracking started');
      return true;
    } catch (error) {
      console.error('Error starting gyroscope tracking:', error);
      return false;
    }
  }

  async stopGyroscopeTracking(): Promise<void> {
    if (this.gyroscopeSubscription) {
      this.gyroscopeSubscription.remove();
      this.gyroscopeSubscription = null;
      this.isGyroscopeTracking = false;
      console.log('Gyroscope tracking stopped');
    }
  }

  /**
   * Pedometer (Step Counter)
   */
  async isPedometerAvailable(): Promise<boolean> {
    return await Pedometer.isAvailableAsync();
  }

  async getTodayStepCount(): Promise<ApiResponse<number>> {
    try {
      const isAvailable = await this.isPedometerAvailable();
      if (!isAvailable) {
        return {
          success: false,
          error: 'Pedometer not available',
          message: 'Step counting is not supported on this device',
        };
      }

      const end = new Date();
      const start = new Date();
      start.setHours(0, 0, 0, 0); // Start of today

      const result = await Pedometer.getStepCountAsync(start, end);
      
      return {
        success: true,
        data: result.steps,
        message: 'Step count retrieved successfully',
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
      const isAvailable = await this.isPedometerAvailable();
      if (!isAvailable) {
        return {
          success: false,
          error: 'Pedometer not available',
          message: 'Step counting is not supported on this device',
        };
      }

      const result = await Pedometer.getStepCountAsync(startDate, endDate);
      
      return {
        success: true,
        data: result.steps,
        message: 'Step count retrieved successfully',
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
   * Cleanup and utility methods
   */
  async stopAllTracking(): Promise<void> {
    await this.stopLocationTracking();
    await this.stopAccelerometerTracking();
    await this.stopGyroscopeTracking();
  }

  getTrackingStatus(): {
    location: boolean;
    accelerometer: boolean;
    gyroscope: boolean;
    magnetometer: boolean;
    pedometer: boolean;
  } {
    return {
      location: this.isLocationTracking,
      accelerometer: this.isAccelerometerTracking,
      gyroscope: this.isGyroscopeTracking,
      magnetometer: this.isMagnetometerTracking,
      pedometer: this.isPedometerTracking,
    };
  }
}

// Export singleton instance
export const sensorAPIService = new SensorAPIService();