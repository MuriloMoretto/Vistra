import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../constants/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        {/* Troca de aba pelo rodapé: sem animação de tela nova. */}
        <Stack.Screen name="ajustes" options={{ animation: 'none' }} />
      </Stack>
    </>
  );
}
