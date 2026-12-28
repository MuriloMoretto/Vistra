# v0.3: Apagar cópias com confirmação

**Data:** 27/12/2026

## Objetivo

Apagar as cópias que a pessoa escolheu na revisão, com confirmação, e mostrar o espaço realmente liberado. É a primeira versão em que o Vistra apaga arquivos.

## O que foi feito

- **Botão "Apagar cópias"**, fixo na parte de baixo da revisão, com a quantidade.
- **Duas confirmações:** a do Vistra, que mostra quanto será liberado, avisa que não dá para desfazer e diz quantas cópias são do WhatsApp, e depois a do próprio Android.
- **Nova conferência antes de apagar:** o app lê de novo todos os arquivos do grupo. Se a cópia que fica sumiu, ou se qualquer uma mudou depois da busca, nada daquele grupo é apagado.
- **Resultado real:** depois da exclusão, o app consulta a galeria e só conta como apagado o que de fato saiu.
- **Tela inicial** com os totais atualizados na volta, mas só quando algo foi apagado.
- **Modo de teste:** o APK de desenvolvimento continua enxergando, e portanto apagando, só dentro das pastas `VistraTeste`.

A exclusão fica em um único arquivo, `src/services/deletion.ts`. Ela não usa a lixeira: sempre sobra uma cópia idêntica, e a lixeira não liberaria espaço na hora.

## Problemas encontrados e soluções

### 1. Uma cópia editada depois da busca poderia ser perdida

**Causa:** entre a busca e a exclusão, a pessoa pode editar uma das fotos. Ela deixaria de ser cópia, mas continuaria marcada para sair.

**Solução:** conferir de novo o conteúdo de todos os arquivos do grupo, e não só o da cópia que fica.

### 2. Recusar no Android chega ao app como erro

**Causa:** a `expo-media-library` devolve um erro quando a pessoa recusa. O código desse erro vem do nome de uma classe, que pode mudar no APK final.

**Solução:** reconhecer a recusa também pelo texto do erro e mostrar "Nada foi apagado", sem mensagem técnica.

### 3. Comparação incompleta não é segura para apagar

**Causa:** sem a permissão de localização, duas fotos diferentes só no local gravado podem parecer idênticas.

**Solução:** nesse caso, o botão de apagar não aparece, e o aviso explica o motivo.

## Validação

**No computador:** testes no navegador, com uma galeria simulada e os arquivos de exemplo.

| Teste | Resultado |
|---|---|
| Apagar as cópias sugeridas | Ok: 6 cópias, 9,7 MB liberados, sobram 15 arquivos com 22 MB |
| Nova busca depois de apagar | Ok: nenhuma cópia |
| Trocar a cópia que fica e apagar | Ok: a escolhida continua na galeria |
| "Manter todas" em um grupo | Ok: o grupo não é mexido |
| Recusar na confirmação do Android | Ok: nada é apagado |
| Cópia que fica sumiu, ou outra mudou, depois da busca | Ok: o grupo é pulado, com aviso |
| O Android apaga só uma parte | Ok: mostra só o que saiu e avisa do resto |
| Permissão de localização negada | Ok: não permite apagar |

**No celular (Android 16, One UI 8.5):**

| Teste | Resultado |
|---|---|
| Aviso do Android antes de apagar | Ok |
| Apagar as cópias de exemplo | Ok |

## Limitações conhecidas

- O Android pode pedir mais de uma confirmação se forem mais de 1.000 cópias de uma vez.
- Conferir vídeos grandes de novo pode demorar alguns segundos.
- O total liberado vale só para aquela exclusão: ainda não há histórico.
