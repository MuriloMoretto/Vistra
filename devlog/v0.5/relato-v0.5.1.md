# v0.5.1: Leitura mais rápida da galeria

**Data:** 29/12/2026

## Objetivo

Reduzir o tempo da primeira contagem e da primeira busca. Na v0.5, uma galeria com 7.683 arquivos levou cerca de 3 minutos, e quem tem o celular há mais tempo pode ter o dobro disso. O resultado da busca precisa continuar o mesmo.

## O que foi feito

- **Tamanhos de uma vez só:** o Android já mantém um índice com o tamanho de cada foto e vídeo. O app passou a ler esse índice em uma única consulta, em vez de abrir arquivo por arquivo.
- **Peneira antes da leitura completa:** a busca agora tem três etapas.
  1. Compara o tamanho de todos os arquivos.
  2. Lê só os primeiros 64 KB de quem tem o mesmo tamanho, quatro arquivos por vez.
  3. Lê por inteiro só quem continua igual.
- **Mesma segurança:** a peneira só descarta. Dois arquivos só viram cópias depois da leitura completa.
- **Módulo nativo próprio** (`modules/vistra-media`), em Kotlin, com as duas leituras que as bibliotecas do Expo não oferecem. Ele só lê, não altera nem apaga.
- **Desempenho** mostra quantos arquivos passaram por cada etapa.
- **Banco:** guarda também o hash do começo dos arquivos. A tabela de tamanhos da v0.5 saiu, porque não é mais necessária.
- **README:** nova seção que explica o antes e o depois da primeira busca.

## Problemas encontrados e soluções

### A biblioteca de galeria não informa o tamanho

**Causa:** a `expo-media-library` não inclui o tamanho na listagem. O caminho disponível, a `expo-file-system`, abre cada arquivo só para descobrir isso, e abrir é a parte demorada.

**Solução:** escrever um módulo nativo pequeno que consulta o índice do Android. Se o índice não souber o tamanho de algum arquivo, o app ainda lê esse arquivo do jeito antigo.

## Validação

**No computador:** o módulo foi compilado e testado com classes simuladas do Android, e o app, no navegador, com galerias simuladas.

| Teste | Resultado |
|---|---|
| Arquivos de exemplo | Ok: os mesmos 4 grupos e 9,7 MB de antes |
| Arquivos com o mesmo tamanho e o mesmo começo, mas final diferente | Ok: não aparecem como cópias |
| Fotos diferentes só na localização | Ok: não aparecem como cópias |
| Galeria com 20.000 arquivos | Ok: de 3.000 com o mesmo tamanho, só 1.700 foram lidos por inteiro |
| Segunda busca | Ok: nenhum arquivo lido de novo |
| Atualizar o banco da v0.5 | Ok: o que já foi lido por inteiro é aproveitado |

**No celular (Android 16, One UI 8.5), com a galeria real:**

| Teste | Resultado |
|---|---|
| Gerar e instalar o APK com o módulo nativo | Ok |
| Contar a galeria | Ok: 7.694 arquivos em 2 segundos |
| Encontrar cópias | Ok: as mesmas 29 da v0.5 |

## O que ficou para a v0.5.2

- Liberar a exclusão na galeria real.
