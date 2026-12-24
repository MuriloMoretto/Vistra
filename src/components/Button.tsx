import { Pressable, StyleSheet } from 'react-native';
import { colors, radius, spacing, touchHeight } from '../constants/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/** Botão grande, na largura toda. Use um só "primary" por tela. */
export function Button({
  label, onPress, icon, kind = 'primary',
}: { label: string; onPress: () => void; icon?: IconName; kind?: 'primary' | 'secondary' }) {
  const fg = kind === 'primary' ? colors.onPrimary : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: kind === 'primary' ? colors.primary : colors.primarySoft },
        pressed && { opacity: 0.8 },
      ]}
    >
      {icon ? <Icon name={icon} size={24} color={fg} /> : null}
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touchHeight, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 10, paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
  },
  label: { fontSize: 20, lineHeight: 26, fontWeight: '700', textAlign: 'center', flexShrink: 1 },
});
