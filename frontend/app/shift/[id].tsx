import React, { useEffect, useState } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { useShiftStore, Shift } from '../../store/shiftStore';

const DEPARTMENTS = ['Emergency', 'ICU', 'Pediatrics', 'Surgery', 'Oncology', 'Cardiology', 'Neurology', 'General Ward'];
const LOCATIONS = ['Building A', 'Building B', 'Building C', 'Main Hospital', 'Clinic 1', 'Clinic 2'];
const SHIFT_TYPES = ['day', 'night', 'swing'];
const STATUSES = ['scheduled', 'completed', 'cancelled'];

const getShiftTypeColor = (type: string) => {
  switch (type) {
    case 'day': return '#22C55E';
    case 'night': return '#8B5CF6';
    case 'swing': return '#F59E0B';
    default: return '#3B82F6';
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed': return '#22C55E';
    case 'cancelled': return '#EF4444';
    default: return '#3B82F6';
  }
};

export default function ShiftDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getShift, updateShift, deleteShift, loading } = useShiftStore();
  
  const [shift, setShift] = useState<Shift | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedShift, setEditedShift] = useState<Partial<Shift>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadShift();
  }, [id]);

  const loadShift = async () => {
    if (id) {
      const fetchedShift = await getShift(id);
      if (fetchedShift) {
        setShift(fetchedShift);
        setEditedShift(fetchedShift);
      }
    }
  };

  const handleSave = async () => {
    if (!id || !editedShift) return;
    
    setSaving(true);
    const success = await updateShift(id, editedShift);
    setSaving(false);
    
    if (success) {
      setShift({ ...shift, ...editedShift } as Shift);
      setIsEditing(false);
      Alert.alert('Success', 'Shift updated successfully');
    } else {
      Alert.alert('Error', 'Failed to update shift');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Shift',
      'Are you sure you want to delete this shift?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (id) {
              const success = await deleteShift(id);
              if (success) {
                router.back();
              } else {
                Alert.alert('Error', 'Failed to delete shift');
              }
            }
          },
        },
      ]
    );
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

  if (loading || !shift) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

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
          <Text style={styles.headerTitle}>Shift Details</Text>
          <TouchableOpacity 
            style={styles.deleteButton}
            onPress={handleDelete}
          >
            <Ionicons name="trash-outline" size={22} color="#EF4444" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView}>
          {/* Shift Card */}
          <View style={styles.shiftCard}>
            <View style={[
              styles.shiftTypeBanner,
              { backgroundColor: getShiftTypeColor(shift.shift_type) }
            ]}>
              <Ionicons 
                name={shift.shift_type === 'night' ? 'moon' : shift.shift_type === 'swing' ? 'swap-horizontal' : 'sunny'} 
                size={24} 
                color="#FFF" 
              />
              <Text style={styles.shiftTypeBannerText}>
                {shift.shift_type.toUpperCase()} SHIFT
              </Text>
            </View>
            
            <View style={styles.shiftInfo}>
              <View style={styles.dateTimeRow}>
                <Ionicons name="calendar" size={20} color="#60A5FA" />
                <Text style={styles.dateText}>
                  {format(parseISO(shift.date), 'EEEE, MMMM d, yyyy')}
                </Text>
              </View>
              
              <View style={styles.dateTimeRow}>
                <Ionicons name="time" size={20} color="#60A5FA" />
                <Text style={styles.timeText}>
                  {shift.start_time} - {shift.end_time}
                </Text>
              </View>
              
              <View style={[
                styles.statusBadge,
                { backgroundColor: `${getStatusColor(shift.status)}20` }
              ]}>
                <View style={[
                  styles.statusDot,
                  { backgroundColor: getStatusColor(shift.status) }
                ]} />
                <Text style={[
                  styles.statusText,
                  { color: getStatusColor(shift.status) }
                ]}>
                  {shift.status.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>

          {/* Edit Mode */}
          {isEditing ? (
            <View style={styles.editContainer}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Date</Text>
                <TextInput
                  style={styles.textInput}
                  value={editedShift.date}
                  onChangeText={(text) => setEditedShift({ ...editedShift, date: text })}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#64748B"
                />
              </View>

              <View style={styles.timeRow}>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>Start Time</Text>
                  <TextInput
                    style={styles.textInput}
                    value={editedShift.start_time}
                    onChangeText={(text) => setEditedShift({ ...editedShift, start_time: text })}
                    placeholder="HH:MM"
                    placeholderTextColor="#64748B"
                  />
                </View>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <Text style={styles.inputLabel}>End Time</Text>
                  <TextInput
                    style={styles.textInput}
                    value={editedShift.end_time}
                    onChangeText={(text) => setEditedShift({ ...editedShift, end_time: text })}
                    placeholder="HH:MM"
                    placeholderTextColor="#64748B"
                  />
                </View>
              </View>

              {renderPicker('Department', editedShift.department || '', DEPARTMENTS, 
                (val) => setEditedShift({ ...editedShift, department: val }))}
              
              {renderPicker('Location', editedShift.location || '', LOCATIONS,
                (val) => setEditedShift({ ...editedShift, location: val }))}
              
              {renderPicker('Shift Type', editedShift.shift_type || '', SHIFT_TYPES,
                (val) => setEditedShift({ ...editedShift, shift_type: val }))}
              
              {renderPicker('Status', editedShift.status || '', STATUSES,
                (val) => setEditedShift({ ...editedShift, status: val }))}

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Notes</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={editedShift.notes}
                  onChangeText={(text) => setEditedShift({ ...editedShift, notes: text })}
                  placeholder="Add notes about your shift..."
                  placeholderTextColor="#64748B"
                  multiline
                  numberOfLines={4}
                />
              </View>

              <View style={styles.editButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    setIsEditing(false);
                    setEditedShift(shift);
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text style={styles.saveButtonText}>Save Changes</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            /* View Mode */
            <View style={styles.detailsContainer}>
              <View style={styles.detailRow}>
                <View style={styles.detailIcon}>
                  <Ionicons name="business" size={20} color="#60A5FA" />
                </View>
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Department</Text>
                  <Text style={styles.detailValue}>{shift.department}</Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <View style={styles.detailIcon}>
                  <Ionicons name="location" size={20} color="#60A5FA" />
                </View>
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Location</Text>
                  <Text style={styles.detailValue}>{shift.location}</Text>
                </View>
              </View>

              {shift.notes ? (
                <View style={styles.detailRow}>
                  <View style={styles.detailIcon}>
                    <Ionicons name="document-text" size={20} color="#60A5FA" />
                  </View>
                  <View style={styles.detailContent}>
                    <Text style={styles.detailLabel}>Notes</Text>
                    <Text style={styles.detailValue}>{shift.notes}</Text>
                  </View>
                </View>
              ) : null}

              <TouchableOpacity
                style={styles.editButton}
                onPress={() => setIsEditing(true)}
              >
                <Ionicons name="create" size={20} color="#FFF" />
                <Text style={styles.editButtonText}>Edit Shift</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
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
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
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
  deleteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  shiftCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 24,
  },
  shiftTypeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  shiftTypeBannerText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  shiftInfo: {
    padding: 20,
    alignItems: 'center',
  },
  dateTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  dateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#E2E8F0',
  },
  timeText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    marginTop: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
  },
  detailsContainer: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 20,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  detailIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  detailContent: {
    flex: 1,
    justifyContent: 'center',
  },
  detailLabel: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E2E8F0',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
    gap: 8,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  editContainer: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#E2E8F0',
    borderWidth: 1,
    borderColor: '#334155',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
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
  },
  optionButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#0F172A',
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
  editButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#0F172A',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#94A3B8',
  },
  saveButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#22C55E',
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
