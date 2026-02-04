import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { useFlatColors } from '@/hooks/use-flat-styles';
import { useThemeColor } from '@/hooks/use-theme-color';

type PasswordInputProps = Readonly<{
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  editable?: boolean;
}>;

export function PasswordInput({
  value,
  onChangeText,
  placeholder = 'Password',
  editable = true,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const colors = useFlatColors();
  const iconColor = useThemeColor({}, 'icon');

  const toggleVisible = useCallback(() => {
    setVisible((v) => !v);
  }, []);

  return (
    <View style={styles.wrapper}>
      <TextInput
        style={[styles.input, { borderColor: colors.border }]}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={!visible}
        editable={editable}
      />
      <Pressable
        onPress={toggleVisible}
        style={styles.eyeButton}
        hitSlop={12}
        accessibilityLabel={visible ? 'Hide password' : 'Show password'}
      >
        <IconSymbol
          name={visible ? 'eye.slash.fill' : 'eye.fill'}
          size={22}
          color={iconColor}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    paddingRight: 48,
    fontSize: 16,
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
});
