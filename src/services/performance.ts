/** Medidas da última contagem e da última busca, para saber como o app se sai em galerias grandes. */
export type CountStats = { files: number; sizesRead: number; ms: number };
export type SearchStats = { files: number; contentsRead: number; bytesRead: number; ms: number };

let lastCount: CountStats | null = null;
let lastSearch: SearchStats | null = null;

export const recordCount = (stats: CountStats) => {
  lastCount = stats;
};
export const recordSearch = (stats: SearchStats) => {
  lastSearch = stats;
};
export const getStats = () => ({ lastCount, lastSearch });
