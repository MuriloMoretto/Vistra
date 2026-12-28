# v0.2: Encontrar e revisar cópias

**Data:** 24/12/2026

## Objetivo

Encontrar fotos e vídeos idênticos e deixar a pessoa revisar o que ficaria e o que sairia. Sem apagar nada: a exclusão fica para a v0.3.

## O que foi feito

- **Botão "Procurar cópias"** na tela inicial, com o progresso da busca na tela.
- **Busca em duas etapas:** primeiro compara o tamanho dos arquivos e só lê o conteúdo (hash SHA-256) de quem empata. Dois arquivos só são tratados como cópias se o conteúdo for exatamente o mesmo.
- **Tela de revisão:** grupos de cópias com miniatura, pasta, data e tamanho. Quem libera mais espaço aparece primeiro.
- **Sugestão do app:** fica a cópia da câmera ou, se não houver, a mais antiga. As outras já vêm marcadas para sair.
- **Escolha com um toque:** tocar em outra cópia faz ela ficar no lugar. "Manter todas" tira o grupo da conta. Não existe opção de não manter nenhuma.
- **Total que daria para liberar**, atualizado a cada escolha.
- **Aviso do WhatsApp:** se a cópia marcada para sair for do WhatsApp, o app avisa que ela pode não abrir mais na conversa.
- **Banco de dados (SQLite):** guarda o hash de cada arquivo comparado, para a próxima busca não precisar ler tudo de novo. Nenhuma foto é copiada para o banco.
- **README:** roteiro novo, com versões menores até a 1.0.

## Problemas encontrados e soluções

### 1. Fotos diferentes só na localização pareceriam idênticas

**Causa:** na leitura comum, o Android pode esconder o local gravado na foto. O app compararia uma versão alterada do arquivo.

**Solução:** o app pede a permissão `ACCESS_MEDIA_LOCATION` e lê o arquivo original. Ele não mostra nem guarda o local. Se a permissão for negada, a busca funciona, mas a tela avisa que a comparação está incompleta, e esses hashes não são guardados.

### 2. A permissão nova faria o acesso total parecer parcial

**Causa:** a `expo-media-library` trata a permissão de localização como parte do acesso à galeria. Quem atualizasse a partir da v0.1 veria o aviso "Você liberou só algumas fotos", mesmo com tudo liberado. O problema foi visto na leitura do código da biblioteca, antes de chegar ao celular.

**Solução:** o acesso total passou a ser perguntado direto ao Android.

### 3. A biblioteca de imagens pede permissões de rede

**Causa:** a `expo-image`, usada nas miniaturas, declara acesso à internet e ao estado da rede.

**Solução:** as duas permissões são bloqueadas no APK final.

## Validação

**No computador:** a busca foi testada no navegador, com uma galeria simulada e os arquivos de exemplo.

| Teste | Resultado |
|---|---|
| Encontrar as cópias | Ok: 4 grupos, 6 cópias, 9,7 MB |
| Foto parecida e arquivos diferentes de mesmo tamanho | Ok: não aparecem como cópias |
| Segunda busca | Ok: mesmo resultado, sem ler os arquivos de novo |
| Trocar a cópia que fica e "Manter todas" | Ok |
| Fotos diferentes só na localização | Ok: não aparecem como cópias quando a permissão é dada |

**No celular (Android 16, One UI 8.5):**

| Teste | Resultado |
|---|---|
| Gerar e instalar o APK | Ok |
| Encontrar as cópias de exemplo | Ok: 4 grupos, 9,7 MB |
| Foto parecida e arquivos diferentes de mesmo tamanho | Ok: não aparecem como cópias |
| Miniaturas, inclusive as dos vídeos | Ok |
| Permissão de localização | Ok: o aviso "Comparação incompleta" não apareceu |

Versão aprovada em 27/12/2026.

## Limitações conhecidas

- Em grupos com três cópias ou mais, dá para manter uma ou todas, mas não só duas.
- As escolhas não são guardadas ao sair da tela de revisão.
- O tempo de busca em uma galeria com milhares de arquivos ainda não foi medido.
