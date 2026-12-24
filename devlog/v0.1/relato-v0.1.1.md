# v0.1.1: Correção da geração do APK

**Data:** 24/12/2026

## Objetivo

Fazer o APK compilar no GitHub Actions.

## O que foi feito

- Versões fixadas no `package.json`, conforme a tabela de compatibilidade do SDK 58: `react-native-worklets` 0.13.3, `react-native-reanimated` 4.7.1 e `react-native-gesture-handler` 3.3.0.
- Conferência de todos os pacotes instalados contra essa tabela, inclusive os que vêm junto com outros.

## Problemas encontrados e soluções

### O passo "Compilar o APK" falhava

**Sintoma:**

```
react-native-worklets/Common/cpp/worklets/Compat/StableApi.h:14:2: error:
"Define WORKLETS_STABLE_API_TARGET as a SemVer string in your native build settings to use the Worklets C++ API."
```

**Causa:** o `expo-router` traz a `react-native-worklets` como dependência indireta. Sem versão fixada, o npm instalou a 0.15.0, que exige uma configuração que a versão do Expo em uso ainda não define.

**Solução:** fixar a versão indicada pelo SDK 58. Depois disso, o APK foi gerado e instalado.

**Aprendizado:** em um projeto novo, conferir também as dependências indiretas. O final do log do Gradle não mostra a causa: é preciso procurar por `error:` ou `What went wrong`.
