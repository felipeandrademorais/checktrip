import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { NeuButton } from '@/components/ui/neu-button';
import { NeuCard } from '@/components/ui/neu-card';
import { BorderRadius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useFlatColors } from '@/hooks/use-flat-styles';
import { useTranslation } from '@/lib/i18n/locale-context';
import type { Locale } from '@/lib/i18n/translations';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const colors = useFlatColors();
  const { t, locale, setLocale } = useTranslation();

  const initials = user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : '??';

  const handleLogout = useCallback(() => {
    Alert.alert(t('profile.signOutTitle'), t('profile.signOutMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('profile.signOut'),
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  }, [signOut, router, t]);

  const locales: Locale[] = ['pt', 'en'];

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      {/* Header with Avatar */}
      <View style={styles.headerSection}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={[styles.avatarText, { color: colors.onPrimary }]}>{initials}</Text>
        </View>
        <Text style={[styles.appTitle, { color: colors.text }]}>
          {t('profile.appTitle')}
        </Text>
        <Text style={[styles.tagline, { color: colors.textSecondary }]}>
          {t('profile.tagline')}
        </Text>
      </View>

      {/* Language Section */}
      <NeuCard style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          {t('profile.languageLabel')}
        </Text>
        <View style={styles.languageOptions}>
          {locales.map((loc) => (
            <Pressable
              key={loc}
              onPress={() => setLocale(loc)}
              style={[
                styles.languageOption,
                {
                  backgroundColor: locale === loc ? colors.primarySoft : colors.surface,
                  borderColor: locale === loc ? colors.primary : colors.borderLight,
                },
              ]}
            >
              <Text style={[styles.languageOptionText, { color: colors.text }]}>
                {t(`languages.${loc}`)}
              </Text>
              {locale === loc && (
                <FontAwesome6 name="circle-check" size={22} color={colors.primary} />
              )}
            </Pressable>
          ))}
        </View>
      </NeuCard>

      {/* My Templates */}
      {/* <Pressable
        onPress={() => router.push('/templates')}
        style={[styles.section, styles.templatesRow]}
      >
        <NeuCard style={styles.section}>
          <View style={styles.templatesRowInner}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              {t('templates.title')}
            </Text>
            <FontAwesome6 name="chevron-right" size={18} color={colors.textMuted} />
          </View>
        </NeuCard>
      </Pressable> */}

      {/* Account Section */}
      <NeuCard style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          {t('profile.account')}
        </Text>
        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
            {t('profile.email')}
          </Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>
            {user?.email ?? '—'}
          </Text>
        </View>
      </NeuCard>

      {/* App Info Section */}
      <NeuCard style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
          {t('profile.about')}
        </Text>
        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.textMuted }]}>
            {t('profile.version')}
          </Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>
            1.0.0
          </Text>
        </View>
      </NeuCard>

      {/* Sign Out Button */}
      <NeuButton
        variant="danger"
        onPress={handleLogout}
        fullWidth
        style={styles.logoutButton}
      >
        {t('profile.signOut')}
      </NeuButton>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  headerSection: {
    alignItems: 'center',
    paddingVertical: Spacing['xs'],
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  avatarText: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
  },
  appTitle: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
  },
  tagline: {
    fontSize: Typography.sizes.md,
    marginTop: Spacing.xs,
  },
  section: {
    gap: Spacing.xs,
  },
  templatesRow: {
    marginBottom: 0,
  },
  templatesRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  languageOptions: {
    gap: Spacing.sm,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
  },
  languageOptionText: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
  },
  sectionTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: Typography.sizes.md,
  },
  infoValue: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.medium,
  },
  logoutButton: {
    marginTop: Spacing.lg,
  },
});
