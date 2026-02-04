import { BorderRadius, Colors, Shadows, Spacing, Typography } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { StyleSheet, TextStyle } from 'react-native';

type ColorScheme = 'light' | 'dark';

/**
 * Hook to get current theme colors
 */
export function useFlatColors() {
    const colorScheme = useColorScheme() ?? 'light';
    return Colors[colorScheme];
}

/**
 * Hook to get current shadows
 */
export function useFlatShadows() {
    const colorScheme = useColorScheme() ?? 'light';
    return Shadows[colorScheme];
}

/**
 * Pre-built flat design component styles
 */
export function useFlatStyles() {
    const colors = useFlatColors();
    const shadows = useFlatShadows();

    return StyleSheet.create({
        // Cards
        card: {
            backgroundColor: colors.surface,
            borderRadius: BorderRadius.lg,
            padding: Spacing.lg,
            borderWidth: 1,
            borderColor: colors.border,
        },
        cardElevated: {
            backgroundColor: colors.surface,
            borderRadius: BorderRadius.lg,
            padding: Spacing.lg,
            ...shadows.sm,
        },

        // Buttons
        buttonPrimary: {
            backgroundColor: colors.primary,
            borderRadius: BorderRadius.md,
            paddingVertical: Spacing.md,
            paddingHorizontal: Spacing.xl,
            alignItems: 'center' as const,
            justifyContent: 'center' as const,
        },
        buttonSecondary: {
            backgroundColor: colors.surfaceSecondary,
            borderRadius: BorderRadius.md,
            paddingVertical: Spacing.md,
            paddingHorizontal: Spacing.xl,
            alignItems: 'center' as const,
            justifyContent: 'center' as const,
        },
        buttonOutline: {
            backgroundColor: 'transparent',
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: BorderRadius.md,
            paddingVertical: Spacing.md,
            paddingHorizontal: Spacing.xl,
            alignItems: 'center' as const,
            justifyContent: 'center' as const,
        },
        buttonGhost: {
            backgroundColor: 'transparent',
            borderRadius: BorderRadius.md,
            paddingVertical: Spacing.md,
            paddingHorizontal: Spacing.xl,
            alignItems: 'center' as const,
            justifyContent: 'center' as const,
        },
        buttonDanger: {
            backgroundColor: colors.danger,
            borderRadius: BorderRadius.md,
            paddingVertical: Spacing.md,
            paddingHorizontal: Spacing.xl,
            alignItems: 'center' as const,
            justifyContent: 'center' as const,
        },
        buttonTextPrimary: {
            color: colors.onPrimary,
            fontSize: Typography.sizes.md,
            fontWeight: Typography.weights.semibold,
        } as TextStyle,
        buttonTextSecondary: {
            color: colors.text,
            fontSize: Typography.sizes.md,
            fontWeight: Typography.weights.semibold,
        } as TextStyle,
        buttonTextGhost: {
            color: colors.primary,
            fontSize: Typography.sizes.md,
            fontWeight: Typography.weights.medium,
        } as TextStyle,

        // Inputs
        input: {
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: BorderRadius.md,
            paddingVertical: Spacing.md,
            paddingHorizontal: Spacing.lg,
            fontSize: Typography.sizes.md,
            color: colors.text,
        },
        inputFocused: {
            borderColor: colors.primary,
            borderWidth: 2,
        },
        inputError: {
            borderColor: colors.danger,
        },

        // Checkbox
        checkbox: {
            width: 22,
            height: 22,
            borderRadius: BorderRadius.sm,
            borderWidth: 2,
            borderColor: colors.border,
            alignItems: 'center' as const,
            justifyContent: 'center' as const,
        },
        checkboxChecked: {
            backgroundColor: colors.primary,
            borderColor: colors.primary,
        },

        // Section
        section: {
            backgroundColor: colors.surface,
            borderRadius: BorderRadius.lg,
            padding: Spacing.lg,
            marginBottom: Spacing.md,
        },

        // List item
        listItem: {
            flexDirection: 'row' as const,
            alignItems: 'center' as const,
            paddingVertical: Spacing.md,
            paddingHorizontal: Spacing.lg,
            borderBottomWidth: 1,
            borderBottomColor: colors.borderLight,
        },

        // Badge
        badge: {
            backgroundColor: colors.primarySoft,
            paddingVertical: Spacing.xs,
            paddingHorizontal: Spacing.sm,
            borderRadius: BorderRadius.full,
        },
        badgeText: {
            color: colors.primary,
            fontSize: Typography.sizes.xs,
            fontWeight: Typography.weights.semibold,
        } as TextStyle,

        // Divider
        divider: {
            height: 1,
            backgroundColor: colors.borderLight,
            marginVertical: Spacing.md,
        },
    });
}

// Compatibility alias
export const useNeuStyles = useFlatStyles;
export const useNeuColors = useFlatColors;
export const useNeuPresets = useFlatStyles;
