import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { useShiftStore } from '../store/shiftStore';

const DEPARTMENTS = ['Emergency', 'ICU', 'Pediatrics', 'Surgery', 'Oncology', 'Cardiology', 'Neurology', 'General Ward'];
const LOCATIONS = ['Building A', 'Building B', 'Building C', 'Main Hospital', 'Clinic 1', 'Clinic 2'];
const SHIFT_TYPES = ['day', 'night', 'swing'];

const getShiftTypeColor = (type: string) => {
  switch (type) {
    case 'day': return '#22C55E';
    case 'night': return '#8B5CF6';
    case 'swing': return '#F59E0B';
    default: return '#3B82F6';
  }
};

const getShiftTypeIcon = (type: string) => {
  switch (type) {
    case 'day': return 'sunny';
    case 'night': return 'moon';
    case 'swing': return 'swap-horizontal';
    default: return 'time';
  }
};

export default function AddShiftScreen() {
  const router = useRouter();
  const { createShift } = useShiftStore();
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    start_time: '07:00',
    end_time: '19:00',
    department: '',
    location: '',
    shift_type: 'day',
    notes: '',
  });

  const handleSubmit = async () => {
    // Validation
    if (!formData.department) {
      Alert.alert('Missing Information', 'Please select a department');
      return;
    }
    if (!formData.location) {
      Alert.alert('Missing Information', 'Please select a location');
      return;
    }

    setSaving(true);
    const success = await createShift({
      ...formData,
      status: 'scheduled',
    });
    setSaving(false);

    if (success) {
      Alert.alert('Success', 'Shift added successfully', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } else {
      Alert.alert('Error', 'Failed to add shift. Please try again.');
    }
  };

  const renderPicker = (label: string, value: string, options: string[], onChange: (val: string) => void) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionsScroll}>
        <View style={styles.optionsContainer}>
          {options.map(option => (
            <TouchableOpacity
              key={option}
              style={[
                styles.optionButton,
                value === option && styles.optionButtonActive,
              ]}
              onPress={() => onChange(option)}
            >
              <Text style={[
                styles.optionText,
                value === option && styles.optionTextActive,
              ]}>
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="close" size={24} color="#E2E8F0" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Shift</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Shift Type Selection */}
          <View style={styles.shiftTypeSection}>
            <Text style={styles.sectionTitle}>Shift Type</Text>
            <View style={styles.shiftTypeContainer}>
              {SHIFT_TYPES.map(type => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.shiftTypeCard,
                    formData.shift_type === type && styles.shiftTypeCardActive,
                    { borderColor: formData.shift_type === type ? getShiftTypeColor(type) : '#334155' }
                  ]}
                  onPress={() => setFormData({ ...formData, shift_type: type })}
                >
                  <View style={[
                    styles.shiftTypeIcon,
                    { backgroundColor: `${getShiftTypeColor(type)}20` }
                  ]}>
                    <Ionicons 
                      name={getShiftTypeIcon(type) as any} 
                      size={24} 
                      color={getShiftTypeColor(type)} 
                    />
                  </View>
                  <Text style={[
                    styles.shiftTypeText,
                    formData.shift_type === type && { color: getShiftTypeColor(type) }
                  ]}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Date & Time */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Date & Time</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Date</Text>
              <View style={styles.inputWithIcon}>
                <Ionicons name="calendar" size={20} color="#60A5FA" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  value={formData.date}
                  onChangeText={(text) => setFormData({ ...formData, date: text })}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#64748B"
                />
              </View>
            </View>

            <View style={styles.timeRow}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Start Time</Text>
                <View style={styles.inputWithIcon}>
                  <Ionicons name="time" size={20} color="#60A5FA" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    value={formData.start_time}
                    onChangeText={(text) => setFormData({ ...formData, start_time: text })}
                    placeholder="HH:MM"
                    placeholderTextColor="#64748B"
                  />
                </View>
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>End Time</Text>
                <View style={styles.inputWithIcon}>
                  <Ionicons name="time" size={20} color="#60A5FA" style={styles.inputIcon} />
                  <TextInput
                    style={styles.textInput}
                    value={formData.end_time}
                    onChangeText={(text) => setFormData({ ...formData, end_time: text })}
                    placeholder="HH:MM"
                    placeholderTextColor="#64748B"
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Department & Location */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Assignment</Text>
            
            {renderPicker('Department *', formData.department, DEPARTMENTS, 
              (val) => setFormData({ ...formData, department: val }))}
            
            {renderPicker('Location *', formData.location, LOCATIONS,
              (val) => setFormData({ ...formData, location: val }))}
          </View>

          {/* Notes */}
          <View style={styles.formSection}>
            <Text style={styles.sectionTitle}>Additional Info</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Notes (Optional)</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={formData.notes}
                onChangeText={(text) => setFormData({ ...formData, notes: text })}
                placeholder="Add any notes about your shift..."
                placeholderTextColor="#64748B"
                multiline
                numberOfLines={4}
              />
            </View>
          </View>
        </ScrollView>

        {/* Submit Button */}
        <View style={styles.submitContainer}>
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <>
                <Ionicons name="add-circle" size={22} color="#FFF" />
                <Text style={styles.submitButtonText}>Add Shift</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 44,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#60A5FA',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  shiftTypeSection: {
    marginBottom: 24,
  },
  shiftTypeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  shiftTypeCard: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
  },
  shiftTypeCardActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  shiftTypeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  shiftTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
  },
  formSection: {
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 8,
  },
  inputWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  inputIcon: {
    paddingLeft: 16,
  },
  textInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    color: '#E2E8F0',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  timeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  optionsScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  optionsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 20,
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
  },
  optionButtonActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  optionText: {
    fontSize: 14,
    color: '#94A3B8',
  },
  optionTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  submitContainer: {
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 36 : 20,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 18,
    borderRadius: 16,
    gap: 8,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  submitButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
