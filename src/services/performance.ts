/** Medidas da última contagem e da última busca, para saber como o app se sai em galerias grandes. */
export type CountStats = { files: number; ms: number };
export type SearchStats = {
  files: number;
  /** Arquivos com o mesmo tamanho de algum outro. */
  sameSize: number;
  /** Quantos precisaram ser lidos nesta busca: só o começo e por inteiro. */
  headsRead: number;
  contentsRead: number;
  bytesRead: number;
  ms: number;
};

let lastCount: CountStats | null = null;
let lastSearch: SearchStats | null = null;

export const recordCount = (stats: CountStats) => {
  lastCount = stats;
};
export const recordSearch = (stats: SearchStats) => {
  lastSearch = stats;
};
export const getStats = () => ({ lastCount, lastSearch });
