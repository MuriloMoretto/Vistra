import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, font, radius, spacing } from '../constants/theme';
import type { CopyGroup, CopyItem, Keep } from '../types';
import { formatBytes, formatDate } from '../utils/format';
import { Button } from './Button';
import { Icon } from './Icon';
import { Text } from './Text';

/**
 * Um grupo de cópias. Tocar em uma cópia faz ela ficar no lugar da outra. O memo evita redesenhar
 * todos os grupos a cada toque.
 */
export const CopyGroupCard = memo(function CopyGroupCard({
  group, keep, onChoose, onDelete,
}: {
  group: CopyGroup;
  keep: Keep;
  onChoose: (groupId: string, keep: Keep) => void;
  /** Ausente quando não é seguro apagar. */
  onDelete?: (group: CopyGroup) => void;
}) {
  const leaving = group.items.length - 1;
  const video = group.items[0].isVideo;
  return (
    <View style={styles.card}>
      <View>
        <Text style={styles.title}>{group.items.length} {video ? 'vídeos iguais' : 'fotos iguais'}</Text>
        <Text style={styles.soft}>{formatBytes(group.bytes)} cada</Text>
      </View>
      <View style={styles.items} accessibilityRole="radiogroup">
        {group.items.map((item) => (
          <CopyRow key={item.id} item={item} stays={keep === 'all' || keep === item.id} onPress={() => onChoose(group.id, item.id)} />
        ))}
      </View>
      <Button
        kind="secondary"
        label={keep === 'all' ? 'Escolher só uma' : 'Manter todas'}
        onPress={() => onChoose(group.id, keep === 'all' ? group.suggestedId : 'all')}
      />
      {onDelete && keep !== 'all' ? (
        <Button
          kind="dangerSoft"
          label={leaving === 1 ? 'Apagar só esta cópia' : `Apagar só estas ${leaving} cópias`}
          onPress={() => onDelete(group)}
        />
      ) : null}
    </View>
  );
});

function CopyRow({ item, stays, onPress }: { item: CopyItem; stays: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: stays }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, stays ? styles.rowStays : styles.rowLeaves, pressed && { opacity: 0.8 }]}
    >
      <View style={styles.rowTop}>
        <View>
          <Image source={{ uri: item.id }} recyclingKey={item.id} contentFit="cover" autoplay={false} style={styles.thumb} />
          {item.isVideo ? (
            <View style={styles.videoBadge}><Icon name="video" size={20} color={colors.onPrimary} /></View>
          ) : null}
        </View>
        <View style={styles.info}>
          <View style={[styles.tag, { backgroundColor: stays ? colors.primary : colors.accentSoft }]}>
            {stays ? <Icon name="check" size={18} color={colors.onPrimary} /> : null}
            <Text style={[styles.tagText, { color: stays ? colors.onPrimary : colors.leave }]}>
              {stays ? 'Esta fica' : 'Esta sai'}
            </Text>
          </View>
          <Text style={styles.folder} numberOfLines={2}>{item.folder}</Text>
          {item.date ? <Text style={styles.soft}>{formatDate(item.date)}</Text> : null}
        </View>
      </View>
      {item.isWhatsApp && !stays ? (
        <Text style={styles.warn}>É do WhatsApp. Se sair, pode não abrir mais na conversa.</Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.md },
  title: { fontSize: 22, lineHeight: 30, fontWeight: '700' },
  soft: { fontSize: font.small, lineHeight: 24, color: colors.textSoft },
  items: { gap: 10 },
  row: { borderRadius: radius.md, borderWidth: 2, padding: 10, gap: spacing.sm },
  rowStays: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  rowLeaves: { borderColor: colors.border, backgroundColor: colors.surface },
  rowTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  thumb: { width: 104, height: 104, borderRadius: 10, backgroundColor: colors.border },
  videoBadge: { position: 'absolute', left: 6, bottom: 6, padding: 4, borderRadius: 8, backgroundColor: colors.primaryDark },
  info: { flex: 1, alignItems: 'flex-start', gap: 2 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3, marginBottom: 2 },
  tagText: { fontSize: font.small, lineHeight: 24, fontWeight: '700' },
  folder: { fontWeight: '700' },
  warn: { fontSize: font.small, lineHeight: 24, color: colors.warn },
});
