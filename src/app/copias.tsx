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
import { CAN_DELETE } from '../constants/build';
import { colors, font, spacing } from '../constants/theme';
import { useCopies } from '../hooks/useCopies';
import { useDeletion } from '../hooks/useDeletion';
import type { CopySearchResult, Keep } from '../types';
import { keepOf, reclaimable, type Choices } from '../utils/copies';
import { plural } from '../utils/format';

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
  const { state, ask, review, confirm } = useDeletion(result.groups, choices);
  const { phase } = state;

  // Botão Voltar do celular: na confirmação, volta para a revisão; durante a exclusão, não faz nada.
  useEffect(() => {
    if (phase !== 'confirming' && phase !== 'deleting') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (phase === 'confirming') review();
      return true;
    });
    return () => sub.remove();
  }, [phase, review]);

  const { count, bytes, whatsApp } = reclaimable(result.groups, choices);

  if (state.phase === 'confirming') {
    return (
      <ConfirmDeletion
        count={count} bytes={bytes} whatsApp={whatsApp} problem={state.problem} onConfirm={confirm} onBack={review}
      />
    );
  }
  if (state.phase === 'deleting') return <DeletingCopies progress={state.progress} />;
  if (state.phase === 'done') return <DeletionDone result={state.result} onFinish={onBack} />;

  return (
    <View style={styles.screen}>
      <FlatList
        data={result.groups}
        extraData={choices}
        keyExtractor={(group) => group.id}
        // Poucos grupos de cada vez: cada um carrega várias miniaturas.
        initialNumToRender={3}
        maxToRenderPerBatch={4}
        windowSize={7}
        contentContainerStyle={{ paddingBottom: spacing.lg + (CAN_DELETE ? 0 : insets.bottom) }}
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => (
          <View style={styles.side}>
            <CopyGroupCard group={item} keep={keepOf(item, choices)} onChoose={choose} />
          </View>
        )}
        ListHeaderComponent={
          <>
            <Header onBack={onBack}>
              <BigNumber before="Você pode liberar" bytes={bytes} after={`tirando ${plural(count, 'cópia', 'cópias')}`} />
            </Header>
            <View style={styles.content}>
              <Text>
                {plural(result.groups.length, 'grupo', 'grupos')} de arquivos idênticos. Toque na cópia que você quer manter.
              </Text>
              {CAN_DELETE ? null : <Text style={styles.bold}>Esta versão só mostra as cópias. Nada é apagado.</Text>}
              <Warnings result={result} />
            </View>
          </>
        }
      />
      {/* Sem a localização, a comparação não é exata, e o Vistra não apaga na dúvida. */}
      {CAN_DELETE && count > 0 && !result.locationHidden ? (
        <View style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>
          <Button label={`Apagar ${plural(count, 'cópia', 'cópias')}`} onPress={ask} />
        </View>
      ) : null}
    </View>
  );
}

function Warnings({ result }: { result: CopySearchResult }) {
  return (
    <>
      {result.locationHidden ? (
        <Notice
          title="Comparação incompleta"
          text={`O Android não deixou ler o local gravado nas fotos. Duas fotos que só mudam nesse dado podem aparecer como iguais.${CAN_DELETE ? ' Por segurança, não dá para apagar agora.' : ''}`}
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
  bar: { paddingHorizontal: spacing.lg, paddingTop: 12, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.border },
  content: { padding: spacing.lg, gap: spacing.md },
  side: { paddingHorizontal: spacing.md },
  title: { fontSize: font.title, lineHeight: 33, fontWeight: '700' },
  bold: { fontWeight: '700' },
  small: { fontSize: font.small, color: colors.textSoft },
});
