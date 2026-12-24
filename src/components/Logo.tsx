import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '../constants/theme';

/** Marca do Vistra: um V que também é um vale, com o sol no meio. */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path d="M14 30L50 82 86 30" fill="none" stroke={colors.onPrimary} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx={50} cy={29} r={13} fill={colors.accent} />
    </Svg>
  );
}
