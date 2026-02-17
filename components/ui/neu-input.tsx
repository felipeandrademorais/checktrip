import { useCallback, useState } from "react";
import {
    Pressable,
    Text,
    TextInput,
    TextInputProps,
    TextStyle,
    View,
    ViewStyle,
} from "react-native";

import { IconSymbol } from "@/components/ui/icon-symbol";
import { Spacing, Typography } from "@/constants/theme";
import { useFlatColors, useFlatStyles } from "@/hooks/use-flat-styles";

interface FlatInputProps extends TextInputProps {
    label?: string;
    error?: string;
    containerStyle?: ViewStyle;
    icon?: React.ReactNode;
    isSecureTextEntry?: boolean;
}

export function NeuInput({
    label,
    error,
    containerStyle,
    icon,
    isSecureTextEntry = false,
    ...inputProps
}: Readonly<FlatInputProps>) {
    const colors = useFlatColors();
    const styles = useFlatStyles();
    const [secureTextEntry, setSecureTextEntry] = useState(isSecureTextEntry);
    const toggleSecure = useCallback(() => setSecureTextEntry((v) => !v), []);

    const inputContainerStyle: TextStyle = {
        ...styles.input,
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.sm,
        minHeight: 50,
        ...(error && {
            borderColor: colors.danger,
        }),
    };

    return (
        <View style={containerStyle}>
            {label && (
                <Text
                    style={{
                        fontSize: Typography.sizes.sm,
                        fontWeight: Typography.weights.medium,
                        marginBottom: Spacing.xs,
                        color: colors.textSecondary,
                    }}
                >
                    {label}
                </Text>
            )}
            {icon && <View>{icon}</View>}
            <TextInput
                {...inputProps}
                style={inputContainerStyle}
                placeholderTextColor={colors.textMuted}
                secureTextEntry={secureTextEntry}
            />
            {isSecureTextEntry && (
                <Pressable onPress={toggleSecure}>
                    <IconSymbol
                        name={secureTextEntry ? "eye.slash.fill" : "eye.fill"}
                        size={20}
                        color={colors.textMuted}
                    />
                </Pressable>
            )}
            {error && <Text style={{ color: colors.danger }}>{error}</Text>}
        </View>
    );
}
