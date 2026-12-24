import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../constants/theme';
import { Icon } from './Icon';
import { Text } from './Text';

/** Aviso que pede atenção, com uma ação opcional. */
export function Notice({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <View style={styles.box}>
      <View style={styles.row}>
        <Icon name="alert" color={colors.warn} />
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={styles.text}>{text}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.warnSoft, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { flex: 1, fontWeight: '700', color: colors.warn },
  text: { color: colors.text },
});
