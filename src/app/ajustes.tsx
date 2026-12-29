import { useState, type ReactNode } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '../components/Button';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { Icon, type IconName } from '../components/Icon';
import { Logo } from '../components/Logo';
import { Performance } from '../components/Performance';
import { Text } from '../components/Text';
import { APP_VERSION, DEVELOPER, GITHUB_URL, SLOGAN } from '../constants/about';
import { colors, font, radius, spacing } from '../constants/theme';
import { useAccess } from '../hooks/useAccess';
import type { GalleryAccess } from '../types';

const accessInfo: Record<GalleryAccess, { icon: IconName; title: string; text: string }> = {
  all: { icon: 'check', title: 'Acesso liberado', text: 'O Vistra pode ver suas fotos e vídeos.' },
  partial: {
    icon: 'alert',
    title: 'Acesso só a algumas fotos',
    text: 'Os números e a busca ficam incompletos. Para liberar tudo, abra as configurações, toque em Permissões, depois em Fotos e vídeos, e permita todas.',
  },
  none: {
    icon: 'alert',
    title: 'Acesso bloqueado',
    text: 'O Vistra não consegue ver suas fotos e vídeos. Abra as configurações, toque em Permissões, depois em Fotos e vídeos, e permita todas.',
  },
};

export default function SettingsScreen() {
  const access = useAccess();
  const info = access ? accessInfo[access] : null;
  const [linkFailed, setLinkFailed] = useState(false);

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: spacing.lg }}>
        <Header title="Ajustes" />
        <View style={styles.content}>
          <Section title="Acesso à galeria">
            {info ? (
              <Line icon={info.icon} color={access === 'all' ? colors.primary : colors.warn} title={info.title} text={info.text} />
            ) : null}
            <Button kind="secondary" label="Abrir configurações" onPress={() => Linking.openSettings()} />
          </Section>

          <Section title="Privacidade">
            <Line icon="lock" title="Tudo fica no celular" text="Suas fotos não são enviadas para a internet, e você não precisa criar conta." />
            <Line icon="check" title="Você sempre decide" text="Nada é apagado sem você revisar e confirmar." />
          </Section>

          <Section title="Desempenho">
            <Performance />
          </Section>

          <Section title="Sobre">
            <View style={styles.brand}>
              <View style={styles.logo}><Logo size={44} /></View>
              <View style={styles.flex}>
                <Text style={styles.name}>Vistra</Text>
                <Text style={styles.soft}>Versão {APP_VERSION}</Text>
              </View>
            </View>
            <Text>{SLOGAN}</Text>
            <View>
              <Text style={styles.soft}>Desenvolvido por</Text>
              <Text style={styles.bold}>{DEVELOPER}</Text>
            </View>
            <Button
              kind="secondary"
              icon="external"
              label="Ver no GitHub"
              onPress={() => {
                setLinkFailed(false);
                Linking.openURL(GITHUB_URL).catch(() => setLinkFailed(true));
              }}
            />
            {linkFailed ? <Text style={styles.soft}>Não foi possível abrir o navegador. O endereço é {GITHUB_URL}</Text> : null}
          </Section>
        </View>
      </ScrollView>
      <Footer active="ajustes" />
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle} accessibilityRole="header">{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Line({ icon, title, text, color = colors.primary }: { icon: IconName; title: string; text: string; color?: string }) {
  return (
    <View style={styles.line}>
      <Icon name={icon} color={color} />
      <View style={styles.flex}>
        <Text style={styles.bold}>{title}</Text>
        <Text style={styles.soft}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg },
  section: { gap: spacing.sm },
  sectionTitle: { fontSize: 22, lineHeight: 30, fontWeight: '700' },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.md },
  line: { flexDirection: 'row', gap: 12 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  logo: { width: 72, height: 72, borderRadius: 18, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: font.title, lineHeight: 33, fontWeight: '700' },
  bold: { fontWeight: '700' },
  soft: { fontSize: font.small, lineHeight: 24, color: colors.textSoft },
});
