import { ActivityIndicator, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccessRequest } from '../components/AccessRequest';
import { Button } from '../components/Button';
import { Breakdown, TotalSpace } from '../components/GalleryTotals';
import { Header } from '../components/Header';
import { Notice } from '../components/Notice';
import { Text } from '../components/Text';
import { IS_TEST_MODE, TEST_FOLDER } from '../constants/build';
import { colors, font, spacing } from '../constants/theme';
import { useGallery } from '../hooks/useGallery';
import type { GalleryAccess, GallerySummary } from '../types';
import { formatCount, plural } from '../utils/format';

const isEmpty = (s: GallerySummary) => s.photos.count + s.videos.count === 0;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { state, askAccess, reload } = useGallery();

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}>
      <Header>{state.phase === 'ready' && !isEmpty(state.summary) ? <TotalSpace summary={state.summary} /> : null}</Header>
      <View style={styles.content}>
        {state.phase === 'noAccess' ? <AccessRequest canAskAgain={state.canAskAgain} onAsk={askAccess} /> : null}

        {state.phase === 'reading' ? (
          <View style={styles.reading} accessibilityLiveRegion="polite">
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.readingTitle}>Contando suas fotos e vídeos</Text>
            {state.progress ? (
              <Text>{formatCount(state.progress.done)} de {formatCount(state.progress.total)}</Text>
            ) : null}
          </View>
        ) : null}

        {state.phase === 'ready' ? <Totals access={state.access} summary={state.summary} onReload={reload} /> : null}

        {state.phase === 'error' ? (
          <>
            <Notice title="Não foi possível ler a galeria" text={`Tente de novo. Detalhe do erro: ${state.message}`} />
            <Button label="Tentar de novo" icon="refresh" onPress={reload} />
          </>
        ) : null}
      </View>
    </ScrollView>
  );
}

function Totals({ access, summary, onReload }: { access: GalleryAccess; summary: GallerySummary; onReload: () => void }) {
  return (
    <>
      {access === 'partial' ? (
        <Notice
          title="Você liberou só algumas fotos"
          text="Os números abaixo estão incompletos. Para ver tudo, abra as configurações, toque em Permissões, depois em Fotos e vídeos, e permita todas."
        >
          <Button label="Abrir configurações" kind="secondary" onPress={() => Linking.openSettings()} />
        </Notice>
      ) : null}

      {isEmpty(summary) ? (
        <Text>
          {IS_TEST_MODE
            ? `Nenhum arquivo de teste encontrado. Copie as pastas ${TEST_FOLDER} para a pasta Pictures do celular e toque em Atualizar.`
            : 'Nenhuma foto ou vídeo encontrado neste celular.'}
        </Text>
      ) : (
        <Breakdown summary={summary} />
      )}

      {summary.unreadable > 0 ? (
        <Text style={styles.small}>
          Não foi possível ler o tamanho de {plural(summary.unreadable, 'arquivo', 'arquivos')}, então o total pode ser um pouco maior.
        </Text>
      ) : null}

      <Button label="Atualizar" icon="refresh" kind="secondary" onPress={onReload} />
    </>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg },
  reading: { alignItems: 'center', gap: 12, paddingVertical: spacing.xl },
  readingTitle: { fontSize: 22, lineHeight: 30, fontWeight: '700', textAlign: 'center' },
  small: { fontSize: font.small, color: colors.textSoft },
});
