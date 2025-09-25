import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { sensorAPIService } from '../services/SensorAPIService';
import { SensorReading } from '../types';

interface SensorTestProps {}

export const SensorTest: React.FC<SensorTestProps> = () => {
  const [isTracking, setIsTracking] = useState(false);
  const [deviceMotionData, setDeviceMotionData] = useState<SensorReading | null>(null);
  const [lightData, setLightData] = useState<{ illuminance: number; timestamp: number } | null>(null);
  const [barometerData, setBarometerData] = useState<{ pressure: number; relativeAltitude?: number; timestamp: number } | null>(null);
  const [stepCount, setStepCount] = useState<number>(0);
  const [capabilities, setCapabilities] = useState<any>(null);

  useEffect(() => {
    checkCapabilities();
  }, []);

  const checkCapabilities = async () => {
    const caps = await sensorAPIService.getDeviceCapabilities();
    setCapabilities(caps);
  };

  const startSensorTesting = async () => {
    try {
      setIsTracking(true);

      // Start DeviceMotion tracking
      await sensorAPIService.startDeviceMotionTracking((data) => {
        setDeviceMotionData(data);
      }, 500);

      // Start LightSensor tracking
      await sensorAPIService.startLightSensorTracking((data) => {
        setLightData(data);
      }, 2000);

      // Start Barometer tracking
      await sensorAPIService.startBarometerTracking((data) => {
        setBarometerData(data);
      }, 3000);

      // Start Step counting
      await sensorAPIService.startStepCountTracking((count) => {
        setStepCount(count);
      }, 2000);

      console.log('✅ All sensor testing started');
    } catch (error) {
      console.error('❌ Error starting sensor testing:', error);
    }
  };

  const stopSensorTesting = async () => {
    try {
      await sensorAPIService.stopAllTracking();
      setIsTracking(false);
      setDeviceMotionData(null);
      setLightData(null);
      setBarometerData(null);
      console.log('🛑 All sensor testing stopped');
    } catch (error) {
      console.error('❌ Error stopping sensor testing:', error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🧪 Simulator-Friendly Sensor Test</Text>
      
      {/* Device Capabilities */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📱 Device Capabilities</Text>
        {capabilities && (
          <>
            <Text style={styles.dataText}>Simulator: {capabilities.isSimulator ? '✅ Yes' : '❌ No'}</Text>
            <Text style={styles.dataText}>DeviceMotion: {capabilities.deviceMotion ? '✅' : '❌'}</Text>
            <Text style={styles.dataText}>LightSensor: {capabilities.lightSensor ? '✅' : '❌'}</Text>
            <Text style={styles.dataText}>Barometer: {capabilities.barometer ? '✅' : '❌'}</Text>
            <Text style={styles.dataText}>Step Counting: {capabilities.stepCounting ? '✅' : '❌'}</Text>
          </>
        )}
      </View>

      {/* Control Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, isTracking ? styles.stopButton : styles.startButton]}
          onPress={isTracking ? stopSensorTesting : startSensorTesting}
        >
          <Text style={styles.buttonText}>
            {isTracking ? '🛑 Stop Testing' : '▶️ Start Testing'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* DeviceMotion Data */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📱 DeviceMotion</Text>
        {deviceMotionData ? (
          <>
            <Text style={styles.dataText}>X: {deviceMotionData.x.toFixed(3)}</Text>
            <Text style={styles.dataText}>Y: {deviceMotionData.y.toFixed(3)}</Text>
            <Text style={styles.dataText}>Z: {deviceMotionData.z.toFixed(3)}</Text>
            <Text style={styles.dataText}>Updated: {new Date(deviceMotionData.timestamp).toLocaleTimeString()}</Text>
          </>
        ) : (
          <Text style={styles.noDataText}>No motion data</Text>
        )}
      </View>

      {/* Light Sensor Data */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💡 Light Sensor</Text>
        {lightData ? (
          <>
            <Text style={styles.dataText}>Illuminance: {lightData.illuminance.toFixed(1)} lux</Text>
            <Text style={styles.dataText}>Updated: {new Date(lightData.timestamp).toLocaleTimeString()}</Text>
          </>
        ) : (
          <Text style={styles.noDataText}>No light data</Text>
        )}
      </View>

      {/* Barometer Data */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🌡️ Barometer</Text>
        {barometerData ? (
          <>
            <Text style={styles.dataText}>Pressure: {barometerData.pressure.toFixed(2)} hPa</Text>
            {barometerData.relativeAltitude && (
              <Text style={styles.dataText}>Altitude: {barometerData.relativeAltitude.toFixed(1)} m</Text>
            )}
            <Text style={styles.dataText}>Updated: {new Date(barometerData.timestamp).toLocaleTimeString()}</Text>
          </>
        ) : (
          <Text style={styles.noDataText}>No pressure data</Text>
        )}
      </View>

      {/* Step Counter */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🚶‍♂️ Step Counter</Text>
        <Text style={styles.stepCount}>{stepCount.toLocaleString()}</Text>
        <Text style={styles.dataText}>Steps today (simulated)</Text>
      </View>

      {/* Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Status</Text>
        <Text style={styles.dataText}>
          Tracking: {isTracking ? '🟢 Active' : '🔴 Inactive'}
        </Text>
        {isTracking && (
          <Text style={styles.infoText}>
            💡 All sensors are working with simulator-friendly implementations!
            This provides realistic data for development and testing.
          </Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  section: {
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  dataText: {
    fontSize: 16,
    marginBottom: 4,
    color: '#555',
    fontFamily: 'monospace',
  },
  noDataText: {
    fontSize: 16,
    color: '#999',
    fontStyle: 'italic',
  },
  stepCount: {
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#007AFF',
    marginVertical: 8,
  },
  buttonContainer: {
    marginBottom: 16,
  },
  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#f44336',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 8,
    lineHeight: 20,
  },
});