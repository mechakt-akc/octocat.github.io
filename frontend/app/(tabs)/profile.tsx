import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useShiftStore } from '../../store/shiftStore';

export default function ProfileScreen() {
  const { shifts, fetchShifts } = useShiftStore();

  useEffect(() => {
    fetchShifts();
  }, []);

  const stats = {
    total: shifts.length,
    day: shifts.filter(s => s.shift_type === 'day').length,
    night: shifts.filter(s => s.shift_type === 'night').length,
    swing: shifts.filter(s => s.shift_type === 'swing').length,
    completed: shifts.filter(s => s.status === 'completed').length,
    scheduled: shifts.filter(s => s.status === 'scheduled').length,
  };

  const menuItems = [
    { icon: 'notifications-outline', title: 'Notifications', subtitle: 'Manage alerts' },
    { icon: 'moon-outline', title: 'Dark Mode', subtitle: 'Always on' },
    { icon: 'language-outline', title: 'Language', subtitle: 'English' },
    { icon: 'help-circle-outline', title: 'Help & Support', subtitle: 'FAQ, Contact us' },
    { icon: 'information-circle-outline', title: 'About', subtitle: 'Version 1.0.0' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color="#3B82F6" />
            </View>
          </View>
          <Text style={styles.profileName}>Nursing Professional</Text>
          <Text style={styles.profileRole}>Healthcare Worker</Text>
        </View>

        {/* Statistics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shift Statistics</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: '#3B82F620' }]}>
                <Ionicons name="calendar" size={20} color="#3B82F6" />
              </View>
              <Text style={styles.statValue}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total Shifts</Text>
            </View>
            
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: '#22C55E20' }]}>
                <Ionicons name="sunny" size={20} color="#22C55E" />
              </View>
              <Text style={styles.statValue}>{stats.day}</Text>
              <Text style={styles.statLabel}>Day Shifts</Text>
            </View>
            
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: '#8B5CF620' }]}>
                <Ionicons name="moon" size={20} color="#8B5CF6" />
              </View>
              <Text style={styles.statValue}>{stats.night}</Text>
              <Text style={styles.statLabel}>Night Shifts</Text>
            </View>
            
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: '#F59E0B20' }]}>
                <Ionicons name="swap-horizontal" size={20} color="#F59E0B" />
              </View>
              <Text style={styles.statValue}>{stats.swing}</Text>
              <Text style={styles.statLabel}>Swing Shifts</Text>
            </View>
          </View>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressItem}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Completed</Text>
                <Text style={styles.progressValue}>{stats.completed}</Text>
              </View>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill,
                    { 
                      width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%`,
                      backgroundColor: '#22C55E'
                    }
                  ]} 
                />
              </View>
            </View>
            
            <View style={styles.progressItem}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Scheduled</Text>
                <Text style={styles.progressValue}>{stats.scheduled}</Text>
              </View>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill,
                    { 
                      width: `${stats.total > 0 ? (stats.scheduled / stats.total) * 100 : 0}%`,
                      backgroundColor: '#3B82F6'
                    }
                  ]} 
                />
              </View>
            </View>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          
          {menuItems.map((item, index) => (
            <TouchableOpacity key={index} style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIcon}>
                  <Ionicons name={item.icon as any} size={22} color="#60A5FA" />
                </View>
                <View>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#64748B" />
            </TouchableOpacity>
          ))}
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <View style={styles.appLogo}>
            <Ionicons name="medical" size={32} color="#3B82F6" />
          </View>
          <Text style={styles.appName}>NurseShift</Text>
          <Text style={styles.appVersion}>Your Personal Shift Planner</Text>
        </View>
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
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: 24,
    marginHorizontal: 20,
    backgroundColor: '#1E293B',
    borderRadius: 20,
    marginBottom: 24,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#3B82F6',
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  profileRole: {
    fontSize: 14,
    color: '#64748B',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#60A5FA',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  statItem: {
    width: '48%',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  progressContainer: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
  },
  progressItem: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    color: '#94A3B8',
  },
  progressValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E2E8F0',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#0F172A',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    padding: 16,
    borderRadius: 16,
    marginBottom: 8,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#E2E8F0',
  },
  menuSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 32,
    marginBottom: 40,
  },
  appLogo: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  appName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#E2E8F0',
  },
  appVersion: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
});
