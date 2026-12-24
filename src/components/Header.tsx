import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IS_TEST_MODE, TEST_FOLDER } from '../constants/build';
import { colors, font, radius, spacing } from '../constants/theme';
import { Logo } from './Logo';
import { Text } from './Text';

/** Topo da tela, com a marca. No modo de teste, deixa claro que só a pasta de teste aparece. */
export function Header({ children }: { children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
      <View style={styles.brand}>
        <Logo size={34} />
        <Text style={styles.name}>Vistra</Text>
      </View>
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
  test: {
    alignSelf: 'flex-start', marginTop: spacing.sm, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8,
    overflow: 'hidden', backgroundColor: colors.accent, color: colors.primaryDark, fontSize: font.small, fontWeight: '700',
  },
});
