import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { Exercise } from '../types';

const { width, height } = Dimensions.get('window');

interface ExerciseManagementModalProps {
  visible: boolean;
  onClose: () => void;
  onAddExercise: (exercise: Omit<Exercise, 'id' | 'workoutId' | 'createdAt'>) => void;
  onUpdateExercise?: (exerciseId: string, updates: Partial<Exercise>) => void;
  onRemoveExercise?: (exerciseId: string) => void;
  exercises: Exercise[];
  editingExercise?: Exercise | null;
}

const ExerciseManagementModal: React.FC<ExerciseManagementModalProps> = ({
  visible,
  onClose,
  onAddExercise,
  onUpdateExercise,
  onRemoveExercise,
  exercises,
  editingExercise,
}) => {
  const { theme } = useTheme();
  
  const [exerciseForm, setExerciseForm] = useState({
    name: editingExercise?.name || '',
    sets: editingExercise?.sets || 1,
    reps: editingExercise?.reps || 1,
    weight: editingExercise?.weight || 0,
    duration: editingExercise?.duration || 0,
    restTime: editingExercise?.restTime || 60,
    notes: editingExercise?.notes || '',
  });

  const [activeTab, setActiveTab] = useState<'add' | 'manage'>('add');

  const resetForm = () => {
    setExerciseForm({
      name: '',
      sets: 1,
      reps: 1,
      weight: 0,
      duration: 0,
      restTime: 60,
      notes: '',
    });
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = () => {
    if (!exerciseForm.name.trim()) {
      Alert.alert('Error', 'Please enter an exercise name.');
      return;
    }

    if (exerciseForm.sets < 1 || exerciseForm.reps < 1) {
      Alert.alert('Error', 'Sets and reps must be at least 1.');
      return;
    }

    const exerciseData = {
      name: exerciseForm.name.trim(),
      sets: exerciseForm.sets,
      reps: exerciseForm.reps,
      weight: exerciseForm.weight > 0 ? exerciseForm.weight : undefined,
      duration: exerciseForm.duration > 0 ? exerciseForm.duration : undefined,
      restTime: exerciseForm.restTime,
      notes: exerciseForm.notes.trim() || undefined,
    };

    if (editingExercise && onUpdateExercise) {
      onUpdateExercise(editingExercise.id, exerciseData);
    } else {
      onAddExercise(exerciseData);
    }

    resetForm();
    Alert.alert('Success', editingExercise ? 'Exercise updated!' : 'Exercise added!');
  };

  const handleRemoveExercise = (exerciseId: string, exerciseName: string) => {
    Alert.alert(
      'Remove Exercise',
      `Are you sure you want to remove "${exerciseName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            onRemoveExercise?.(exerciseId);
            Alert.alert('Success', 'Exercise removed!');
          },
        },
      ]
    );
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Predefined exercise templates
  const exerciseTemplates = [
    { name: 'Push-ups', sets: 3, reps: 15, weight: 0 },
    { name: 'Squats', sets: 3, reps: 20, weight: 0 },
    { name: 'Bench Press', sets: 3, reps: 10, weight: 80 },
    { name: 'Deadlift', sets: 3, reps: 8, weight: 100 },
    { name: 'Pull-ups', sets: 3, reps: 8, weight: 0 },
    { name: 'Plank', sets: 3, reps: 1, duration: 60 },
  ];

  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modal: {
      backgroundColor: theme.surface,
      borderRadius: 20,
      width: width * 0.9,
      maxHeight: height * 0.8,
      padding: 0,
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 10,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    title: {
      fontSize: 20,
      fontWeight: 'bold',
      color: theme.text,
    },
    closeButton: {
      padding: 8,
    },
    tabContainer: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    tab: {
      flex: 1,
      paddingVertical: 16,
      alignItems: 'center',
    },
    activeTab: {
      borderBottomWidth: 2,
      borderBottomColor: theme.primary,
    },
    tabText: {
      fontSize: 16,
      color: theme.textSecondary,
    },
    activeTabText: {
      color: theme.primary,
      fontWeight: '600',
    },
    content: {
      flex: 1,
    },
    scrollContent: {
      padding: 20,
    },
    inputGroup: {
      marginBottom: 20,
    },
    label: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.text,
      marginBottom: 8,
    },
    input: {
      backgroundColor: theme.card,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      color: theme.text,
      borderWidth: 1,
      borderColor: theme.border,
    },
    numberInputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    numberInput: {
      flex: 1,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      color: theme.text,
      textAlign: 'center',
    },
    numberButton: {
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    row: {
      flexDirection: 'row',
      gap: 12,
    },
    halfWidth: {
      flex: 1,
    },
    templateContainer: {
      marginBottom: 20,
    },
    templateGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    templateButton: {
      backgroundColor: theme.card,
      borderRadius: 8,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.border,
      minWidth: (width * 0.9 - 80) / 2,
    },
    templateText: {
      fontSize: 14,
      color: theme.text,
      textAlign: 'center',
    },
    exerciseList: {
      gap: 12,
    },
    exerciseItem: {
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    exerciseHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    exerciseName: {
      fontSize: 16,
      fontWeight: '600',
      color: theme.text,
      flex: 1,
    },
    exerciseActions: {
      flexDirection: 'row',
      gap: 8,
    },
    actionButton: {
      padding: 8,
    },
    exerciseDetails: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
    },
    detailItem: {
      alignItems: 'center',
    },
    detailValue: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.primary,
    },
    detailLabel: {
      fontSize: 12,
      color: theme.textSecondary,
    },
    submitButton: {
      backgroundColor: theme.primary,
      borderRadius: 12,
      paddingVertical: 16,
      alignItems: 'center',
      margin: 20,
    },
    submitButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 40,
    },
    emptyText: {
      fontSize: 16,
      color: theme.textSecondary,
      marginTop: 12,
    },
  });

  const NumberInput: React.FC<{
    value: number;
    onChangeValue: (value: number) => void;
    min?: number;
    max?: number;
  }> = ({ value, onChangeValue, min = 0, max = 999 }) => (
    <View style={styles.numberInputContainer}>
      <TouchableOpacity
        style={styles.numberButton}
        onPress={() => onChangeValue(Math.max(min, value - 1))}
      >
        <Ionicons name="remove" size={20} color={theme.primary} />
      </TouchableOpacity>
      <TextInput
        style={styles.numberInput}
        value={value.toString()}
        onChangeText={(text) => {
          const num = parseInt(text) || 0;
          onChangeValue(Math.min(max, Math.max(min, num)));
        }}
        keyboardType="numeric"
        selectTextOnFocus
      />
      <TouchableOpacity
        style={styles.numberButton}
        onPress={() => onChangeValue(Math.min(max, value + 1))}
      >
        <Ionicons name="add" size={20} color={theme.primary} />
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Exercise Management</Text>
            <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
              <Ionicons name="close" size={24} color={theme.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'add' && styles.activeTab]}
              onPress={() => setActiveTab('add')}
            >
              <Text style={[styles.tabText, activeTab === 'add' && styles.activeTabText]}>
                Add Exercise
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, activeTab === 'manage' && styles.activeTab]}
              onPress={() => setActiveTab('manage')}
            >
              <Text style={[styles.tabText, activeTab === 'manage' && styles.activeTabText]}>
                Manage ({exercises.length})
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
              {activeTab === 'add' ? (
                <>
                  {/* Exercise Templates */}
                  <View style={styles.templateContainer}>
                    <Text style={styles.label}>Quick Templates</Text>
                    <View style={styles.templateGrid}>
                      {exerciseTemplates.map((template, index) => (
                        <TouchableOpacity
                          key={index}
                          style={styles.templateButton}
                          onPress={() => setExerciseForm({ ...exerciseForm, ...template })}
                        >
                          <Text style={styles.templateText}>{template.name}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  {/* Exercise Form */}
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Exercise Name</Text>
                    <TextInput
                      style={styles.input}
                      value={exerciseForm.name}
                      onChangeText={(text) => setExerciseForm({ ...exerciseForm, name: text })}
                      placeholder="Enter exercise name"
                      placeholderTextColor={theme.textSecondary}
                    />
                  </View>

                  <View style={styles.row}>
                    <View style={[styles.inputGroup, styles.halfWidth]}>
                      <Text style={styles.label}>Sets</Text>
                      <NumberInput
                        value={exerciseForm.sets}
                        onChangeValue={(sets) => setExerciseForm({ ...exerciseForm, sets })}
                        min={1}
                      />
                    </View>

                    <View style={[styles.inputGroup, styles.halfWidth]}>
                      <Text style={styles.label}>Reps</Text>
                      <NumberInput
                        value={exerciseForm.reps}
                        onChangeValue={(reps) => setExerciseForm({ ...exerciseForm, reps })}
                        min={1}
                      />
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={[styles.inputGroup, styles.halfWidth]}>
                      <Text style={styles.label}>Weight (kg)</Text>
                      <NumberInput
                        value={exerciseForm.weight}
                        onChangeValue={(weight) => setExerciseForm({ ...exerciseForm, weight })}
                        min={0}
                        max={500}
                      />
                    </View>

                    <View style={[styles.inputGroup, styles.halfWidth]}>
                      <Text style={styles.label}>Rest Time (sec)</Text>
                      <NumberInput
                        value={exerciseForm.restTime}
                        onChangeValue={(restTime) => setExerciseForm({ ...exerciseForm, restTime })}
                        min={0}
                        max={600}
                      />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Duration (seconds) - Optional</Text>
                    <NumberInput
                      value={exerciseForm.duration}
                      onChangeValue={(duration) => setExerciseForm({ ...exerciseForm, duration })}
                      min={0}
                      max={3600}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Notes (Optional)</Text>
                    <TextInput
                      style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
                      value={exerciseForm.notes}
                      onChangeText={(text) => setExerciseForm({ ...exerciseForm, notes: text })}
                      placeholder="Add any notes about this exercise"
                      placeholderTextColor={theme.textSecondary}
                      multiline
                    />
                  </View>
                </>
              ) : (
                <>
                  {/* Exercise List */}
                  {exercises.length > 0 ? (
                    <View style={styles.exerciseList}>
                      {exercises.map((exercise) => (
                        <View key={exercise.id} style={styles.exerciseItem}>
                          <View style={styles.exerciseHeader}>
                            <Text style={styles.exerciseName}>{exercise.name}</Text>
                            <View style={styles.exerciseActions}>
                              <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => handleRemoveExercise(exercise.id, exercise.name)}
                              >
                                <Ionicons name="trash" size={20} color={theme.error} />
                              </TouchableOpacity>
                            </View>
                          </View>
                          <View style={styles.exerciseDetails}>
                            <View style={styles.detailItem}>
                              <Text style={styles.detailValue}>{exercise.sets}</Text>
                              <Text style={styles.detailLabel}>Sets</Text>
                            </View>
                            <View style={styles.detailItem}>
                              <Text style={styles.detailValue}>{exercise.reps}</Text>
                              <Text style={styles.detailLabel}>Reps</Text>
                            </View>
                            {exercise.weight && (
                              <View style={styles.detailItem}>
                                <Text style={styles.detailValue}>{exercise.weight}kg</Text>
                                <Text style={styles.detailLabel}>Weight</Text>
                              </View>
                            )}
                            {exercise.duration && (
                              <View style={styles.detailItem}>
                                <Text style={styles.detailValue}>{formatDuration(exercise.duration)}</Text>
                                <Text style={styles.detailLabel}>Duration</Text>
                              </View>
                            )}
                            <View style={styles.detailItem}>
                              <Text style={styles.detailValue}>{exercise.restTime}s</Text>
                              <Text style={styles.detailLabel}>Rest</Text>
                            </View>
                          </View>
                          {exercise.notes && (
                            <Text style={{ marginTop: 8, color: theme.textSecondary, fontSize: 14 }}>
                              {exercise.notes}
                            </Text>
                          )}
                        </View>
                      ))}
                    </View>
                  ) : (
                    <View style={styles.emptyState}>
                      <Ionicons name="fitness" size={48} color={theme.textSecondary} />
                      <Text style={styles.emptyText}>No exercises added yet</Text>
                    </View>
                  )}
                </>
              )}
            </ScrollView>

            {activeTab === 'add' && (
              <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
                <Text style={styles.submitButtonText}>
                  {editingExercise ? 'Update Exercise' : 'Add Exercise'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ExerciseManagementModal;