import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import Animated, {
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

import { BorderRadius, Spacing, Typography } from '@/constants/theme';
import { useFlatColors } from '@/hooks/use-flat-styles';

type FlatCheckboxProps = {
    checked: boolean;
    onToggle: (checked: boolean) => void;
    label?: string;
    disabled?: boolean;
    style?: ViewStyle;
};

/**
 * Flat Design Checkbox
 * 
 * Clean checkbox with solid color fill when checked.
 */
export function NeuCheckbox({
    checked,
    onToggle,
    label,
    disabled = false,
    style,
}: FlatCheckboxProps) {
    const colors = useFlatColors();
    const progress = useSharedValue(checked ? 1 : 0);

    const handlePress = useCallback(() => {
        if (disabled) return;
        progress.value = withSpring(checked ? 0 : 1, {
            damping: 15,
            stiffness: 200,
        });
        onToggle(!checked);
    }, [checked, disabled, onToggle, progress]);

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
        transform: [{ scale: progress.value }],
    }));

    return (
        <Pressable
            onPress={handlePress}
            disabled={disabled}
            style={[
                localStyles.container,
                disabled && localStyles.disabled,
                style,
            ]}
        >
            <Animated.View style={[localStyles.checkbox, animatedBoxStyle]}>
                <Animated.View style={[localStyles.checkmarkWrap, animatedCheckStyle]}>
                    <FontAwesome6 name="check" size={12} color={colors.onPrimary} />
                </Animated.View>
            </Animated.View>
            {label && (
                <Text
                    style={[
                        localStyles.label,
                        { color: disabled ? colors.textMuted : colors.text },
                    ]}
                >
                    {label}
                </Text>
            )}
        </Pressable>
    );
}

const localStyles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    disabled: {
        opacity: 0.5,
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
    label: {
        fontSize: Typography.sizes.md,
    },
});
