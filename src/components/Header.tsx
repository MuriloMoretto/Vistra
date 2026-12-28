import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IS_TEST_MODE, TEST_FOLDER } from '../constants/build';
import { colors, font, radius, spacing } from '../constants/theme';
import { Icon } from './Icon';
import { Logo } from './Logo';
import { Text } from './Text';

/** Topo da tela, com a marca ou o botão Voltar. No modo de teste, deixa claro que só a pasta de teste aparece. */
export function Header({ children, onBack, title = 'Vistra' }: { children?: ReactNode; onBack?: () => void; title?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
      {onBack ? (
        <Pressable accessibilityRole="button" onPress={onBack} style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}>
          <Icon name="back" size={28} color={colors.onPrimary} />
          <Text style={styles.backLabel}>Voltar</Text>
        </Pressable>
      ) : (
        <View style={styles.brand}>
          <Logo size={34} />
          <Text style={styles.name}>{title}</Text>
        </View>
      )}
      {IS_TEST_MODE ? <Text style={styles.test}>Modo de teste: só a pasta {TEST_FOLDER}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.primary, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { color: colors.onPrimary, fontSize: 26, lineHeight: 32, fontWeight: '700' },
  back: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 10, minHeight: 48, paddingRight: spacing.lg },
  backLabel: { color: colors.onPrimary, fontSize: 22, lineHeight: 30, fontWeight: '700' },
  test: {
    alignSelf: 'flex-start', marginTop: spacing.sm, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8,
    overflow: 'hidden', backgroundColor: colors.accent, color: colors.primaryDark, fontSize: font.small, fontWeight: '700',
  },
});
