import { useRouter } from 'expo-router';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { AccessRequest } from '../components/AccessRequest';
import { Button } from '../components/Button';
import { Breakdown, TotalSpace } from '../components/GalleryTotals';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { Notice } from '../components/Notice';
import { Text } from '../components/Text';
import { Working } from '../components/Working';
import { IS_TEST_MODE, TEST_FOLDER } from '../constants/build';
import { colors, font, spacing } from '../constants/theme';
import { useGallery } from '../hooks/useGallery';
import type { GalleryAccess, GallerySummary } from '../types';
import { plural } from '../utils/format';

const isEmpty = (s: GallerySummary) => s.photos.count + s.videos.count === 0;

export default function HomeScreen() {
  const { state, askAccess, reload } = useGallery();

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: spacing.lg }}>
        <Header>{state.phase === 'ready' && !isEmpty(state.summary) ? <TotalSpace summary={state.summary} /> : null}</Header>
        <View style={styles.content}>
          {state.phase === 'noAccess' ? <AccessRequest canAskAgain={state.canAskAgain} onAsk={askAccess} /> : null}

          {state.phase === 'reading' ? (
            <Working title="Contando suas fotos e vídeos" progress={state.progress} />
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
      <Footer active="inicio" />
    </View>
  );
}

function Totals({ access, summary, onReload }: { access: GalleryAccess; summary: GallerySummary; onReload: () => void }) {
  const router = useRouter();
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

      {isEmpty(summary) ? null : (
        <Button label="Procurar cópias" icon="search" onPress={() => router.push('/copias')} />
      )}
      <Button label="Atualizar" icon="refresh" kind="secondary" onPress={onReload} />
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg },
  small: { fontSize: font.small, color: colors.textSoft },
});
