import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing } from '../styles/theme';
import { getServicesByCustomerId } from '../database/services';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function ServiceHistoryScreen({ route, navigation }) {
  const { customer } = route.params;
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadServices = useCallback(async () => {
    try {
      const list = await getServicesByCustomerId(customer.id);
      setServices(list);
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to load services');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [customer.id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadServices();
    }, [loadServices])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadServices();
  };

  const onAddService = () => {
    navigation.navigate('AddService', { customer });
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.vehicle}>{customer.vehicle_number}</Text>
        <Text style={styles.name}>{customer.customer_name}</Text>
        <Text style={styles.mobile}>{customer.mobile_number}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.title}>Service History</Text>
        <TouchableOpacity style={styles.addBtn} onPress={onAddService}>
          <Text style={styles.addBtnText}>+ Add Service</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={services}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No services yet</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={onAddService}>
              <Text style={styles.emptyBtnText}>Add first service</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('ServiceDetail', { serviceId: item.id })}
            activeOpacity={0.8}
          >
            <Text style={styles.cardDate}>{formatDate(item.service_date)}</Text>
            <Text style={styles.cardAmount}>₹ {Number(item.service_amount).toFixed(2)}</Text>
            {item.notes ? (
              <Text style={styles.cardNotes} numberOfLines={1}>{item.notes}</Text>
            ) : null}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: colors.card,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  vehicle: { fontSize: 18, fontWeight: '700', color: colors.text },
  name: { fontSize: 14, color: colors.textSecondary, marginTop: spacing.xs },
  mobile: { fontSize: 14, color: colors.textSecondary },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    paddingBottom: spacing.sm,
  },
  title: { fontSize: 18, fontWeight: '600', color: colors.text },
  addBtn: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
  addBtnText: { color: colors.primary, fontWeight: '600', fontSize: 14 },
  list: { padding: spacing.lg, paddingTop: 0 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardDate: { fontSize: 14, color: colors.textSecondary },
  cardAmount: { fontSize: 18, fontWeight: '700', color: colors.primary, marginTop: spacing.xs },
  cardNotes: { fontSize: 12, color: colors.textSecondary, marginTop: spacing.xs },
  empty: { alignItems: 'center', paddingVertical: spacing.xl * 2 },
  emptyText: { fontSize: 16, color: colors.textSecondary, marginBottom: spacing.md },
  emptyBtn: { padding: spacing.md },
  emptyBtnText: { color: colors.primary, fontWeight: '600' },
});
