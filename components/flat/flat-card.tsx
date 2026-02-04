import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';

import { BorderRadius, Shadows, Spacing } from '@/constants/theme';
import { useFlatColors } from '@/hooks/use-flat-styles';

interface FlatCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'elevated' | 'outline' | 'flat';
  padding?: keyof typeof Spacing;
}

export const FlatCard = ({
  children,
  style,
  variant = 'flat',
  padding = 'lg',
}: FlatCardProps) => {
  const colors = useFlatColors();

  const getVariantStyles = () => {
    switch (variant) {
      case 'elevated':
        return {
          backgroundColor: colors.surface,
          ...Shadows.light.sm, // Even in flat design, a tiny shadow helps depth
        };
      case 'outline':
        return {
          backgroundColor: colors.background,
          borderWidth: 1,
          borderColor: colors.border,
        };
      case 'flat':
      default:
        return {
          backgroundColor: colors.surface,
        };
    }
  };

  return (
    <View
      style={[
        styles.card,
        getVariantStyles(),
        { padding: Spacing[padding] },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
});
