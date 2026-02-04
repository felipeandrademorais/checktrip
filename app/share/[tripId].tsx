import { useLocalSearchParams, useNavigation } from 'expo-router';
import { useCallback, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useFlatColors } from '@/hooks/use-flat-styles';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useTripParticipants } from '@/hooks/use-trip-participants';
import { useTripRole } from '@/hooks/use-trip-role';
import { useTranslation } from '@/lib/i18n/locale-context';
import { supabase } from '@/lib/supabase';

export default function ShareTripScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const navigation = useNavigation();
  const id = tripId ?? null;
  const { t } = useTranslation();
  const { role } = useTripRole(id);

  useLayoutEffect(() => {
    navigation.setOptions({ title: t('shareTrip.title') });
  }, [navigation, t]);
  const { participants, loading, error, refetch, removeParticipant } =
    useTripParticipants(id);
  const [email, setEmail] = useState('');
  const [inviting, setInviting] = useState(false);
  const colors = useFlatColors();
  const tintColor = useThemeColor({}, 'tint');

  const handleInvite = useCallback(async () => {
    const trimmed = email.trim();
    if (!trimmed || !id) return;
    setInviting(true);
    try {
      const { error: e } = await supabase.rpc('invite_by_email', {
        p_trip_id: id,
        p_email: trimmed,
      });
      if (e) throw e;
      setEmail('');
      refetch();
      Alert.alert(
        t('shareTrip.invitedTitle'),
        t('shareTrip.invitedMessage', { email: trimmed })
      );
    } catch (err: unknown) {
      let message = t('shareTrip.failedToInvite');
      if (err instanceof Error) message = err.message;
      else if (typeof err === 'object' && err !== null && 'message' in err)
        message = String((err as { message: unknown }).message);
      Alert.alert(t('common.error'), message);
    } finally {
      setInviting(false);
    }
  }, [email, id, refetch, t]);

  const handleRemove = useCallback(
    async (userId: string, emailLabel: string) => {
      Alert.alert(
        t('shareTrip.removeParticipantTitle'),
        t('shareTrip.removeParticipantMessage', { email: emailLabel }),
        [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('shareTrip.remove'),
            style: 'destructive',
            onPress: async () => {
              try {
                await removeParticipant(userId);
              } catch (err: unknown) {
                Alert.alert(
                  t('common.error'),
                  err instanceof Error ? err.message : t('shareTrip.failedToRemove')
                );
              }
            },
          },
        ]
      );
    },
    [removeParticipant, t]
  );

  const isOwner = role === 'OWNER';

  return (
    <ThemedView style={styles.container}>
      {error ? (
        <ThemedText style={styles.error}>{error.message}</ThemedText>
      ) : null}
      {isOwner && (
        <ThemedView style={styles.inviteSection}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            {t('shareTrip.inviteByEmail')}
          </ThemedText>
          <View style={styles.inviteRow}>
            <TextInput
              style={[styles.input, { borderColor: colors.border }]}
              placeholder={t('shareTrip.emailPlaceholder')}
              placeholderTextColor={colors.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!inviting}
            />
            <Pressable
              style={[styles.inviteButton, { backgroundColor: tintColor }]}
              onPress={handleInvite}
              disabled={inviting || !email.trim()}
            >
              {inviting ? (
                <ActivityIndicator color={colors.onPrimary} size="small" />
              ) : (
                <ThemedText style={[styles.inviteButtonText, { color: colors.onPrimary }]}>
                  {t('shareTrip.invite')}
                </ThemedText>
              )}
            </Pressable>
          </View>
        </ThemedView>
      )}
      <ThemedText type="subtitle" style={styles.sectionTitle}>
        {t('shareTrip.participants')}
      </ThemedText>
      {loading && participants.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={participants}
          keyExtractor={(item) => item.id}
          contentInsetAdjustmentBehavior="automatic"
          refreshControl={
            <RefreshControl refreshing={loading && participants.length > 0} onRefresh={refetch} />
          }
          renderItem={({ item }) => (
            <View style={[styles.participantRow, { borderBottomColor: colors.border }]}>
              <ThemedText style={styles.participantEmail}>
                {item.email ?? item.user_id}
              </ThemedText>
              <ThemedText style={styles.participantRole}>
                {item.role === 'OWNER'
                  ? t('shareTrip.roleOwner')
                  : t('shareTrip.roleMember')}
              </ThemedText>
              {isOwner && item.role === 'MEMBER' && (
                <Pressable
                  onPress={() => handleRemove(item.user_id, item.email ?? item.user_id)}
                  style={styles.removeButton}
                >
                  <ThemedText style={styles.removeButtonText}>
                    {t('shareTrip.remove')}
                  </ThemedText>
                </Pressable>
              )}
            </View>
          )}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  error: { marginBottom: 16 },
  inviteSection: { marginBottom: 24 },
  sectionTitle: { marginBottom: 12 },
  inviteRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  inviteButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  inviteButtonText: { fontWeight: '600' },
  centered: { padding: 24 },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  participantEmail: { flex: 1 },
  participantRole: { fontSize: 13, opacity: 0.8 },
  removeButton: { padding: 8 },
  removeButtonText: { fontWeight: '600', opacity: 0.8 },
});
