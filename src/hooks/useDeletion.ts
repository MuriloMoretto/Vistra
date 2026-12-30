import { useCallback, useState } from 'react';
import { deleteCopies } from '../services/deletion';
import type { Progress } from '../services/gallery';
import type { CopyGroup, DeletionResult } from '../types';
import type { Choices } from '../utils/copies';

/** "groups" são os grupos desta exclusão: todos os da revisão ou um só. */
export type DeletionState =
  | { phase: 'reviewing' }
  | { phase: 'confirming'; groups: CopyGroup[]; problem?: 'refused' | { message: string } }
  | { phase: 'deleting'; groups: CopyGroup[]; progress: Progress | null }
  | { phase: 'done'; result: DeletionResult };

/**
 * Etapas da exclusão: revisar, confirmar, apagar e ver o resultado. Avisa em `onProcessed` quais
 * grupos já passaram pela exclusão, porque a busca não vale mais para eles.
 */
export function useDeletion(choices: Choices, onProcessed: (groups: CopyGroup[]) => void) {
  const [state, setState] = useState<DeletionState>({ phase: 'reviewing' });

  const confirm = useCallback(
    async (groups: CopyGroup[]) => {
      setState({ phase: 'deleting', groups, progress: null });
      try {
        const result = await deleteCopies(groups, choices, (progress) => setState({ phase: 'deleting', groups, progress }));
        if (result.refused && result.deleted === 0) {
          setState({ phase: 'confirming', groups, problem: 'refused' });
          return;
        }
        onProcessed(groups);
        setState({ phase: 'done', result });
      } catch (e) {
        setState({ phase: 'confirming', groups, problem: { message: e instanceof Error ? e.message : String(e) } });
      }
    },
    [choices, onProcessed],
  );

  return {
    state,
    ask: useCallback((groups: CopyGroup[]) => setState({ phase: 'confirming', groups }), []),
    review: useCallback(() => setState({ phase: 'reviewing' }), []),
    confirm,
  };
}
