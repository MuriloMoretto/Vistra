import { requireNativeModule } from 'expo';

type VistraMediaModule = {
  /** Fotos e vídeos do índice do Android, em uma lista plana: id, tamanho, id, tamanho... */
  getSizes(): Promise<number[]>;
  /** Hash dos primeiros `length` bytes de cada arquivo, na mesma ordem. Vazio se não puder ser lido. */
  readHeads(uris: string[], length: number): Promise<string[]>;
};

export default requireNativeModule<VistraMediaModule>('VistraMedia');
