import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName = 'photo' | 'video' | 'lock' | 'alert' | 'refresh' | 'check' | 'search' | 'back' | 'home' | 'settings' | 'external';

/** Ícones do Vistra, em grade 24x24 com traço arredondado. */
export function Icon({ name, size = 26, color }: { name: IconName; size?: number; color: string }) {
  const s = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'photo' && (
        <>
          <Rect x="3" y="4.5" width="18" height="15" rx="3" {...s} />
          <Circle cx="8.5" cy="9.5" r="1.5" {...s} />
          <Path d="M4 17.5l5-4.5 3 2.5 4-4 5 4.5" {...s} />
        </>
      )}
      {name === 'video' && (
        <>
          <Rect x="2.5" y="6" width="13" height="12" rx="3" {...s} />
          <Path d="M15.5 11l6-3.5v9l-6-3.5" {...s} />
        </>
      )}
      {name === 'lock' && (
        <>
          <Rect x="4.5" y="10.5" width="15" height="10" rx="3" {...s} />
          <Path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" {...s} />
        </>
      )}
      {name === 'alert' && (
        <>
          <Circle cx="12" cy="12" r="9" {...s} />
          <Path d="M12 7.5v5.5M12 16.5h.01" {...s} />
        </>
      )}
      {name === 'refresh' && <Path d="M20 11a8 8 0 1 0-2.3 6.7M20 5v6h-6" {...s} />}
      {name === 'search' && <Path d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L20.5 20.5" {...s} />}
      {name === 'back' && <Path d="M19 12H5M11 6l-6 6 6 6" {...s} />}
      {name === 'home' && <Path d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19zM9.5 20.5V14h5v6.5" {...s} />}
      {name === 'settings' && (
        <>
          <Path d="M4 7h7M17 7h3M4 17h3M13 17h7" {...s} />
          <Circle cx="14" cy="7" r="2.75" {...s} />
          <Circle cx="10" cy="17" r="2.75" {...s} />
        </>
      )}
      {name === 'external' && <Path d="M13.5 4.5h6v6M19 5l-8 8M10 5.5H7A2.5 2.5 0 0 0 4.5 8v9A2.5 2.5 0 0 0 7 19.5h9a2.5 2.5 0 0 0 2.5-2.5v-3" {...s} />}
      {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7.5" {...s} />}
    </Svg>
  );
}
