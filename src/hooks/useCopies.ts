import { useCallback, useEffect, useRef, useState } from 'react';
import { findCopies, type SearchProgress } from '../services/copies';
import type { CopySearchResult } from '../types';

export type CopiesState =
  | { phase: 'searching'; progress: SearchProgress | null }
  | { phase: 'ready'; result: CopySearchResult }
  | { phase: 'error'; message: string };

/** Procura as cópias ao abrir a tela e interrompe a busca ao sair dela. */
export function useCopies() {
  const [state, setState] = useState<CopiesState>({ phase: 'searching', progress: null });
  const run = useRef(0);

  const search = useCallback(async () => {
    const current = ++run.current;
    const isCancelled = () => current !== run.current;
    try {
      const result = await findCopies((progress) => {
        if (!isCancelled()) setState({ phase: 'searching', progress });
      }, isCancelled);
      if (result) setState({ phase: 'ready', result });
    } catch (e) {
      if (!isCancelled()) setState({ phase: 'error', message: e instanceof Error ? e.message : String(e) });
    }
  }, []);

  useEffect(() => {
    search();
    return () => {
      run.current += 1;
    };
  }, [search]);

  const retry = useCallback(() => {
    setState({ phase: 'searching', progress: null });
    search();
  }, [search]);

  return { state, retry };
}
