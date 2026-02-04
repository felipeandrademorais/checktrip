import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { RectButton } from 'react-native-gesture-handler';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { NeuCard } from '@/components/ui/neu-card';
import { BorderRadius, Spacing, Typography } from '@/constants/theme';
import { useFlatColors } from '@/hooks/use-flat-styles';
import type { TripWithProgress } from '@/hooks/use-trips';
import { formatDateForDisplay } from '@/lib/date-format';
import { useTranslation } from '@/lib/i18n/locale-context';

const SWIPE_ACTION_WIDTH = 80;

type TripCardProps = Readonly<{
  trip: TripWithProgress;
  onEdit?: (tripId: string) => void;
  onDelete?: (trip: TripWithProgress) => void;
  onShare?: (tripId: string) => void;
}>;

/**
 * Flat Design Trip Card
 *
 * Displays trip information with progress indicator.
 * When OWNER: share button in header; Edit/Delete via swipe actions.
 */
export function TripCard({ trip, onEdit, onDelete, onShare }: TripCardProps) {
  const router = useRouter();
  const colors = useFlatColors();
  const { t, locale } = useTranslation();
  const isOwner = trip.role === 'OWNER';
  const hasSwipeActions = isOwner && (onEdit != null || onDelete != null);
  const showShareButton = isOwner && onShare != null;

  const onPress = () => {
    router.push(`/trip/${trip.id}`);
  };

  const dates =
    trip.start_date || trip.end_date
      ? [trip.start_date, trip.end_date]
        .filter(Boolean)
        .map((iso) => formatDateForDisplay(iso as string, locale))
        .join(' – ')
      : null;

  const progressPercent =
    trip.total_items > 0
      ? Math.round((trip.completed_items / trip.total_items) * 100)
      : null;

  const progressLabel =
    trip.total_items > 0
      ? `${trip.completed_items}/${trip.total_items} items`
      : null;

  // Progress bar width as percentage
  const progressWidth: ViewStyle = {
    width: `${progressPercent ?? 0}%`,
  };

  const cardContent = (
    <NeuCard pressable onPress={onPress} style={styles.card}>
      {/* Header Row: name, share button */}
      <View style={styles.header}>
        <Text
          style={[styles.name, { color: colors.text }]}
          numberOfLines={1}
        >
          {trip.name}
        </Text>
        {showShareButton && (
          <Pressable
            onPress={() => onShare(trip.id)}
            style={({ pressed }) => [
              styles.shareButton,
              pressed && { opacity: 0.7 },
            ]}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('common.share')}
          >
            <FontAwesome6 name="share-nodes" size={20} color={colors.primary} />
          </Pressable>
        )}
      </View>

      {/* Meta Information */}
      {trip.destination && (
        <View style={styles.metaRow}>
          <FontAwesome6 name="location-dot" size={14} color={colors.textSecondary} />
          <Text
            style={[styles.meta, { color: colors.textSecondary }]}
            numberOfLines={1}
          >
            {trip.destination}
          </Text>
        </View>
      )}
      {dates && (
        <View style={styles.metaRow}>
          <FontAwesome6 name="calendar" size={14} color={colors.textSecondary} />
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            {dates}
          </Text>
        </View>
      )}

      {/* Progress Bar */}
      {progressPercent !== null && (
        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressBackground,
              { backgroundColor: colors.surfaceSecondary },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                progressWidth,
                {
                  backgroundColor:
                    progressPercent === 100 ? colors.success : colors.primary,
                },
              ]}
            />
          </View>
          <View style={styles.progressFooter}>
            <Text style={[styles.progressLabel, { color: colors.textMuted }]}>
              {progressLabel}
            </Text>
            <Text style={[styles.progressPercent, { color: colors.primary }]}>
              {progressPercent}%
            </Text>
          </View>
        </View>
      )}
    </NeuCard>
  );

  if (hasSwipeActions) {
    return (
      <Swipeable
        friction={2}
        renderRightActions={(_progress, _translation) =>
          onEdit ? (
            <RectButton
              style={[styles.swipeAction, styles.swipeActionRight, { backgroundColor: colors.primary }]}
              onPress={() => onEdit(trip.id)}
            >
              <FontAwesome6 name="pen" size={22} color={colors.onPrimary} />
              <Text style={[styles.swipeActionLabel, { color: colors.onPrimary }]}>{t('common.edit')}</Text>
            </RectButton>
          ) : null
        }
        renderLeftActions={(_progress, _translation) =>
          onDelete ? (
            <RectButton
              style={[styles.swipeAction, styles.swipeActionLeft, { backgroundColor: colors.danger }]}
              onPress={() => onDelete(trip)}
            >
              <FontAwesome6 name="trash" size={22} color={colors.onPrimary} />
              <Text style={[styles.swipeActionLabel, { color: colors.onPrimary }]}>{t('common.delete')}</Text>
            </RectButton>
          ) : null
        }
      >
        {cardContent}
      </Swipeable>
    );
  }

  return cardContent;
}

const styles = StyleSheet.create({
  card: {
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    flex: 1,
  },
  shareButton: {
    padding: Spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  meta: {
    fontSize: Typography.sizes.sm,
    flex: 1,
  },
  progressContainer: {
    marginTop: Spacing.sm,
    gap: Spacing.xs,
  },
  progressBackground: {
    height: 6,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },
  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: Typography.sizes.xs,
  },
  progressPercent: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.bold,
  },
  swipeAction: {
    width: SWIPE_ACTION_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  swipeActionRight: {
    marginBottom: Spacing.md,
    borderTopRightRadius: BorderRadius.lg,
    borderBottomRightRadius: BorderRadius.lg,
  },
  swipeActionLeft: {
    marginBottom: Spacing.md,
    borderTopLeftRadius: BorderRadius.lg,
    borderBottomLeftRadius: BorderRadius.lg,
  },
  swipeActionLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
  },
});
