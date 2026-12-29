import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, font } from '../constants/theme';
import { getStats } from '../services/performance';
import { formatBytes, formatCount, formatDuration, plural } from '../utils/format';
import { Text } from './Text';

/** Tempo da última contagem e da última busca desde que o app foi aberto. */
export function Performance() {
  const [{ lastCount, lastSearch }, setStats] = useState(getStats);
  useFocusEffect(useCallback(() => setStats(getStats()), []));

  return (
    <>
      <View>
        <Text style={styles.bold}>Última contagem</Text>
        <Text style={styles.soft}>
          {lastCount
            ? `${plural(lastCount.files, 'arquivo', 'arquivos')} em ${formatDuration(lastCount.ms)}.`
            : 'Ainda não terminou.'}
        </Text>
      </View>
      <View>
        <Text style={styles.bold}>Última busca de cópias</Text>
        <Text style={styles.soft}>
          {lastSearch
            ? `${plural(lastSearch.files, 'arquivo', 'arquivos')} em ${formatDuration(lastSearch.ms)}. Com o mesmo tamanho: ${formatCount(lastSearch.sameSize)}. Lidos agora só no começo: ${formatCount(lastSearch.headsRead)}. Lidos agora por inteiro: ${formatCount(lastSearch.contentsRead)} (${formatBytes(lastSearch.bytesRead)}).`
            : 'Nenhuma desde que o app foi aberto.'}
        </Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  bold: { fontWeight: '700' },
  soft: { fontSize: font.small, lineHeight: 24, color: colors.textSoft },
});
