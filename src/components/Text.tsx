import { StyleSheet, Text as RNText, type TextProps } from 'react-native';
import { colors, font } from '../constants/theme';

/** Texto padrão do app: fonte legível e tamanho confortável. */
export function Text({ style, ...props }: TextProps) {
  return <RNText {...props} style={[styles.base, style]} />;
}

const styles = StyleSheet.create({
  base: { fontFamily: font.family, fontSize: font.body, lineHeight: font.body * 1.4, color: colors.text },
});
