import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { galleryVersion, summarizeGallery, type Progress } from '../services/gallery';
import { getAccess, requestAccess } from '../services/permissions';
import type { AccessState, GalleryAccess, GallerySummary } from '../types';

export type GalleryState =
  | { phase: 'starting' }
  | { phase: 'noAccess'; canAskAgain: boolean }
  | { phase: 'reading'; progress: Progress | null }
  | { phase: 'ready'; access: GalleryAccess; summary: GallerySummary }
  | { phase: 'error'; message: string };

/** Acesso à galeria e totais. Confere o acesso de novo sempre que o app volta para a tela. */
export function useGallery() {
  const [state, setState] = useState<GalleryState>({ phase: 'starting' });
  const run = useRef(0); // leitura atual: uma leitura nova cancela a anterior
  const lastAccess = useRef<GalleryAccess | null>(null);
  const loadedVersion = useRef(galleryVersion());

  const load = useCallback(async (getState: () => Promise<AccessState>, onlyIfChanged = false) => {
    let current = run.current;
    try {
      const { access, canAskAgain } = await getState();
      if (onlyIfChanged && access === lastAccess.current) return;
      // Outra leitura começou enquanto o Android respondia.
      if (current !== run.current) return;
      current = ++run.current;
      lastAccess.current = access;
      loadedVersion.current = galleryVersion();

      if (access === 'none') {
        setState({ phase: 'noAccess', canAskAgain });
        return;
      }
      setState({ phase: 'reading', progress: null });
      const isCancelled = () => current !== run.current;
      const summary = await summarizeGallery((progress) => {
        if (!isCancelled()) setState({ phase: 'reading', progress });
      }, isCancelled);
      if (summary) setState({ phase: 'ready', access, summary });
    } catch (e) {
      if (current !== run.current) return;
      lastAccess.current = null;
      setState({ phase: 'error', message: e instanceof Error ? e.message : String(e) });
    }
  }, []);

  useEffect(() => {
    // O estado só muda depois da resposta do Android, nunca durante o efeito.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(getAccess);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') load(getAccess, true);
    });
    return () => {
      sub.remove();
      run.current += 1;
    };
  }, [load]);

  // Ao voltar para esta tela, conta de novo só se o Vistra apagou alguma coisa.
  useFocusEffect(
    useCallback(() => {
      if (loadedVersion.current !== galleryVersion()) load(getAccess);
    }, [load]),
  );

  return {
    state,
    askAccess: useCallback(() => load(requestAccess), [load]),
    reload: useCallback(() => load(getAccess), [load]),
  };
}
