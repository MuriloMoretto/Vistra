import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';
import { getAccess } from '../services/permissions';
import type { GalleryAccess } from '../types';

/** Acesso à galeria, conferido ao abrir a tela e na volta das configurações do celular. */
export function useAccess(): GalleryAccess | null {
  const [access, setAccess] = useState<GalleryAccess | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      const check = () => {
        getAccess()
          .then((state) => {
            if (active) setAccess(state.access);
          })
          .catch(() => {});
      };
      check();
      const sub = AppState.addEventListener('change', (s) => {
        if (s === 'active') check();
      });
      return () => {
        active = false;
        sub.remove();
      };
    }, []),
  );

  return access;
}
