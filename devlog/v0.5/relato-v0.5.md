# v0.5: Galeria real em um APK completo

**Data:** 29/12/2026

## Objetivo

Instalar o Vistra como um app normal, sem servidor e sem QR code, e descobrir como ele se comporta em uma galeria real, cheia de fotos. Só para olhar: nesta versão, o APK completo não apaga nada.

## O que foi feito

- **APK completo como padrão** no GitHub Actions. Ele funciona sozinho, enxerga a galeria toda e não tem permissão de internet. O de desenvolvimento continua disponível.
- **Exclusão bloqueada no APK completo:** o botão não aparece, e o código de exclusão também se recusa a rodar. No APK de teste, com as pastas `VistraTeste`, ela continua funcionando.
- **Tamanhos guardados:** o app lê o tamanho de cada arquivo uma vez e guarda no banco. Depois, só lê os novos ou alterados.
- **Leitura em fatias curtas de tempo**, para a tela continuar respondendo durante a contagem.
- **Lista de cópias mais leve:** poucos grupos são montados por vez, e um toque redesenha só o grupo tocado.
- **Desempenho**, na aba Ajustes: quanto tempo levaram a última contagem e a última busca, e quanto precisou ser lido.
- **Relato da v0.4** completado com o teste no celular.

## Problemas encontrados e soluções

### 1. Cada abertura do app leria a galeria inteira de novo

**Causa:** a biblioteca não informa o tamanho dos arquivos na listagem, e ler um por um demora em uma galeria grande. A busca repetia essa leitura.

**Solução:** guardar os tamanhos no banco, junto com a data de alteração de cada arquivo.

### 2. Com a tela apagada, a contagem pararia no meio

**Causa:** o Android pausa o app quando a tela apaga.

**Solução:** manter a tela acesa enquanto o app conta ou procura. Se a pessoa sair no meio, o que já foi lido fica guardado.

## Validação

**No computador:** simulação no navegador com 20.000 arquivos e 500 grupos de cópias, supondo 2 milésimos de segundo por arquivo. Os tempos no celular serão outros.

| Teste | Resultado |
|---|---|
| Contar 20.000 arquivos | Ok: a maior pausa da tela foi de 74 milésimos de segundo |
| Procurar cópias depois da contagem | Ok: nenhum tamanho foi lido de novo |
| Segunda busca | Ok: nenhum arquivo foi lido de novo |
| Abrir a lista com 500 grupos | Ok: só 5 montados de início |
| Botão de apagar no APK completo | Ok: não aparece |
| Exclusão no modo de teste | Ok: continua disponível |

**No celular (Android 16, One UI 8.5), com a galeria real:**

| Teste | Resultado |
|---|---|
| APK completo, sem servidor | Ok |
| Ler a galeria toda | Ok: 7.683 arquivos |
| Encontrar cópias | Ok: 29 cópias, 58 arquivos envolvidos |
| Atualizar depois da primeira contagem | Ok: quase imediato |
| Tempo da primeira vez | Cerca de 3 minutos. Funciona, mas é muito para quem abre o app pela primeira vez. Tratado na [v0.5.1](relato-v0.5.1.md) |

## Limitações conhecidas

- A primeira contagem é a mais demorada, porque nada foi guardado ainda.
- O app precisa ficar aberto na tela durante a contagem e a busca.
- As medidas de desempenho valem até o app ser fechado.
