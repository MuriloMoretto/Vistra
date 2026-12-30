import { Pressable, StyleSheet } from 'react-native';
import { colors, radius, spacing, touchHeight } from '../constants/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Kind = 'primary' | 'secondary' | 'danger' | 'dangerSoft';

const palette: Record<Kind, { bg: string; fg: string }> = {
  primary: { bg: colors.primary, fg: colors.onPrimary },
  secondary: { bg: colors.primarySoft, fg: colors.primary },
  /** Só para a ação que apaga. */
  danger: { bg: colors.leave, fg: colors.onPrimary },
  /** Leva à confirmação de apagar, mas ainda não apaga. */
  dangerSoft: { bg: colors.accentSoft, fg: colors.leave },
};

/** Botão grande, na largura toda. Use um só "primary" por tela. */
export function Button({
  label, onPress, icon, kind = 'primary',
}: { label: string; onPress: () => void; icon?: IconName; kind?: Kind }) {
  const { bg, fg } = palette[kind];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg },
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
