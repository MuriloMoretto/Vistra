import { useKeepAwake } from 'expo-keep-awake';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors, spacing } from '../constants/theme';
import type { Progress } from '../services/gallery';
import { formatCount } from '../utils/format';
import { Text } from './Text';

/** Trabalho em andamento, com a contagem quando ela já é conhecida. Mantém a tela acesa. */
export function Working({ title, progress }: { title: string; progress: Progress | null }) {
  // Com a tela apagada, o Android pausa o app e a contagem para no meio.
  useKeepAwake();
  return (
    <View style={styles.box}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.title} accessibilityLiveRegion="polite">{title}</Text>
      {progress ? <Text>{formatCount(progress.done)} de {formatCount(progress.total)}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 12, paddingVertical: spacing.xl },
  title: { fontSize: 22, lineHeight: 30, fontWeight: '700', textAlign: 'center' },
});
