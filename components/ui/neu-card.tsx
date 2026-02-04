import { useState } from 'react';
import { Pressable, View, ViewStyle } from 'react-native';

import { BorderRadius, Spacing } from '@/constants/theme';
import { useFlatStyles } from '@/hooks/use-flat-styles';

type FlatCardProps = {
    children: React.ReactNode;
    style?: ViewStyle;
    pressable?: boolean;
    onPress?: () => void;
    elevated?: boolean;
    padding?: keyof typeof Spacing;
    borderRadius?: keyof typeof BorderRadius;
};

/**
 * Flat Design Card
 * 
 * Clean card with subtle border or shadow.
 */
export function NeuCard({
    children,
    style,
    pressable = false,
    onPress,
    elevated = false,
    padding = 'lg',
    borderRadius = 'lg',
}: FlatCardProps) {
    const styles = useFlatStyles();
    const [pressed, setPressed] = useState(false);

    const cardStyle: ViewStyle = {
        ...(elevated ? styles.cardElevated : styles.card),
        padding: Spacing[padding],
        borderRadius: BorderRadius[borderRadius],
        opacity: pressed ? 0.9 : 1,
        ...style,
    };

    if (pressable) {
        return (
            <Pressable
                onPress={onPress}
                onPressIn={() => setPressed(true)}
                onPressOut={() => setPressed(false)}
                style={cardStyle}
            >
                {children}
            </Pressable>
        );
    }

    return <View style={cardStyle}>{children}</View>;
}
