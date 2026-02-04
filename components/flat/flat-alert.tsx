import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Animated,
  TouchableOpacity,
} from 'react-native';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { useFlatColors } from '@/hooks/use-flat-styles';
import { BorderRadius, Spacing, Typography } from '@/constants/theme';

interface FlatAlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  onClose?: () => void;
  visible: boolean;
}

export const FlatAlert = ({
  type,
  title,
  message,
  onClose,
  visible,
}: FlatAlertProps) => {
  const colors = useFlatColors();
  const [opacity] = React.useState(() => new Animated.Value(0));
  const [mounted, setMounted] = React.useState(visible);

  React.useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setMounted(false));
    }
  }, [visible, opacity]);

  if (!mounted) return null;

  const getAlertConfig = () => {
    switch (type) {
      case 'success':
        return {
          bg: colors.successSoft,
          border: colors.success,
          text: colors.success,
          icon: 'circle-check' as const,
        };
      case 'error':
        return {
          bg: colors.dangerSoft,
          border: colors.danger,
          text: colors.danger,
          icon: 'circle-exclamation' as const,
        };
      case 'warning':
        return {
          bg: colors.warningSoft,
          border: colors.warning,
          text: colors.warning,
          icon: 'triangle-exclamation' as const,
        };
      case 'info':
      default:
        return {
          bg: colors.infoSoft,
          border: colors.info,
          text: colors.info,
          icon: 'circle-info' as const,
        };
    }
  };

  const config = getAlertConfig();

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: config.bg,
          borderColor: config.border,
          opacity: opacity,
        },
      ]}
    >
      <View style={styles.iconContainer}>
        <FontAwesome6 name={config.icon} size={24} color={config.text} />
      </View>
      <View style={styles.content}>
        <Text style={[styles.title, { color: config.text }]}>{title}</Text>
        {message && (
          <Text style={[styles.message, { color: config.text }]}>{message}</Text>
        )}
      </View>
      {onClose && (
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <FontAwesome6 name="xmark" size={20} color={config.text} />
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderLeftWidth: 4,
    marginVertical: Spacing.sm,
    alignItems: 'flex-start',
  },
  iconContainer: {
    marginRight: Spacing.md,
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.bold,
  },
  message: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
    opacity: 0.9,
  },
  closeButton: {
    marginLeft: Spacing.sm,
  },
});
