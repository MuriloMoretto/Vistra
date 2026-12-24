import { Linking, StyleSheet, View } from 'react-native';
import { colors, font, spacing } from '../constants/theme';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

const promises: { icon: IconName; text: string }[] = [
  { icon: 'lock', text: 'Suas fotos não saem do celular.' },
  { icon: 'check', text: 'Nada é apagado sem você confirmar.' },
];

/** Explica por que o app precisa das fotos antes de o Android fazer o pedido. */
export function AccessRequest({ canAskAgain, onAsk }: { canAskAgain: boolean; onAsk: () => void }) {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>O Vistra precisa ver suas fotos e vídeos</Text>
      <Text>É assim que ele descobre quantos arquivos existem e quanto espaço eles ocupam.</Text>
      <View style={styles.promises}>
        {promises.map((p) => (
          <View key={p.text} style={styles.promise}>
            <Icon name={p.icon} color={colors.primary} />
            <Text style={styles.promiseText}>{p.text}</Text>
          </View>
        ))}
      </View>
      {canAskAgain ? (
        <>
          <Text>O Android vai perguntar. Escolha a opção que permite <Text style={styles.bold}>todas</Text> as fotos e vídeos.</Text>
          <Button label="Permitir acesso" onPress={onAsk} />
        </>
      ) : (
        <>
          <Text>
            O acesso está bloqueado. Abra as configurações, toque em <Text style={styles.bold}>Permissões</Text>, depois em{' '}
            <Text style={styles.bold}>Fotos e vídeos</Text>, e permita todas.
          </Text>
          <Button label="Abrir configurações" onPress={() => Linking.openSettings()} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: spacing.md },
  title: { fontSize: font.title, lineHeight: 33, fontWeight: '700' },
  promises: { gap: 12, paddingVertical: spacing.sm },
  promise: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  promiseText: { flex: 1 },
  bold: { fontWeight: '700' },
});
