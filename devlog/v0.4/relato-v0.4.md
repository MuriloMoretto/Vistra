# v0.4: Rodapé, Ajustes e Sobre

**Data:** 27/12/2026

## Objetivo

Deixar o app com cara mais completa, com um lugar para as informações sobre ele, sem mexer na busca nem na exclusão das cópias.

## O que foi feito

- **Rodapé com duas abas:** Início e Ajustes, com ícones e textos grandes. Ele não aparece na revisão das cópias, para não ficar colado no botão de apagar.
- **Acesso à galeria:** a aba Ajustes mostra se o acesso está liberado, só em parte ou bloqueado, e abre as configurações do celular. O estado é conferido de novo na volta.
- **Privacidade:** um resumo curto do que o app garante.
- **Sobre:** logo, versão, frase do app, desenvolvedor e botão que abre o GitHub no navegador.
- **README mais simples:** saíram as seções Roteiro, Stack prevista e Desafios técnicos. O projeto segue sem roteiro fixo, e cada versão é combinada antes de começar.
- **Relato da v0.3** completado com o teste no celular.

## Problemas encontrados e soluções

### 1. Trocar de aba não podia refazer a contagem

**Causa:** contar a galeria leva tempo quando há muitos arquivos. Recriar a tela inicial a cada troca de aba repetiria o trabalho.

**Solução:** o Início continua aberto por baixo dos Ajustes. Ao voltar, os números já estão lá, e a contagem só é refeita se algo tiver sido apagado.

### 2. Versão antiga na tela Sobre durante os testes

**Sintoma:** na simulação do navegador, o Sobre mostrou a versão 0.1.0.

**Causa:** o cache do empacotador guardou a configuração antiga.

**Solução:** limpar o cache. Se acontecer no desenvolvimento, usar `npx.cmd expo start --clear`.

## Validação

**No computador:** testes no navegador, com uma galeria simulada.

| Teste | Resultado |
|---|---|
| Trocar de aba várias vezes | Ok: os totais continuam, sem recontar |
| Estado do acesso liberado e parcial | Ok |
| Botão do GitHub | Ok: abre o endereço certo |
| Rodapé na revisão das cópias | Ok: não aparece |
| Apagar cópias e voltar ao início | Ok: totais atualizados |

**No celular (Android 16, One UI 8.5):**

| Teste | Resultado |
|---|---|
| Rodapé com Início e Ajustes | Ok |
| Tela de Ajustes e Sobre, com versão e slogan | Ok |
| Botão do GitHub | Ok |

## Limitações conhecidas

- A aba Ajustes ainda tem mais informações do que opções, porque o app não tem o que configurar por enquanto.
