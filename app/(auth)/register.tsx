import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { NeuButton } from '@/components/ui/neu-button';
import { NeuCard } from '@/components/ui/neu-card';
import { NeuInput } from '@/components/ui/neu-input';
import { BorderRadius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useFlatColors } from '@/hooks/use-flat-styles';
import { useTranslation } from '@/lib/i18n/locale-context';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { signUp } = useAuth();
  const router = useRouter();
  const colors = useFlatColors();
  const { t } = useTranslation();

  const handleRegister = useCallback(async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError(t('auth.pleaseEnterEmailPassword'));
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await signUp(trimmedEmail, password);
      router.replace('/(tabs)');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t('auth.signUpFailed');
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }, [email, password, signUp, router, t]);

  const goToLogin = useCallback(() => {
    router.replace('/(auth)/login');
  }, [router]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo / App Name */}
        <View style={styles.logoContainer}>
          <View style={[styles.logoCircle, { backgroundColor: colors.primary }]}>
            <FontAwesome6 name="plane" size={32} color={colors.onPrimary} />
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>
            {t('profile.appTitle')}
          </Text>
          <Text style={[styles.tagline, { color: colors.textSecondary }]}>
            {t('auth.taglineRegister')}
          </Text>
        </View>

        {/* Register Form Card */}
        <NeuCard style={styles.formCard}>
          <Text style={[styles.formTitle, { color: colors.text }]}>
            {t('auth.createAccount')}
          </Text>

          {error && (
            <View style={[styles.errorContainer, { backgroundColor: colors.dangerSoft }]}>
              <Text style={[styles.errorText, { color: colors.danger }]}>
                {error}
              </Text>
            </View>
          )}

          <NeuInput
            label={t('auth.email')}
            placeholder={t('auth.enterYourEmail')}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            editable={!submitting}
          />

          <NeuInput
            label={t('auth.password')}
            placeholder={t('auth.createPassword')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!submitting}
          />

          <NeuButton
            variant="primary"
            onPress={handleRegister}
            loading={submitting}
            disabled={submitting}
            fullWidth
            style={styles.registerButton}
          >
            {t('auth.register')}
          </NeuButton>

          <NeuButton
            variant="ghost"
            onPress={goToLogin}
            disabled={submitting}
            fullWidth
          >
            {t('auth.alreadyHaveAccountSignIn')}
          </NeuButton>
        </NeuCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: Spacing['3xl'],
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  appName: {
    fontSize: Typography.sizes['4xl'],
    fontWeight: Typography.weights.bold,
  },
  tagline: {
    fontSize: Typography.sizes.md,
    marginTop: Spacing.xs,
  },
  formCard: {
    gap: Spacing.lg,
  },
  formTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.semibold,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  errorContainer: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  errorText: {
    fontSize: Typography.sizes.sm,
    textAlign: 'center',
  },
  registerButton: {
    marginTop: Spacing.md,
  },
});
