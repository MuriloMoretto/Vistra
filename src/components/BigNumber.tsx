import { StyleSheet, View } from 'react-native';
import { colors, font, spacing } from '../constants/theme';
import { splitBytes } from '../utils/format';
import { Text } from './Text';

/** Espaço em destaque, para dentro do cabeçalho. */
export function BigNumber({ before, bytes, after }: { before: string; bytes: number; after: string }) {
  const { value, unit } = splitBytes(bytes);
  return (
    <View style={styles.box}>
      <Text style={styles.label}>{before}</Text>
      <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
        {value} <Text style={styles.unit}>{unit}</Text>
      </Text>
      <Text style={styles.label}>{after}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: spacing.md },
  label: { color: colors.onPrimarySoft },
  value: { color: colors.onPrimary, fontSize: font.hero, lineHeight: font.hero * 1.2, fontWeight: '700' },
  unit: { color: colors.onPrimary, fontSize: 32, fontWeight: '700' },
});
