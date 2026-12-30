import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, spacing } from '../constants/theme';
import type { Progress } from '../services/gallery';
import type { DeletionResult } from '../types';
import { formatBytes, formatCount, plural } from '../utils/format';
import { BigNumber } from './BigNumber';
import { Button } from './Button';
import { Header } from './Header';
import { Notice } from './Notice';
import { Text } from './Text';
import { Working } from './Working';

/** Última conferência antes de apagar. O Android ainda pede a confirmação dele depois desta. */
export function ConfirmDeletion({
  count, bytes, whatsApp, problem, onConfirm, onBack,
}: {
  count: number;
  bytes: number;
  whatsApp: number;
  problem?: 'refused' | { message: string };
  onConfirm: () => void;
  onBack: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}>
      <Header onBack={onBack} />
      <View style={styles.content}>
        {problem === 'refused' ? (
          <Notice title="Nada foi apagado" text="Você não confirmou no aviso do Android. Suas cópias continuam no celular." />
        ) : problem ? (
          <Notice title="Não foi possível concluir" text={`Volte ao início e procure as cópias de novo. Detalhe do erro: ${problem.message}`} />
        ) : null}
        <Text style={styles.title}>Apagar {plural(count, 'cópia', 'cópias')}?</Text>
        <Text>Isso libera <Text style={styles.bold}>{formatBytes(bytes)}</Text>. Uma cópia de cada arquivo continua no celular.</Text>
        <Text style={styles.bold}>Não dá para desfazer. As cópias não vão para a lixeira.</Text>
        {whatsApp > 0 ? (
          <Text style={styles.warn}>
            {count === 1
              ? 'Ela é do WhatsApp e pode não abrir mais na conversa.'
              : whatsApp === 1
              ? '1 delas é do WhatsApp e pode não abrir mais na conversa.'
              : `${formatCount(whatsApp)} delas são do WhatsApp e podem não abrir mais nas conversas.`}
          </Text>
        ) : null}
        <Text style={styles.soft}>O Android vai pedir mais uma confirmação.</Text>
        <Button kind="danger" label={`Apagar ${plural(count, 'cópia', 'cópias')}`} onPress={onConfirm} />
        <Button kind="secondary" label="Voltar e revisar" onPress={onBack} />
      </View>
    </ScrollView>
  );
}

export function DeletingCopies({ progress }: { progress: Progress | null }) {
  return (
    <ScrollView>
      <Header />
      <View style={styles.content}>
        <Working title="Conferindo as cópias antes de apagar" progress={progress} />
      </View>
    </ScrollView>
  );
}

export function DeletionDone({
  result, remaining, onContinue, onFinish,
}: {
  result: DeletionResult;
  /** Grupos que ainda estão na revisão. */
  remaining: number;
  onContinue: () => void;
  onFinish: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { deleted, freedBytes, notDeleted, skippedGroups } = result;
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + spacing.lg }}>
      <Header>
        {deleted > 0 ? (
          <BigNumber before="Você liberou" bytes={freedBytes} after={plural(deleted, 'cópia apagada', 'cópias apagadas')} />
        ) : null}
      </Header>
      <View style={styles.content}>
        <Text style={styles.title}>{deleted > 0 ? 'Pronto!' : 'Nada foi apagado'}</Text>
        {deleted > 0 ? <Text>A cópia que você escolheu manter continua no celular.</Text> : null}
        {skippedGroups > 0 ? (
          <Notice
            title={plural(skippedGroups, 'grupo não foi mexido', 'grupos não foram mexidos')}
            text="Algum arquivo mudou, sumiu ou não pôde ser lido depois da busca. Por segurança, nada desse conjunto foi apagado. Procure de novo para conferir."
          />
        ) : null}
        {notDeleted > 0 ? (
          <Notice
            title={plural(notDeleted, 'cópia não saiu', 'cópias não saíram')}
            text="O Android não apagou tudo. Procure as cópias de novo para tentar outra vez."
          />
        ) : null}
        {remaining > 0 ? (
          <>
            <Text>Ainda {remaining === 1 ? 'falta' : 'faltam'} {plural(remaining, 'grupo', 'grupos')} para revisar.</Text>
            <Button label="Continuar revisando" onPress={onContinue} />
          </>
        ) : null}
        <Button kind={remaining > 0 ? 'secondary' : 'primary'} label="Voltar ao início" onPress={onFinish} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  title: { fontSize: font.title, lineHeight: 33, fontWeight: '700' },
  bold: { fontWeight: '700' },
  soft: { color: colors.textSoft },
  warn: { color: colors.warn },
});
