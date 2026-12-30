import * as Application from 'expo-application';

/** Pastas que o build de desenvolvimento pode ver: "VistraTeste" e as que começam com esse nome. */
export const TEST_FOLDER = 'VistraTeste';

const FINAL_APPLICATION_ID = 'com.vistra.app';

/**
 * Modo de teste: o app só enxerga as pastas de teste, nunca as fotos reais.
 * Só sai desse modo o APK final. Na dúvida (identificador diferente ou desconhecido), fica ligado.
 */
export const IS_TEST_MODE = __DEV__ || Application.applicationId !== FINAL_APPLICATION_ID;
