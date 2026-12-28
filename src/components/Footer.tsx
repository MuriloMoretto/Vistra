import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, touchHeight } from '../constants/theme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Tab = 'inicio' | 'ajustes';

const tabs: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'inicio', label: 'Início', icon: 'home' },
  { id: 'ajustes', label: 'Ajustes', icon: 'settings' },
];

/**
 * Rodapé das telas principais. Não aparece na revisão das cópias, para não ficar colado no botão
 * de apagar. O Início continua aberto por baixo dos Ajustes, então a contagem não se perde.
 */
export function Footer({ active }: { active: Tab }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  function open(tab: Tab) {
    if (tab === active) return;
    if (tab === 'inicio') router.dismissTo('/');
    else router.navigate('/ajustes');
  }

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 6 }]} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const selected = tab.id === active;
        const color = selected ? colors.primary : colors.textSoft;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => open(tab.id)}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.7 }]}
          >
            <View style={[styles.pill, selected && { backgroundColor: colors.primarySoft }]}>
              <Icon name={tab.icon} size={26} color={color} />
            </View>
            <Text style={[styles.label, { color }, selected && { fontWeight: '700' }]} maxFontSizeMultiplier={1.4}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.border, paddingTop: 6 },
  tab: { flex: 1, minHeight: touchHeight, alignItems: 'center', justifyContent: 'center' },
  pill: { paddingHorizontal: 20, paddingVertical: 3, borderRadius: 16 },
  label: { fontSize: font.small, lineHeight: 24 },
});
