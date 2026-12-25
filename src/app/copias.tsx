import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { CopyGroupCard } from '../components/CopyGroupCard';
import { Header } from '../components/Header';
import { Notice } from '../components/Notice';
import { Text } from '../components/Text';
import { Working } from '../components/Working';
import { colors, font, spacing } from '../constants/theme';
import { useCopies } from '../hooks/useCopies';
import type { CopySearchResult, Keep } from '../types';
import { keepOf, reclaimable, type Choices } from '../utils/copies';
import { plural, splitBytes } from '../utils/format';

export default function CopiesScreen() {
  const router = useRouter();
  const { state, retry } = useCopies();
  const goBack = () => router.back();

  if (state.phase === 'ready' && state.result.groups.length > 0) {
    return <Review result={state.result} onBack={goBack} />;
  }
  return (
    <ScrollView>
      <Header onBack={goBack} />
      <View style={styles.content}>
        {state.phase === 'searching' ? (
          <Working
            title={state.progress?.step === 'contents' ? 'Comparando os arquivos parecidos no tamanho' : 'Procurando cópias'}
            progress={state.progress}
          />
        ) : null}
        {state.phase === 'ready' ? (
          <>
            <Text style={styles.title}>Nenhuma cópia encontrada</Text>
            <Text>Não há fotos nem vídeos idênticos entre os arquivos que o Vistra pode ver.</Text>
            <Warnings result={state.result} />
          </>
        ) : null}
        {state.phase === 'error' ? (
          <>
            <Notice title="Não foi possível procurar as cópias" text={`Tente de novo. Detalhe do erro: ${state.message}`} />
            <Button label="Tentar de novo" icon="refresh" onPress={retry} />
          </>
        ) : null}
      </View>
    </ScrollView>
  );
}

function Review({ result, onBack }: { result: CopySearchResult; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const [choices, setChoices] = useState<Choices>({});
  const choose = useCallback((groupId: string, keep: Keep) => setChoices((c) => ({ ...c, [groupId]: keep })), []);

  const { count, bytes } = reclaimable(result.groups, choices);
  const { value, unit } = splitBytes(bytes);

  return (
    <FlatList
      data={result.groups}
      extraData={choices}
      keyExtractor={(group) => group.id}
      contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}
      ItemSeparatorComponent={Separator}
      renderItem={({ item }) => (
        <View style={styles.side}>
          <CopyGroupCard group={item} keep={keepOf(item, choices)} onKeep={(keep) => choose(item.id, keep)} />
        </View>
      )}
      ListHeaderComponent={
        <>
          <Header onBack={onBack}>
            <View style={styles.hero}>
              <Text style={styles.heroLabel}>Você pode liberar</Text>
              <Text style={styles.heroValue} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.3}>
                {value} <Text style={styles.heroUnit}>{unit}</Text>
              </Text>
              <Text style={styles.heroLabel}>tirando {plural(count, 'cópia', 'cópias')}</Text>
            </View>
          </Header>
          <View style={styles.content}>
            <Text>Estes arquivos são idênticos. Toque na cópia que você quer manter.</Text>
            <Warnings result={result} />
          </View>
        </>
      }
      ListFooterComponent={<Text style={styles.footer}>Nada foi apagado. Nesta versão, o Vistra só mostra as cópias.</Text>}
    />
  );
}

function Warnings({ result }: { result: CopySearchResult }) {
  return (
    <>
      {result.locationHidden ? (
        <Notice
          title="Comparação incompleta"
          text="O Android não deixou ler o local gravado nas fotos. Duas fotos que só mudam nesse dado podem aparecer como iguais."
        />
      ) : null}
      {result.unreadable > 0 ? (
        <Text style={styles.small}>
          Não foi possível ler {plural(result.unreadable, 'arquivo', 'arquivos')}, então pode haver mais cópias.
        </Text>
      ) : null}
    </>
  );
}

const Separator = () => <View style={{ height: spacing.md }} />;

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  side: { paddingHorizontal: spacing.md },
  title: { fontSize: font.title, lineHeight: 33, fontWeight: '700' },
  hero: { marginTop: spacing.md },
  heroLabel: { color: colors.onPrimarySoft },
  heroValue: { color: colors.onPrimary, fontSize: font.hero, lineHeight: font.hero * 1.2, fontWeight: '700' },
  heroUnit: { color: colors.onPrimary, fontSize: 32, fontWeight: '700' },
  footer: { padding: spacing.lg, textAlign: 'center', color: colors.textSoft },
  small: { fontSize: font.small, color: colors.textSoft },
});
