import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useCallback, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { Spacing, Typography } from '@/constants/theme';
import { useFlatColors, useFlatStyles } from '@/hooks/use-flat-styles';
import { formatDateForDisplay as formatDateByLocale } from '@/lib/date-format';
import { useTranslation } from '@/lib/i18n/locale-context';

function parseDateOrNull(value: string | null | undefined): Date | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

type DateFieldProps = Readonly<{
  value: string;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  editable?: boolean;
  minimumDate?: Date;
  maximumDate?: Date;
}>;

/**
 * Flat Design Date Field
 * 
 * A date picker input with clean border styling.
 */
export function DateField({
  value,
  onChange,
  placeholder = 'Select date',
  editable = true,
  minimumDate,
  maximumDate,
}: DateFieldProps) {
  const styles = useFlatStyles();
  const colors = useFlatColors();
  const { t, locale } = useTranslation();
  const [showPicker, setShowPicker] = useState(false);
  const currentDate = parseDateOrNull(value) ?? new Date();

  const handlePress = useCallback(() => {
    if (editable) setShowPicker(true);
  }, [editable]);

  const handleChange = useCallback(
    (event: DateTimePickerEvent, selectedDate?: Date) => {
      if (Platform.OS === 'android') setShowPicker(false);
      if (event.type === 'set' && selectedDate) {
        onChange(selectedDate);
      }
    },
    [onChange]
  );

  const displayValue = value.trim()
    ? formatDateByLocale(value.trim(), locale)
    : '';

  const handleClear = useCallback(() => {
    onChange(null);
    setShowPicker(false);
  }, [onChange]);

  return (
    <>
      <Pressable
        onPress={handlePress}
        style={[
          localStyles.input,
          styles.input,
          !editable && localStyles.inputDisabled,
        ]}
        disabled={!editable}
      >
        <FontAwesome6 name="calendar" size={16} color={colors.textMuted} />
        <Text
          style={[
            localStyles.valueText,
            displayValue
              ? { color: colors.text }
              : { color: colors.textMuted },
          ]}
        >
          {displayValue || placeholder}
        </Text>
      </Pressable>
      {Boolean(displayValue && editable) && (
        <Pressable onPress={handleClear} style={localStyles.clearButton}>
          <Text style={[localStyles.clearText, { color: colors.primary }]}>
            {t('common.clearDate')}
          </Text>
        </Pressable>
      )}
      {showPicker && (
        <DateTimePicker
          value={currentDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onTouchCancel={() => setShowPicker(false)}
        />
      )}
      {showPicker && Platform.OS === 'ios' && (
        <Pressable style={localStyles.iosDone} onPress={() => setShowPicker(false)}>
          <Text style={[localStyles.iosDoneText, { color: colors.primary }]}>
            {t('common.done')}
          </Text>
        </Pressable>
      )}
    </>
  );
}

const localStyles = StyleSheet.create({
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: 50,
  },
  inputDisabled: {
    opacity: 0.6,
  },
  valueText: {
    fontSize: Typography.sizes.md,
    flex: 1,
  },
  iosDone: {
    alignSelf: 'flex-end',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  iosDoneText: {
    fontWeight: Typography.weights.semibold,
    fontSize: Typography.sizes.md,
  },
  clearButton: {
    marginTop: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  clearText: {
    fontSize: Typography.sizes.sm,
  },
});
