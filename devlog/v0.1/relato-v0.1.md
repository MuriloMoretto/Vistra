# v0.1: Estrutura inicial e leitura da galeria

**Data:** 24/12/2026

## Objetivo

Criar a base do Vistra e provar, em um celular de verdade, que o app consegue pedir acesso à galeria, contar as fotos e os vídeos e mostrar quanto espaço eles ocupam. Sem IA, sem procurar cópias e sem apagar nada.

## O que foi feito

- **Projeto:** Expo SDK 58, React Native, TypeScript e Expo Router, com a mesma organização de pastas do Muvora e lint configurado desde o início.
- **Pedido de acesso:** uma tela explica o motivo antes de o Android perguntar. Se o acesso for negado de vez, o app mostra o caminho e abre as configurações. Só são pedidas fotos e vídeos, não músicas.
- **Acesso parcial (Android 14 ou superior):** se a pessoa liberar só algumas fotos, o app avisa que os números estão incompletos.
- **Totais:** quantidade de arquivos e espaço ocupado, separados em fotos e vídeos, com progresso durante a contagem e botão Atualizar.
- **Build de desenvolvimento:** o APK de teste recebe o código do notebook (`npx expo start`), então a maior parte das mudanças aparece no celular sem gerar outro APK.
- **Modo de teste:** o APK de desenvolvimento só enxerga as pastas que começam com `VistraTeste`. As fotos reais não entram nos testes.
- **Privacidade:** o APK final é configurado sem a permissão de internet.
- **Identidade visual inicial:** verde-petróleo com coral, ícone provisório, botões grandes e a fonte Atkinson Hyperlegible, feita para facilitar a leitura.
- **GitHub Actions:** o workflow confere tipos e lint e gera o APK de desenvolvimento ou o final.

## Problemas encontrados e soluções

### 1. A biblioteca de galeria não informa o tamanho dos arquivos

**Causa:** a listagem da `expo-media-library` traz nome, tipo e datas, mas não o tamanho.

**Solução:** o tamanho é lido arquivo por arquivo com a `expo-file-system`, em lotes pequenos para a tela não travar.

### 2. O npm não rodava no PowerShell

**Sintoma:** `npm.ps1 não pode ser carregado porque a execução de scripts foi desabilitada neste sistema`.

**Solução:** usar `npm.cmd` e `npx.cmd`, sem mudar a política de segurança do Windows.

### 3. O APK não compilava

Corrigido na [v0.1.1](relato-v0.1.1.md).

## Validação no celular

| Teste | Resultado |
|---|---|
| Instalar o APK e abrir o app pelo QR code | Ok |
| Contar os arquivos de exemplo | Ok: 31,7 MB em 21 arquivos (18 fotos com 10,9 MB e 3 vídeos com 20,8 MB), igual ao esperado |
| Negar o acesso e liberar de novo pelas configurações | Ok |

## O que ainda não foi testado

- Liberar só algumas fotos (Android 14 ou superior).
- Letra do celular no tamanho grande.
- Tempo de contagem em uma galeria com milhares de arquivos.
- O APK final.

## Mudança no roteiro

A 0.1 previa também encontrar, revisar e apagar arquivos idênticos. Para manter versões pequenas e testáveis, isso foi dividido: a **0.2** encontra as cópias e mostra para revisão, sem apagar, e a **0.3** apaga com confirmação. As versões seguintes avançam na numeração. O README recebe o novo roteiro na 0.2.
