// Estende o app.json conforme o tipo de build.
//
// Os dois se chamam "Vistra", mas têm identificadores diferentes.
// Desenvolvimento (padrão): só enxerga a pasta de teste.
// Final (VISTRA_BUILD=final, definido só no GitHub Actions): enxerga a galeria toda.
//
// O padrão é o desenvolvimento de propósito: esquecer a variável nunca expõe as fotos reais.
module.exports = ({ config }) => {
  const final = process.env.VISTRA_BUILD === 'final';
  const [major, minor, patch] = config.version.split('.').map(Number);

  // Permissões que as bibliotecas pedem e o Vistra não usa. A exclusão usa a confirmação do
  // próprio Android, então a permissão de escrita não é necessária.
  const blocked = ['android.permission.WRITE_EXTERNAL_STORAGE'];
  if (final) {
    // Sem a permissão de internet, o Android impede o app de enviar qualquer coisa.
    // O build de desenvolvimento precisa dela para receber o código do computador.
    blocked.push(
      'android.permission.INTERNET',
      'android.permission.ACCESS_NETWORK_STATE',
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.VIBRATE',
    );
  }

  return {
    ...config,
    scheme: final ? 'vistra' : 'vistra-dev',
    android: {
      ...config.android,
      package: final ? 'com.vistra.app' : 'com.vistra.app.dev',
      versionCode: major * 10000 + minor * 100 + patch,
      blockedPermissions: blocked,
    },
    plugins: [
      ...config.plugins,
      ['expo-dev-client', { addGeneratedScheme: !final }],
      [
        'expo-build-properties',
        {
          android: {
            // Android 11: primeira versão com a confirmação de exclusão em lote do sistema.
            minSdkVersion: 30,
            // Só a arquitetura dos celulares modernos.
            buildArchs: ['arm64-v8a'],
            // Remove código e recursos não usados do APK final.
            enableMinifyInReleaseBuilds: true,
            enableShrinkResourcesInReleaseBuilds: true,
            useLegacyPackaging: true,
          },
        },
      ],
    ],
  };
};
