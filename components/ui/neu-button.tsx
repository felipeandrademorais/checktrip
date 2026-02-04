import { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    ViewStyle
} from 'react-native';

import { Spacing, Typography } from '@/constants/theme';
import { useFlatColors, useFlatStyles } from '@/hooks/use-flat-styles';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

type FlatButtonProps = {
    children: React.ReactNode;
    onPress?: () => void;
    variant?: ButtonVariant;
    disabled?: boolean;
    loading?: boolean;
    fullWidth?: boolean;
    icon?: React.ReactNode;
    style?: ViewStyle;
};

/**
 * Flat Design Button
 * 
 * Clean, solid color buttons with clear hierarchy.
 */
export function NeuButton({
    children,
    onPress,
    variant = 'secondary',
    disabled = false,
    loading = false,
    fullWidth = false,
    icon,
    style,
}: FlatButtonProps) {
    const colors = useFlatColors();
    const styles = useFlatStyles();
    const [pressed, setPressed] = useState(false);

    const getButtonStyle = (): ViewStyle => {
        const base: ViewStyle = {
            flexDirection: 'row',
            gap: Spacing.sm,
            opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
            ...(fullWidth && { width: '100%' }),
        };

        switch (variant) {
            case 'primary':
                return { ...base, ...styles.buttonPrimary };
            case 'secondary':
                return { ...base, ...styles.buttonSecondary };
            case 'outline':
                return { ...base, ...styles.buttonOutline };
            case 'ghost':
                return { ...base, ...styles.buttonGhost };
            case 'danger':
                return { ...base, ...styles.buttonDanger };
            default:
                return { ...base, ...styles.buttonSecondary };
        }
    };

    const getTextColor = (): string => {
        switch (variant) {
            case 'primary':
            case 'danger':
                return colors.onPrimary;
            case 'ghost':
                return colors.primary;
            default:
                return colors.text;
        }
    };

    return (
        <Pressable
            onPress={onPress}
            onPressIn={() => setPressed(true)}
            onPressOut={() => setPressed(false)}
            disabled={disabled || loading}
            style={[getButtonStyle(), style]}
        >
            {loading ? (
                <ActivityIndicator
                    size="small"
                    color={variant === 'primary' || variant === 'danger' ? colors.onPrimary : colors.primary}
                />
            ) : (
                <>
                    {icon}
                    <Text
                        style={[
                            localStyles.buttonText,
                            { color: getTextColor() },
                        ]}
                    >
                        {children}
                    </Text>
                </>
            )}
        </Pressable>
    );
}

const localStyles = StyleSheet.create({
    buttonText: {
        fontSize: Typography.sizes.md,
        fontWeight: Typography.weights.semibold,
    },
});
