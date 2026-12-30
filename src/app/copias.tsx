import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BigNumber } from '../components/BigNumber';
import { Button } from '../components/Button';
import { CopyGroupCard } from '../components/CopyGroupCard';
import { ConfirmDeletion, DeletingCopies, DeletionDone } from '../components/DeletionSteps';
import { Header } from '../components/Header';
import { Notice } from '../components/Notice';
import { Text } from '../components/Text';
import { Working } from '../components/Working';
import { colors, font, spacing } from '../constants/theme';
import { useCopies } from '../hooks/useCopies';
import { useDeletion } from '../hooks/useDeletion';
import type { CopyGroup, CopySearchResult, Keep } from '../types';
import { keepOf, reclaimable, type Choices } from '../utils/copies';
import { formatCount, plural } from '../utils/format';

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
            title={state.progress?.step === 'contents' ? 'Conferindo as possíveis cópias' : 'Procurando cópias'}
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
  const [groups, setGroups] = useState(result.groups);
  const [choices, setChoices] = useState<Choices>({});
  const choose = useCallback((groupId: string, keep: Keep) => setChoices((c) => ({ ...c, [groupId]: keep })), []);
  // Grupos que já passaram pela exclusão saem da lista. Os que ficaram em "Manter todas" continuam.
  const removeProcessed = useCallback(
    (processed: CopyGroup[]) => {
      const ids = new Set(processed.filter((g) => keepOf(g, choices) !== 'all').map((g) => g.id));
      setGroups((current) => current.filter((g) => !ids.has(g.id)));
    },
    [choices],
  );
  const { state, ask, review, confirm } = useDeletion(choices, removeProcessed);
  const { phase } = state;
  const askOne = useCallback((group: CopyGroup) => ask([group]), [ask]);

  // Botão Voltar do celular: volta para a revisão; durante a exclusão, não faz nada.
  const canReview = phase === 'confirming' || (phase === 'done' && groups.length > 0);
  useEffect(() => {
    if (!canReview && phase !== 'deleting') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canReview) review();
      return true;
    });
    return () => sub.remove();
  }, [canReview, phase, review]);

  const { count, bytes } = reclaimable(groups, choices);
  // Sem a localização, a comparação não é exata, e o Vistra não apaga na dúvida.
  const safeToDelete = !result.locationHidden;

  return (
    <View style={styles.screen}>
      {/* A lista continua montada por baixo das outras etapas, para não perder a posição da rolagem. */}
      <View style={styles.screen} importantForAccessibility={phase === 'reviewing' ? 'auto' : 'no-hide-descendants'}>
        <FlatList
          data={groups}
          extraData={choices}
          keyExtractor={(group) => group.id}
          // Poucos grupos de cada vez: cada um carrega várias miniaturas.
          initialNumToRender={3}
          maxToRenderPerBatch={4}
          windowSize={7}
          contentContainerStyle={{ paddingBottom: spacing.lg }}
          ItemSeparatorComponent={Separator}
          renderItem={({ item }) => (
            <View style={styles.side}>
              <CopyGroupCard
                group={item} keep={keepOf(item, choices)} onChoose={choose} onDelete={safeToDelete ? askOne : undefined}
              />
            </View>
          )}
          ListHeaderComponent={
            <>
              <Header onBack={onBack}>
                <BigNumber before="Você pode liberar" bytes={bytes} after={`tirando ${plural(count, 'cópia', 'cópias')}`} />
              </Header>
              <View style={styles.content}>
                <Text>
                  {plural(groups.length, 'grupo', 'grupos')} de arquivos idênticos. Toque na cópia que você quer manter.
                </Text>
                <Warnings result={result} />
              </View>
            </>
          }
        />
        {count > 0 && safeToDelete ? (
          <View style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
            <Button label={count === 1 ? 'Apagar 1 cópia' : `Apagar todas as ${formatCount(count)} cópias`} onPress={() => ask(groups)} />
          </View>
        ) : null}
      </View>

      {state.phase === 'reviewing' ? null : (
        <View style={styles.step}>
          {state.phase === 'confirming' ? (
            <ConfirmDeletion
              {...reclaimable(state.groups, choices)}
              problem={state.problem}
              onConfirm={() => confirm(state.groups)}
              onBack={review}
            />
          ) : null}
          {state.phase === 'deleting' ? <DeletingCopies progress={state.progress} /> : null}
          {state.phase === 'done' ? (
            <DeletionDone result={state.result} remaining={groups.length} onContinue={review} onFinish={onBack} />
          ) : null}
        </View>
      )}
    </View>
  );
}

function Warnings({ result }: { result: CopySearchResult }) {
  return (
    <>
      {result.locationHidden ? (
        <Notice
          title="Comparação incompleta"
          text="O Android não deixou ler o local gravado nas fotos. Duas fotos que só mudam nesse dado podem aparecer como iguais. Por segurança, não dá para apagar agora."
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
  screen: { flex: 1 },
  step: { ...StyleSheet.absoluteFill, backgroundColor: colors.background },
  bar: { paddingHorizontal: spacing.lg, paddingTop: 12, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.border },
  content: { padding: spacing.lg, gap: spacing.md },
  side: { paddingHorizontal: spacing.md },
  title: { fontSize: font.title, lineHeight: 33, fontWeight: '700' },
  small: { fontSize: font.small, color: colors.textSoft },
});
