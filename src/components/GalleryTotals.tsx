import { StyleSheet, View } from 'react-native';
import { colors, font, radius, spacing } from '../constants/theme';
import type { GallerySummary, MediaTotals } from '../types';
import { formatBytes, plural, splitBytes } from '../utils/format';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/** Número principal, para dentro do cabeçalho: o espaço total e a quantidade de arquivos. */
export function TotalSpace({ summary }: { summary: GallerySummary }) {
  const { value, unit } = splitBytes(summary.photos.bytes + summary.videos.bytes);
  return (
    <View style={styles.hero}>
      <Text style={styles.heroLabel}>Suas fotos e vídeos ocupam</Text>
      <Text style={styles.heroValue} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
        {value} <Text style={styles.heroUnit}>{unit}</Text>
      </Text>
      <Text style={styles.heroLabel}>
        em {plural(summary.photos.count + summary.videos.count, 'arquivo', 'arquivos')}
      </Text>
    </View>
  );
}

function Row({ icon, label, totals, color }: { icon: IconName; label: string; totals: MediaTotals; color: string }) {
  return (
    <View style={styles.row}>
      <View style={[styles.rowIcon, { backgroundColor: color }]}>
        <Icon name={icon} color={colors.primaryDark} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowSize}>{formatBytes(totals.bytes)}</Text>
    </View>
  );
}

/** Divisão entre fotos e vídeos. A barra usa as mesmas cores das linhas. */
export function Breakdown({ summary }: { summary: GallerySummary }) {
  const { photos, videos } = summary;
  return (
    <View style={styles.card}>
      <View style={styles.bar} importantForAccessibility="no-hide-descendants">
        <View style={{ flex: photos.bytes, backgroundColor: PHOTO_COLOR }} />
        <View style={{ flex: videos.bytes, backgroundColor: colors.accent }} />
      </View>
      <Row icon="photo" label={plural(photos.count, 'foto', 'fotos')} totals={photos} color={PHOTO_COLOR} />
      <Row icon="video" label={plural(videos.count, 'vídeo', 'vídeos')} totals={videos} color={colors.accent} />
    </View>
  );
}

const PHOTO_COLOR = '#7CC4BC';

const styles = StyleSheet.create({
  hero: { marginTop: spacing.lg },
  heroLabel: { color: colors.onPrimarySoft, fontSize: font.body },
  heroValue: { color: colors.onPrimary, fontSize: font.hero, lineHeight: font.hero * 1.2, fontWeight: '700' },
  heroUnit: { color: colors.onPrimary, fontSize: 32, fontWeight: '700' },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.md },
  bar: { height: 14, borderRadius: 7, overflow: 'hidden', flexDirection: 'row', gap: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  rowLabel: { flex: 1, fontSize: 20 },
  rowSize: { fontSize: 20, fontWeight: '700' },
});
