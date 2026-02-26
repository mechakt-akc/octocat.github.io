import React, { useEffect, useCallback, useState } from 'react';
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
import { format, isToday, isTomorrow, isPast, parseISO } from 'date-fns';
import { useShiftStore } from '../../store/shiftStore';

type FilterType = 'all' | 'upcoming' | 'completed';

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

const formatShiftDate = (dateStr: string) => {
  const date = parseISO(dateStr);
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'EEE, MMM d');
};

export default function ShiftsScreen() {
  const router = useRouter();
  const { shifts, fetchShifts, loading } = useShiftStore();
  const [filter, setFilter] = useState<FilterType>('all');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchShifts();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchShifts();
    setRefreshing(false);
  }, []);

  const filteredShifts = shifts.filter(shift => {
    if (filter === 'all') return true;
    if (filter === 'upcoming') {
      return shift.status === 'scheduled' && !isPast(parseISO(shift.date));
    }
    if (filter === 'completed') {
      return shift.status === 'completed' || isPast(parseISO(shift.date));
    }
    return true;
  });

  // Group shifts by date
  const groupedShifts = filteredShifts.reduce((groups, shift) => {
    const date = shift.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(shift);
    return groups;
  }, {} as Record<string, typeof shifts>);

  const sortedDates = Object.keys(groupedShifts).sort();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Shifts</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => router.push('/add-shift')}
        >
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {(['all', 'upcoming', 'completed'] as FilterType[]).map((filterType) => (
          <TouchableOpacity
            key={filterType}
            style={[
              styles.filterTab,
              filter === filterType && styles.filterTabActive,
            ]}
            onPress={() => setFilter(filterType)}
          >
            <Text style={[
              styles.filterTabText,
              filter === filterType && styles.filterTabTextActive,
            ]}>
              {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="calendar" size={24} color="#3B82F6" />
          <Text style={styles.statNumber}>{shifts.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="time" size={24} color="#22C55E" />
          <Text style={styles.statNumber}>
            {shifts.filter(s => s.status === 'scheduled').length}
          </Text>
          <Text style={styles.statLabel}>Upcoming</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="checkmark-circle" size={24} color="#8B5CF6" />
          <Text style={styles.statNumber}>
            {shifts.filter(s => s.status === 'completed').length}
          </Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
      </View>

      {/* Shifts List */}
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
        {loading && !refreshing ? (
          <ActivityIndicator size="large" color="#3B82F6" style={styles.loader} />
        ) : sortedDates.length > 0 ? (
          sortedDates.map(date => (
            <View key={date} style={styles.dateGroup}>
              <Text style={styles.dateHeader}>{formatShiftDate(date)}</Text>
              {groupedShifts[date].map(shift => (
                <TouchableOpacity
                  key={shift.id}
                  style={styles.shiftCard}
                  onPress={() => router.push(`/shift/${shift.id}`)}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.shiftCardBorder,
                    { backgroundColor: getShiftTypeColor(shift.shift_type) }
                  ]} />
                  <View style={styles.shiftCardContent}>
                    <View style={styles.shiftCardTop}>
                      <View style={styles.shiftTimeContainer}>
                        <Ionicons name="time-outline" size={16} color="#60A5FA" />
                        <Text style={styles.shiftTime}>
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
                          {shift.status}
                        </Text>
                      </View>
                    </View>
                    
                    <Text style={styles.shiftDepartment}>{shift.department}</Text>
                    
                    <View style={styles.shiftDetails}>
                      <View style={styles.detailItem}>
                        <Ionicons name="location-outline" size={14} color="#64748B" />
                        <Text style={styles.detailText}>{shift.location}</Text>
                      </View>
                      <View style={styles.detailItem}>
                        <View style={[
                          styles.typeDot,
                          { backgroundColor: getShiftTypeColor(shift.shift_type) }
                        ]} />
                        <Text style={styles.detailText}>{shift.shift_type} shift</Text>
                      </View>
                    </View>
                    
                    {shift.notes ? (
                      <Text style={styles.notes} numberOfLines={1}>
                        {shift.notes}
                      </Text>
                    ) : null}
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#64748B" />
                </TouchableOpacity>
              ))}
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={64} color="#475569" />
            <Text style={styles.emptyTitle}>No shifts found</Text>
            <Text style={styles.emptyText}>
              {filter === 'all' 
                ? "You don't have any shifts yet" 
                : `No ${filter} shifts`}
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => router.push('/add-shift')}
            >
              <Ionicons name="add" size={20} color="#FFF" />
              <Text style={styles.emptyButtonText}>Add Your First Shift</Text>
            </TouchableOpacity>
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
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#1E293B',
  },
  filterTabActive: {
    backgroundColor: '#3B82F6',
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loader: {
    marginTop: 40,
  },
  dateGroup: {
    marginBottom: 24,
  },
  dateHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: '#60A5FA',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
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
  shiftCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  shiftTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  shiftTime: {
    fontSize: 15,
    fontWeight: '600',
    color: '#E2E8F0',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  shiftDepartment: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  shiftDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  typeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  detailText: {
    fontSize: 13,
    color: '#64748B',
    textTransform: 'capitalize',
  },
  notes: {
    fontSize: 13,
    color: '#94A3B8',
    fontStyle: 'italic',
    marginTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#E2E8F0',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 8,
    marginBottom: 24,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
