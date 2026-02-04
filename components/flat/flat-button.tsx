import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';

import { BorderRadius, Spacing, Typography } from '@/constants/theme';
import { useFlatColors } from '@/hooks/use-flat-styles';

interface FlatButtonProps {
  onPress: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  icon?: React.ReactNode;
}

export const FlatButton = ({
  onPress,
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  icon,
}: FlatButtonProps) => {
  const colors = useFlatColors();

  const handlePress = () => {
    if (!loading && !disabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          button: { backgroundColor: colors.primary },
          text: { color: colors.onPrimary },
        };
      case 'secondary':
        return {
          button: { backgroundColor: colors.primarySoft },
          text: { color: colors.primary },
        };
      case 'outline':
        return {
          button: {
            backgroundColor: 'transparent',
            borderWidth: 2,
            borderColor: colors.border,
          },
          text: { color: colors.text },
        };
      case 'ghost':
        return {
          button: { backgroundColor: 'transparent' },
          text: { color: colors.textSecondary },
        };
      case 'danger':
        return {
          button: { backgroundColor: colors.danger },
          text: { color: colors.onPrimary },
        };
      case 'success':
        return {
          button: { backgroundColor: colors.success },
          text: { color: colors.onPrimary },
        };
      default:
        return {
          button: { backgroundColor: colors.primary },
          text: { color: colors.onPrimary },
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          button: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md },
          text: { fontSize: Typography.sizes.xs },
        };
      case 'lg':
        return {
          button: { paddingVertical: Spacing.lg, paddingHorizontal: Spacing.xl },
          text: { fontSize: Typography.sizes.lg },
        };
      default:
        return {
          button: { paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg },
          text: { fontSize: Typography.sizes.md },
        };
    }
  };

  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        styles.button,
        sizeStyles.button,
        variantStyles.button,
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' || variant === 'ghost' ? colors.primary : colors.onPrimary} />
      ) : (
        <View style={styles.content}>
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text style={[styles.text, sizeStyles.text, variantStyles.text]}>
            {children}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: Typography.weights.semibold,
    textAlign: 'center',
  },
  iconContainer: {
    marginRight: Spacing.sm,
  },
  disabled: {
    opacity: 0.5,
  },
});
