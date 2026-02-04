import { useCallback, useState } from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    View,
    ViewStyle,
} from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Spacing, Typography } from '@/constants/theme';
import { useFlatColors, useFlatStyles } from '@/hooks/use-flat-styles';

interface FlatInputProps extends TextInputProps {
    label?: string;
    error?: string;
    containerStyle?: ViewStyle;
    icon?: React.ReactNode;
}

/**
 * Flat Design Input
 * 
 * Clean input with border styling and focus state.
 */
export function NeuInput({
    label,
    error,
    containerStyle,
    icon,
    secureTextEntry: secureTextEntryProp = false,
    ...inputProps
}: FlatInputProps) {
    const colors = useFlatColors();
    const styles = useFlatStyles();
    const [isFocused, setIsFocused] = useState(false);
    const [secureTextEntry, setSecureTextEntry] = useState(secureTextEntryProp);

    const handleFocus = useCallback(() => setIsFocused(true), []);
    const handleBlur = useCallback(() => setIsFocused(false), []);
    const toggleSecure = useCallback(() => setSecureTextEntry((v) => !v), []);

    const inputContainerStyle: ViewStyle = {
        ...styles.input,
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        paddingVertical: 0,
        minHeight: 50,
        ...(isFocused && {
            borderColor: colors.primary,
            borderWidth: 2,
        }),
        ...(error && {
            borderColor: colors.danger,
        }),
    };

    return (
        <View style={[localStyles.container, containerStyle]}>
            {label && (
                <Text style={[localStyles.label, { color: colors.textSecondary }]}>
                    {label}
                </Text>
            )}
            <View style={inputContainerStyle}>
                {icon && <View style={localStyles.iconContainer}>{icon}</View>}
                <TextInput
                    {...inputProps}
                    style={[
                        localStyles.input,
                        { color: colors.text },
                        icon ? localStyles.inputWithIcon : null,
                        secureTextEntryProp ? localStyles.inputWithToggle : null,
                    ]}
                    placeholderTextColor={colors.textMuted}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    secureTextEntry={secureTextEntry}
                />
                {secureTextEntryProp && (
                    <Pressable onPress={toggleSecure} style={localStyles.toggleButton}>
                        <IconSymbol
                            name={secureTextEntry ? 'eye.slash.fill' : 'eye.fill'}
                            size={20}
                            color={colors.textMuted}
                        />
                    </Pressable>
                )}
            </View>
            {error && (
                <Text style={[localStyles.error, { color: colors.danger }]}>{error}</Text>
            )}
        </View>
    );
}

const localStyles = StyleSheet.create({
    container: {
        gap: Spacing.xs,
    },
    label: {
        fontSize: Typography.sizes.sm,
        fontWeight: Typography.weights.medium,
        marginBottom: Spacing.xs,
    },
    input: {
        flex: 1,
        fontSize: Typography.sizes.md,
        paddingVertical: Spacing.md,
    },
    inputWithIcon: {
        paddingLeft: 0,
    },
    inputWithToggle: {
        paddingRight: 0,
    },
    iconContainer: {
        paddingLeft: Spacing.md,
    },
    toggleButton: {
        padding: Spacing.md,
    },
    error: {
        fontSize: Typography.sizes.sm,
        marginTop: Spacing.xs,
    },
});
