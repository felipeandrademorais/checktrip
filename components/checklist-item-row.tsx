import { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { NeuButton } from '@/components/ui/neu-button';
import { BorderRadius, Spacing, Typography } from '@/constants/theme';
import { useFlatColors } from '@/hooks/use-flat-styles';

type ChecklistItemRowProps = Readonly<{
  id: string;
  name: string;
  completed: boolean;
  onToggle: (id: string, completed: boolean) => Promise<void>;
  onUpdateName: (id: string, name: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}>;

/**
 * Flat Design Checklist Item Row
 * 
 * A checklist item with animated checkbox, inline editing,
 * and long-press context menu.
 */
export function ChecklistItemRow({
  id,
  name,
  completed,
  onToggle,
  onUpdateName,
  onRemove,
}: ChecklistItemRowProps) {
  const colors = useFlatColors();
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(name);
  const progress = useSharedValue(completed ? 1 : 0);

  const handleToggle = useCallback(() => {
    progress.value = withSpring(completed ? 0 : 1, {
      damping: 15,
      stiffness: 200,
    });
    onToggle(id, !completed);
  }, [id, completed, onToggle, progress]);

  const handleLongPress = useCallback(() => {
    Alert.alert('Item', name, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Edit',
        onPress: () => {
          setEditName(name);
          setEditing(true);
        },
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          Alert.alert('Delete item', 'Remove this item?', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => void onRemove(id),
            },
          ]);
        },
      },
    ]);
  }, [name, id, onRemove]);

  const handleSaveEdit = useCallback(async () => {
    const trimmed = editName.trim();
    if (!trimmed) {
      return;
    }
    if (trimmed !== name) {
      await onUpdateName(id, trimmed);
    }
    setEditing(false);
  }, [editName, name, id, onUpdateName]);

  const animatedBoxStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      ['transparent', colors.primary]
    ),
    borderColor: interpolateColor(
      progress.value,
      [0, 1],
      [colors.border, colors.primary]
    ),
  }));

  const animatedCheckStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: interpolate(progress.value, [0, 1], [0.5, 1]) }],
  }));

  if (editing) {
    return (
      <View style={localStyles.editRow}>
        <TextInput
          style={[
            localStyles.editInput,
            {
              color: colors.text,
              backgroundColor: colors.surface,
              borderColor: colors.primary,
            },
          ]}
          value={editName}
          onChangeText={setEditName}
          autoFocus
          onSubmitEditing={handleSaveEdit}
          placeholder="Item name"
          placeholderTextColor={colors.textMuted}
        />
        <NeuButton variant="primary" onPress={handleSaveEdit}>
          Save
        </NeuButton>
      </View>
    );
  }

  return (
    <Pressable
      style={localStyles.row}
      onPress={handleToggle}
      onLongPress={handleLongPress}
    >
      <Animated.View style={[localStyles.checkbox, animatedBoxStyle]}>
        <Animated.View style={[localStyles.checkmarkWrap, animatedCheckStyle]}>
          <FontAwesome6 name="check" size={12} color={colors.onPrimary} />
        </Animated.View>
      </Animated.View>
      <Animated.Text
        style={[
          localStyles.itemName,
          { color: colors.text },
          completed && localStyles.itemNameCompleted,
        ]}
        numberOfLines={1}
      >
        {name}
      </Animated.Text>
    </Pressable>
  );
}

const localStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: BorderRadius.sm,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemName: {
    flex: 1,
    fontSize: Typography.sizes.md,
  },
  itemNameCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  editInput: {
    flex: 1,
    borderWidth: 2,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: Typography.sizes.md,
  },
});
