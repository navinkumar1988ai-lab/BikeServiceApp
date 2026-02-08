import React, { useState } from 'react';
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
import { colors, spacing } from '../styles/theme';
import { addService } from '../database/services';
import { pickImage, takePhoto, getImageUri } from '../utils/imageHelper';

export default function AddServiceScreen({ route, navigation }) {
  const { customer } = route.params;
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [jobCardPath, setJobCardPath] = useState(null);
  const [billPath, setBillPath] = useState(null);
  const [loading, setLoading] = useState(false);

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
      const id = await addService(
        customer.id,
        amt,
        jobCardPath,
        billPath,
        notes.trim() || null
      );
      if (id) {
        Alert.alert('Success', 'Service added successfully.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to add service');
    } finally {
      setLoading(false);
    }
  };

  const jobCardUri = getImageUri(jobCardPath);
  const billUri = getImageUri(billPath);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Add Service</Text>
        <Text style={styles.subtitle}>{customer.vehicle_number} – {customer.customer_name}</Text>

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
        ) : null}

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
        ) : null}

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Save Service</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: spacing.xs },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginBottom: spacing.lg },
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
