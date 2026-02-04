import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
} from 'react-native';

import { DateField } from '@/components/date-field';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useFlatColors } from '@/hooks/use-flat-styles';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useTrip } from '@/hooks/use-trip';

export default function EditTripScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const tripId = id ?? null;
  const { trip, loading, updateTrip } = useTrip(tripId);
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const colors = useFlatColors();
  const tintColor = useThemeColor({}, 'tint');

  useEffect(() => {
    if (trip) {
      setName(trip.name);
      setDestination(trip.destination ?? '');
      setStartDate(trip.start_date ?? '');
      setEndDate(trip.end_date ?? '');
    }
  }, [trip]);

  const handleSave = useCallback(async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert('Error', 'Trip name is required.');
      return;
    }
    const start = startDate.trim() || null;
    const end = endDate.trim() || null;
    if (start && end && end < start) {
      Alert.alert('Invalid dates', 'End date must not be before start date.');
      return;
    }
    setSubmitting(true);
    try {
      await updateTrip({
        name: trimmedName,
        destination: destination.trim() || null,
        start_date: start,
        end_date: end,
      });
      router.back();
    } catch (err: unknown) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to update trip.');
    } finally {
      setSubmitting(false);
    }
  }, [name, destination, startDate, endDate, updateTrip, router]);

  if (loading && !trip) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" />
      </ThemedView>
    );
  }

  if (!trip) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText>Trip not found</ThemedText>
      </ThemedView>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        <ThemedView style={styles.form}>
          <ThemedText type="subtitle" style={styles.label}>Trip name *</ThemedText>
          <TextInput
            style={[styles.input, { borderColor: colors.border }]}
            placeholder="Trip name"
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
            editable={!submitting}
          />
          <ThemedText type="subtitle" style={styles.label}>Destination (optional)</ThemedText>
          <TextInput
            style={[styles.input, { borderColor: colors.border }]}
            placeholder="Destination"
            placeholderTextColor={colors.textMuted}
            value={destination}
            onChangeText={setDestination}
            editable={!submitting}
          />
          <ThemedText type="subtitle" style={styles.label}>Start date (optional)</ThemedText>
          <DateField
            value={startDate}
            onChange={(d) => setStartDate(d ? d.toISOString().slice(0, 10) : '')}
            placeholder="Select start date"
            editable={!submitting}
            maximumDate={endDate ? new Date(endDate) : undefined}
          />
          <ThemedText type="subtitle" style={styles.label}>End date (optional)</ThemedText>
          <DateField
            value={endDate}
            onChange={(d) => setEndDate(d ? d.toISOString().slice(0, 10) : '')}
            placeholder="Select end date"
            editable={!submitting}
            minimumDate={startDate ? new Date(startDate) : undefined}
          />
          <Pressable
            style={[styles.button, { backgroundColor: tintColor }]}
            onPress={handleSave}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color={colors.onPrimary} />
            ) : (
              <ThemedText style={[styles.buttonText, { color: colors.onPrimary }]}>Save</ThemedText>
            )}
          </Pressable>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 24 },
  form: { gap: 12 },
  label: { marginTop: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    fontSize: 16,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
