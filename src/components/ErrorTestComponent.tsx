import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { firebaseService } from '../services/FirebaseService';
import { databaseService } from '../services/DatabaseService';

export const ErrorTestComponent: React.FC = () => {
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [testResult, setTestResult] = useState<string>('');

  const testUserCreation = async () => {
    try {
      setIsLoading(true);
      setTestResult('Testing user creation...');

      // Try to create the same user multiple times to trigger duplicate error
      const testUser = {
        id: 'test-user-duplicate',
        email: 'test@duplicate.com',
        displayName: 'Test User Duplicate',
      };

      // First creation - should succeed
      await databaseService.createUser(testUser);
      setTestResult('First user creation: Success ✅');

      // Second creation with same data - should handle gracefully
      await databaseService.createUser(testUser);
      setTestResult('Duplicate user creation handled gracefully ✅');

      // Third creation - should still work
      await databaseService.createUser(testUser);
      setTestResult('Multiple duplicate creations handled ✅');

      // Test completed successfully
      setTestResult('All user creation tests passed! No error messages should appear in console. ✅');

    } catch (error: any) {
      setTestResult(`Test failed: ${error.message}`);
      Alert.alert('Test Error', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>
        User Creation Error Test
      </Text>
      
      <Text style={[styles.description, { color: theme.textSecondary }]}>
        This test will attempt to create duplicate users to verify that the "finalizeAsync" 
        and UNIQUE constraint errors are properly handled and silenced.
      </Text>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: theme.primary }]}
        onPress={testUserCreation}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? 'Running Test...' : 'Test User Creation Error Handling'}
        </Text>
      </TouchableOpacity>

      {testResult ? (
        <View style={[styles.resultContainer, { backgroundColor: theme.surface }]}>
          <Text style={[styles.resultText, { color: theme.text }]}>
            {testResult}
          </Text>
        </View>
      ) : null}

      <Text style={[styles.instruction, { color: theme.textSecondary }]}>
        Watch the console/logs - you should NOT see any "Error creating user" or 
        "finalizeAsync" error messages when this test runs.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  resultContainer: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  resultText: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  instruction: {
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 20,
  },
});