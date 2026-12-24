# v0.1.2: Nome do aplicativo

**Data:** 24/12/2026

## Objetivo

Mostrar o nome "Vistra" também no APK de desenvolvimento, que aparecia como "Vistra Dev".

## O que foi feito

- O app se chama "Vistra" nos dois tipos de APK.
- O arquivo de teste passou a se chamar `Vistra-v0.1.2-desenvolvimento.apk`.
- Os identificadores internos continuam diferentes (`com.vistra.app.dev` e `com.vistra.app`). É isso que mantém o APK de teste restrito às pastas `VistraTeste`.

## Problemas encontrados e soluções

- **O nome não muda pela atualização automática:** ele fica gravado no APK. Solução: gerar e instalar um APK novo.
- **Os dois APKs ficam com o mesmo nome e ícone:** se ambos estiverem instalados, o de teste é o que mostra a faixa "Modo de teste" no topo.
