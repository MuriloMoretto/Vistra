/** Quanto da galeria o usuário liberou. "partial" existe a partir do Android 14. */
export type GalleryAccess = 'all' | 'partial' | 'none';

export type AccessState = {
  access: GalleryAccess;
  /** Falso quando o Android não mostra mais o pedido e só resta abrir as configurações. */
  canAskAgain: boolean;
};

export type MediaTotals = { count: number; bytes: number };

export type GallerySummary = {
  photos: MediaTotals;
  videos: MediaTotals;
  /** Arquivos listados pelo Android cujo tamanho não pôde ser lido. */
  unreadable: number;
};
