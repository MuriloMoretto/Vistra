import { useCallback, useState } from 'react';
import { deleteCopies } from '../services/deletion';
import type { Progress } from '../services/gallery';
import type { CopyGroup, DeletionResult } from '../types';
import type { Choices } from '../utils/copies';

export type DeletionState =
  | { phase: 'reviewing' }
  | { phase: 'confirming'; problem?: 'refused' | { message: string } }
  | { phase: 'deleting'; progress: Progress | null }
  | { phase: 'done'; result: DeletionResult };

/** Etapas da exclusão: revisar, confirmar, apagar e ver o resultado. */
export function useDeletion(groups: CopyGroup[], choices: Choices) {
  const [state, setState] = useState<DeletionState>({ phase: 'reviewing' });

  const confirm = useCallback(async () => {
    setState({ phase: 'deleting', progress: null });
    try {
      const result = await deleteCopies(groups, choices, (progress) => setState({ phase: 'deleting', progress }));
      if (result.refused && result.deleted === 0) setState({ phase: 'confirming', problem: 'refused' });
      else setState({ phase: 'done', result });
    } catch (e) {
      setState({ phase: 'confirming', problem: { message: e instanceof Error ? e.message : String(e) } });
    }
  }, [groups, choices]);

  return {
    state,
    ask: useCallback(() => setState({ phase: 'confirming' }), []),
    review: useCallback(() => setState({ phase: 'reviewing' }), []),
    confirm,
  };
}
