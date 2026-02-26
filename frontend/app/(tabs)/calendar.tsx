import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay } from 'date-fns';
import { useShiftStore } from '../../store/shiftStore';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const getShiftTypeColor = (type: string) => {
  switch (type) {
    case 'day': return '#22C55E';
    case 'night': return '#8B5CF6';
    case 'swing': return '#F59E0B';
    default: return '#3B82F6';
  }
};

export default function CalendarScreen() {
  const router = useRouter();
  const { shifts, fetchShifts, loading } = useShiftStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchShifts();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchShifts();
    setRefreshing(false);
  }, []);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Add padding days for calendar grid
  const paddingStart = monthStart.getDay();
  const totalCells = Math.ceil((days.length + paddingStart) / 7) * 7;
  const paddingEnd = totalCells - days.length - paddingStart;

  const getShiftsForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return shifts.filter(shift => shift.date === dateStr);
  };

  const selectedShifts = selectedDate ? getShiftsForDate(selectedDate) : [];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Calendar</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => router.push('/add-shift')}
        >
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#3B82F6"
          />
        }
      >
        {/* Month Navigation */}
        <View style={styles.monthNav}>
          <TouchableOpacity
            style={styles.navButton}
            onPress={() => setCurrentMonth(subMonths(currentMonth, 1))}
          >
            <Ionicons name="chevron-back" size={24} color="#E2E8F0" />
          </TouchableOpacity>
          <Text style={styles.monthTitle}>{format(currentMonth, 'MMMM yyyy')}</Text>
          <TouchableOpacity
            style={styles.navButton}
            onPress={() => setCurrentMonth(addMonths(currentMonth, 1))}
          >
            <Ionicons name="chevron-forward" size={24} color="#E2E8F0" />
          </TouchableOpacity>
        </View>

        {/* Days Header */}
        <View style={styles.daysHeader}>
          {DAYS.map(day => (
            <View key={day} style={styles.dayHeaderCell}>
              <Text style={styles.dayHeaderText}>{day}</Text>
            </View>
          ))}
        </View>

        {/* Calendar Grid */}
        <View style={styles.calendarGrid}>
          {/* Padding start */}
          {Array(paddingStart).fill(null).map((_, i) => (
            <View key={`pad-start-${i}`} style={styles.dayCell} />
          ))}
          
          {/* Days */}
          {days.map((day) => {
            const dayShifts = getShiftsForDate(day);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const today = isToday(day);
            
            return (
              <TouchableOpacity
                key={day.toString()}
                style={[
                  styles.dayCell,
                  isSelected && styles.selectedDay,
                  today && styles.todayCell,
                ]}
                onPress={() => setSelectedDate(day)}
              >
                <Text style={[
                  styles.dayText,
                  isSelected && styles.selectedDayText,
                  today && styles.todayText,
                ]}>
                  {format(day, 'd')}
                </Text>
                {dayShifts.length > 0 && (
                  <View style={styles.shiftIndicators}>
                    {dayShifts.slice(0, 3).map((shift, idx) => (
                      <View
                        key={shift.id}
                        style={[
                          styles.shiftDot,
                          { backgroundColor: getShiftTypeColor(shift.shift_type) }
                        ]}
                      />
                    ))}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}

          {/* Padding end */}
          {Array(paddingEnd).fill(null).map((_, i) => (
            <View key={`pad-end-${i}`} style={styles.dayCell} />
          ))}
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#22C55E' }]} />
            <Text style={styles.legendText}>Day</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#8B5CF6' }]} />
            <Text style={styles.legendText}>Night</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#F59E0B' }]} />
            <Text style={styles.legendText}>Swing</Text>
          </View>
        </View>

        {/* Selected Date Shifts */}
        {selectedDate && (
          <View style={styles.selectedSection}>
            <Text style={styles.selectedDateTitle}>
              {format(selectedDate, 'EEEE, MMMM d, yyyy')}
            </Text>
            
            {loading ? (
              <ActivityIndicator size="small" color="#3B82F6" />
            ) : selectedShifts.length > 0 ? (
              selectedShifts.map(shift => (
                <TouchableOpacity
                  key={shift.id}
                  style={styles.shiftCard}
                  onPress={() => router.push(`/shift/${shift.id}`)}
                >
                  <View style={[
                    styles.shiftCardBorder,
                    { backgroundColor: getShiftTypeColor(shift.shift_type) }
                  ]} />
                  <View style={styles.shiftCardContent}>
                    <View style={styles.shiftCardHeader}>
                      <Text style={styles.shiftTime}>
                        {shift.start_time} - {shift.end_time}
                      </Text>
                      <View style={[
                        styles.shiftTypeBadge,
                        { backgroundColor: `${getShiftTypeColor(shift.shift_type)}20` }
                      ]}>
                        <Text style={[
                          styles.shiftTypeText,
                          { color: getShiftTypeColor(shift.shift_type) }
                        ]}>
                          {shift.shift_type.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.shiftDepartment}>{shift.department}</Text>
                    <View style={styles.shiftLocation}>
                      <Ionicons name="location-outline" size={14} color="#64748B" />
                      <Text style={styles.shiftLocationText}>{shift.location}</Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#64748B" />
                </TouchableOpacity>
              ))
            ) : (
              <View style={styles.noShifts}>
                <Ionicons name="calendar-outline" size={48} color="#475569" />
                <Text style={styles.noShiftsText}>No shifts scheduled</Text>
                <TouchableOpacity
                  style={styles.addShiftButton}
                  onPress={() => router.push('/add-shift')}
                >
                  <Text style={styles.addShiftButtonText}>Add Shift</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  navButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#E2E8F0',
  },
  daysHeader: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  dayHeaderCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  dayHeaderText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  selectedDay: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
  },
  todayCell: {
    borderWidth: 2,
    borderColor: '#3B82F6',
    borderRadius: 12,
  },
  dayText: {
    fontSize: 16,
    color: '#E2E8F0',
    fontWeight: '500',
  },
  selectedDayText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  todayText: {
    color: '#3B82F6',
    fontWeight: '700',
  },
  shiftIndicators: {
    flexDirection: 'row',
    marginTop: 4,
    gap: 2,
  },
  shiftDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    marginHorizontal: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 13,
    color: '#94A3B8',
  },
  selectedSection: {
    padding: 20,
  },
  selectedDateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#E2E8F0',
    marginBottom: 16,
  },
  shiftCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
  },
  shiftCardBorder: {
    width: 4,
    alignSelf: 'stretch',
  },
  shiftCardContent: {
    flex: 1,
    padding: 16,
  },
  shiftCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  shiftTime: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  shiftTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  shiftTypeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  shiftDepartment: {
    fontSize: 15,
    color: '#E2E8F0',
    marginBottom: 4,
  },
  shiftLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  shiftLocationText: {
    fontSize: 13,
    color: '#64748B',
  },
  noShifts: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  noShiftsText: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 12,
    marginBottom: 16,
  },
  addShiftButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  addShiftButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
