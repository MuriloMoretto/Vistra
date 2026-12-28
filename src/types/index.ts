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

/** Um arquivo dentro de um grupo de cópias idênticas. */
export type CopyItem = {
  id: string;
  name: string;
  isVideo: boolean;
  /** Pasta onde o arquivo está, já com nome para mostrar na tela. */
  folder: string;
  isCamera: boolean;
  isWhatsApp: boolean;
  /** Data do arquivo, em milissegundos. */
  date: number | null;
};

/** Arquivos com exatamente o mesmo conteúdo. Sempre tem pelo menos dois. */
export type CopyGroup = {
  /** Hash do conteúdo. */
  id: string;
  /** Tamanho de cada cópia. */
  bytes: number;
  items: CopyItem[];
  /** Cópia que o app sugere manter. */
  suggestedId: string;
};

/** O que fica em um grupo: uma cópia (o id dela) ou todas. Não existe opção de não manter nenhuma. */
export type Keep = string | 'all';

export type CopySearchResult = {
  groups: CopyGroup[];
  /** Arquivos que podiam ser cópias, mas não puderam ser lidos. */
  unreadable: number;
  /** O Android escondeu a localização: fotos diferentes só nesse dado podem parecer idênticas. */
  locationHidden: boolean;
};

/** O que aconteceu na exclusão, conferido na galeria depois dela. */
export type DeletionResult = {
  deleted: number;
  freedBytes: number;
  /** Cópias que deveriam sair e continuam na galeria. */
  notDeleted: number;
  /** Grupos em que nada foi apagado porque algum arquivo mudou ou sumiu depois da busca. */
  skippedGroups: number;
  /** A pessoa recusou na confirmação do Android. */
  refused: boolean;
};
