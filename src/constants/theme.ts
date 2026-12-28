export const colors = {
  /** Verde-petróleo: cabeçalho, botões e textos de destaque. */
  primary: '#0E4B50',
  primaryDark: '#0A363A',
  primarySoft: '#DCEBE9',
  /** Coral: só como acento. Não usar em texto sobre fundo claro (contraste baixo). */
  accent: '#FF7A62',
  accentSoft: '#FFE6E0',
  /** O que está marcado para sair e o botão que apaga. */
  leave: '#9A2E1A',
  background: '#F2F6F5',
  surface: '#FFFFFF',
  text: '#12292B',
  textSoft: '#45595B',
  onPrimary: '#FFFFFF',
  onPrimarySoft: '#B9D8D5',
  border: '#D5E0DE',
  warn: '#7A4300',
  warnSoft: '#FFF0D6',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { md: 14, lg: 22 };

/**
 * Tamanhos de texto. O menor é 17: o app precisa ser lido sem esforço por qualquer pessoa.
 * A fonte (Atkinson Hyperlegible) foi desenhada para quem enxerga mal.
 */
export const font = {
  family: 'Atkinson',
  small: 17,
  body: 19,
  title: 26,
  hero: 60,
};

/** Altura mínima de qualquer botão. */
export const touchHeight = 60;
