import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing } from '../styles/theme';
import { getServiceWithCustomer } from '../database/services';
import { getImageUri } from '../utils/imageHelper';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function ServiceDetailScreen({ route, navigation }) {
  const { serviceId } = route.params;
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        setLoading(true);
        try {
          const data = await getServiceWithCustomer(serviceId);
          if (!cancelled) setService(data);
        } catch (e) {
          if (!cancelled) Alert.alert('Error', e.message || 'Failed to load service');
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();
      return () => { cancelled = true; };
    }, [serviceId])
  );

  const onEdit = () => {
    navigation.navigate('EditService', { serviceId, customerId: service?.customer_id });
  };

  if (loading || !service) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const jobCardUri = getImageUri(service.job_card_path);
  const billUri = getImageUri(service.bill_path);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.label}>Vehicle</Text>
        <Text style={styles.value}>{service.vehicle_number}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>Customer</Text>
        <Text style={styles.value}>{service.customer_name}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>Service Date</Text>
        <Text style={styles.value}>{formatDate(service.service_date)}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>Service Amount</Text>
        <Text style={styles.amount}>₹ {Number(service.service_amount).toFixed(2)}</Text>
      </View>
      {service.notes ? (
        <View style={styles.section}>
          <Text style={styles.label}>Notes</Text>
          <Text style={styles.value}>{service.notes}</Text>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.label}>Job Card</Text>
        {jobCardUri ? (
          <TouchableOpacity
            style={styles.imageWrap}
            onPress={() => Linking.openURL(jobCardUri)}
          >
            <Image source={{ uri: jobCardUri }} style={styles.image} resizeMode="contain" />
          </TouchableOpacity>
        ) : (
          <Text style={styles.noImage}>No job card uploaded</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Bill</Text>
        {billUri ? (
          <TouchableOpacity
            style={styles.imageWrap}
            onPress={() => Linking.openURL(billUri)}
          >
            <Image source={{ uri: billUri }} style={styles.image} resizeMode="contain" />
          </TouchableOpacity>
        ) : (
          <Text style={styles.noImage}>No bill uploaded</Text>
        )}
      </View>

      <TouchableOpacity style={styles.editBtn} onPress={onEdit}>
        <Text style={styles.editBtnText}>Edit Service</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  section: { marginBottom: spacing.lg },
  label: { fontSize: 12, color: colors.textSecondary, marginBottom: spacing.xs },
  value: { fontSize: 16, color: colors.text },
  amount: { fontSize: 22, fontWeight: '700', color: colors.primary },
  imageWrap: { marginTop: spacing.sm, borderRadius: 8, overflow: 'hidden', backgroundColor: colors.border },
  image: { width: '100%', height: 200 },
  noImage: { fontSize: 14, color: colors.textSecondary, fontStyle: 'italic', marginTop: spacing.sm },
  editBtn: {
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    borderRadius: 10,
    padding: spacing.md,
    alignItems: 'center',
  },
  editBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
