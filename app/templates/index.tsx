import { useFocusEffect, useNavigation, useRouter } from 'expo-router';
import { useCallback, useLayoutEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';

import { NeuButton } from '@/components/ui/neu-button';
import { NeuCard } from '@/components/ui/neu-card';
import { BorderRadius, Spacing, Typography } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useFlatColors } from '@/hooks/use-flat-styles';
import { useTemplates } from '@/hooks/use-templates';
import { useTranslation } from '@/lib/i18n/locale-context';
import { supabase } from '@/lib/supabase';

export default function MyTemplatesScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const colors = useFlatColors();
  const { t } = useTranslation();
  const { session } = useAuth();
  const { templates, loading, error, refetch } = useTemplates();
  const userId = session?.user?.id ?? null;

  const myTemplates = templates.filter((tpl) => tpl.owner_id === userId);

  const [showNewModal, setShowNewModal] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [creating, setCreating] = useState(false);

  const [shareTemplateId, setShareTemplateId] = useState<string | null>(null);
  const [shareEmail, setShareEmail] = useState('');
  const [sharing, setSharing] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: t('templates.title'),
      headerBackTitle: t('profile.title'),
    });
  }, [navigation, t]);

  const handleCreateTemplate = useCallback(async () => {
    const trimmed = newTemplateName.trim();
    if (!trimmed) return;
    setCreating(true);
    try {
      const { data, error: e } = await supabase.rpc('create_template', {
        p_name: trimmed,
      });
      if (e) throw e;
      setShowNewModal(false);
      setNewTemplateName('');
      await refetch();
      router.push(`/templates/${data as string}`);
    } catch (err: unknown) {
      Alert.alert(t('common.error'), err instanceof Error ? err.message : '');
    } finally {
      setCreating(false);
    }
  }, [newTemplateName, refetch, router, t]);

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const handleShare = useCallback(
    async (templateId: string) => {
      const email = shareEmail.trim();
      if (!email) return;
      setSharing(true);
      try {
        await supabase.rpc('share_template_by_email', {
          p_template_id: templateId,
          p_email: email,
        });
        setShareTemplateId(null);
        setShareEmail('');
        Alert.alert(t('common.share'), t('templates.shareSuccess'));
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : t('templates.userNotFound');
        Alert.alert(t('common.error'), msg);
      } finally {
        setSharing(false);
      }
    },
    [shareEmail, t]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="automatic"
      >
        {error && (
          <NeuCard style={styles.errorCard}>
            <Text style={[styles.errorText, { color: colors.danger }]}>
              {error.message}
            </Text>
          </NeuCard>
        )}

        <NeuButton
          variant="primary"
          onPress={() => setShowNewModal(true)}
          style={styles.newButton}
          icon={<FontAwesome6 name="plus" size={18} color={colors.onPrimary} />}
        >
          {t('templates.newTemplate')}
        </NeuButton>

        {loading ? (
          <ActivityIndicator style={styles.loader} color={colors.primary} />
        ) : (
          myTemplates.map((template) => (
            <NeuCard key={template.id} style={styles.card}>
              <Pressable
                style={styles.cardInner}
                onPress={() => router.push(`/templates/${template.id}`)}
              >
                <View style={styles.cardMain}>
                  <Text style={[styles.templateName, { color: colors.text }]}>
                    {template.name}
                  </Text>
                  <Text style={[styles.templateMeta, { color: colors.textSecondary }]}>
                    {template.template_categories.length} {t('newTrip.categories')}
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    setShareTemplateId(template.id);
                    setShareEmail('');
                  }}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  hitSlop={8}
                >
                  <FontAwesome6 name="share-nodes" size={22} color={colors.primary} />
                </Pressable>
              </Pressable>
            </NeuCard>
          ))
        )}

        {!loading && myTemplates.length === 0 && (
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t('templates.title')} – {t('newTrip.noTemplateMeta')}
          </Text>
        )}
      </ScrollView>

      {/* New template modal */}
      <Modal
        visible={showNewModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNewModal(false)}
      >
        <Pressable style={[styles.modalOverlay, { backgroundColor: colors.overlay }]} onPress={() => setShowNewModal(false)}>
          <Pressable
            style={[styles.modalContent, { backgroundColor: colors.surface }]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {t('templates.newTemplate')}
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
              placeholder={t('templates.templateNamePlaceholder')}
              placeholderTextColor={colors.textMuted}
              value={newTemplateName}
              onChangeText={setNewTemplateName}
            />
            <View style={styles.modalButtons}>
              <NeuButton
                variant="outline"
                onPress={() => {
                  setShowNewModal(false);
                  setNewTemplateName('');
                }}
                style={styles.modalButton}
              >
                {t('common.cancel')}
              </NeuButton>
              <NeuButton
                variant="primary"
                onPress={handleCreateTemplate}
                loading={creating}
                disabled={!newTemplateName.trim() || creating}
                style={styles.modalButton}
              >
                {t('common.add')}
              </NeuButton>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Share modal */}
      <Modal
        visible={shareTemplateId != null}
        transparent
        animationType="fade"
        onRequestClose={() => setShareTemplateId(null)}
      >
        <Pressable
          style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}
          onPress={() => setShareTemplateId(null)}
        >
          <Pressable
            style={[styles.modalContent, { backgroundColor: colors.surface }]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {t('templates.shareTemplate')}
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
              placeholder={t('templates.sharePlaceholder')}
              placeholderTextColor={colors.textMuted}
              value={shareEmail}
              onChangeText={setShareEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <View style={styles.modalButtons}>
              <NeuButton
                variant="outline"
                onPress={() => {
                  setShareTemplateId(null);
                  setShareEmail('');
                }}
                style={styles.modalButton}
              >
                {t('common.cancel')}
              </NeuButton>
              <NeuButton
                variant="primary"
                onPress={() => shareTemplateId && handleShare(shareTemplateId)}
                loading={sharing}
                disabled={!shareEmail.trim() || sharing}
                style={styles.modalButton}
              >
                {t('common.share')}
              </NeuButton>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.xl,
    paddingBottom: Spacing['3xl'],
  },
  errorCard: {
    marginBottom: Spacing.md,
  },
  errorText: {
    fontSize: Typography.sizes.sm,
    textAlign: 'center',
  },
  newButton: {
    marginBottom: Spacing.xl,
  },
  loader: {
    marginVertical: Spacing.xl,
  },
  card: {
    marginBottom: Spacing.md,
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  cardMain: {
    flex: 1,
  },
  templateName: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
  },
  templateMeta: {
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.xs,
  },
  emptyText: {
    fontSize: Typography.sizes.md,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  modalTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
  },
  input: {
    borderWidth: 2,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: Typography.sizes.md,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.md,
  },
  modalButton: {
    flex: 1,
  },
});
