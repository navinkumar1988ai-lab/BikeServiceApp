import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing } from '../styles/theme';
import { getServiceById, updateService } from '../database/services';
import { pickImage, takePhoto, getImageUri } from '../utils/imageHelper';

export default function EditServiceScreen({ route, navigation }) {
  const { serviceId, customerId } = route.params;
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [jobCardPath, setJobCardPath] = useState(null);
  const [billPath, setBillPath] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        setFetching(true);
        try {
          const s = await getServiceById(serviceId);
          if (!cancelled && s) {
            setAmount(String(s.service_amount));
            setNotes(s.notes || '');
            setJobCardPath(s.job_card_path || null);
            setBillPath(s.bill_path || null);
          }
        } catch (e) {
          if (!cancelled) Alert.alert('Error', e.message || 'Failed to load service');
        } finally {
          if (!cancelled) setFetching(false);
        }
      })();
      return () => { cancelled = true; };
    }, [serviceId])
  );

  const handlePickJobCard = async () => {
    const result = await pickImage();
    if (result.error) Alert.alert('Error', result.error);
    else if (!result.canceled) setJobCardPath(result.path);
  };

  const handleTakeJobCard = async () => {
    const result = await takePhoto();
    if (result.error) Alert.alert('Error', result.error);
    else if (!result.canceled) setJobCardPath(result.path);
  };

  const handlePickBill = async () => {
    const result = await pickImage();
    if (result.error) Alert.alert('Error', result.error);
    else if (!result.canceled) setBillPath(result.path);
  };

  const handleTakeBill = async () => {
    const result = await takePhoto();
    if (result.error) Alert.alert('Error', result.error);
    else if (!result.canceled) setBillPath(result.path);
  };

  const handleSave = async () => {
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt < 0) {
      Alert.alert('Error', 'Please enter a valid service amount');
      return;
    }
    setLoading(true);
    try {
      await updateService(
        serviceId,
        amt,
        jobCardPath,
        billPath,
        notes.trim() || null
      );
      Alert.alert('Success', 'Service updated.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to update service');
    } finally {
      setLoading(false);
    }
  };

  const jobCardUri = getImageUri(jobCardPath);
  const billUri = getImageUri(billPath);

  if (fetching) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Edit Service</Text>

        <Text style={styles.label}>Service Amount (₹)</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholderTextColor={colors.textSecondary}
        />

        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          style={[styles.input, styles.notesInput]}
          placeholder="Any notes..."
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          placeholderTextColor={colors.textSecondary}
        />

        <Text style={styles.label}>Job Card</Text>
        <View style={styles.imageRow}>
          <TouchableOpacity style={styles.imgBtn} onPress={handlePickJobCard}>
            <Text style={styles.imgBtnText}>Gallery</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.imgBtn} onPress={handleTakeJobCard}>
            <Text style={styles.imgBtnText}>Camera</Text>
          </TouchableOpacity>
        </View>
        {jobCardUri ? (
          <Image source={{ uri: jobCardUri }} style={styles.thumb} resizeMode="cover" />
        ) : (
          <Text style={styles.noImage}>No job card (upload to replace)</Text>
        )}

        <Text style={styles.label}>Bill</Text>
        <View style={styles.imageRow}>
          <TouchableOpacity style={styles.imgBtn} onPress={handlePickBill}>
            <Text style={styles.imgBtnText}>Gallery</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.imgBtn} onPress={handleTakeBill}>
            <Text style={styles.imgBtnText}>Camera</Text>
          </TouchableOpacity>
        </View>
        {billUri ? (
          <Image source={{ uri: billUri }} style={styles.thumb} resizeMode="cover" />
        ) : (
          <Text style={styles.noImage}>No bill (upload to replace)</Text>
        )}

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Update Service</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: spacing.lg },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: spacing.md,
    fontSize: 16,
    marginBottom: spacing.md,
    backgroundColor: colors.card,
    color: colors.text,
  },
  notesInput: { minHeight: 80, textAlignVertical: 'top' },
  imageRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.sm },
  imgBtn: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 10,
    padding: spacing.md,
    alignItems: 'center',
  },
  imgBtnText: { color: '#fff', fontWeight: '600' },
  thumb: { width: '100%', height: 160, borderRadius: 8, marginBottom: spacing.lg },
  noImage: { fontSize: 14, color: colors.textSecondary, fontStyle: 'italic', marginBottom: spacing.lg },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
