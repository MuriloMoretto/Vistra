<h1 align="center">Vistra</h1>

<p align="center"><strong>Sua galeria limpa, organizada e só sua.</strong></p>

<p align="center">
  <img alt="Status" src="https://img.shields.io/badge/status-em%20desenvolvimento-F59E0B" />
  <img alt="Plataforma" src="https://img.shields.io/badge/plataforma-Android-3DDC84?logo=android&logoColor=white" />
  <img alt="Expo" src="https://img.shields.io/badge/Expo-React%20Native-000020?logo=expo&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" />
</p>

O Vistra é um app Android para quem vive recebendo o aviso de **memória cheia**. Ele analisa a galeria, encontra o que parece descartável, organiza o resto por assunto e ajuda a liberar espaço **sem perder as fotos que importam**.

> O projeto está em desenvolvimento, uma versão por vez. O [roteiro](#roteiro) mostra o que já está pronto e o que vem depois. O relato de cada versão fica em [devlog/](devlog).

## O problema

A galeria do celular mistura tudo: a foto da família, o "bom dia" do grupo, o mesmo vídeo recebido três vezes, prints antigos e fotos tremidas. Limpar à mão dá tanto trabalho que quase ninguém limpa. E quando a pessoa precisa achar uma foto específica, só resta rolar a tela.

O Vistra usa **uma única análise para resolver as duas coisas**: o que dá para apagar e onde está cada foto.

## Funcionalidades planejadas

**Limpar**
- Fotos e vídeos repetidos, idênticos ou muito parecidos.
- Fotos borradas, escuras ou tiradas sem querer.
- Imagens de bom dia, correntes, memes e prints.
- Espaço ocupado por grupo e total já liberado.

**Organizar**
- Categorias criadas a partir do que existe na galeria, como cachorro, carro, praia ou comida.
- Só aparecem as categorias que têm fotos, com a quantidade em cada uma.

**Encontrar**
- Busca por categoria e, no futuro, por frase, como "carro vermelho na estrada".

## Princípios

- **Você sempre decide.** Nada é apagado sem revisão e confirmação.
- **Na dúvida, o app não sugere apagar.** Comprovantes e documentos nunca vêm pré-selecionados.
- **Tudo fica no celular.** A análise roda no próprio aparelho, sem conta e sem enviar fotos para a internet.
- **Simples para qualquer idade.** Textos claros, botões grandes e nenhum alarme falso de "celular em perigo".

## Roteiro

| Versão | Entrega | Usa IA? | Situação |
|---|---|---|---|
| **0.1** | Pedir acesso à galeria e mostrar quantos arquivos existem e quanto espaço ocupam | Não | Concluída |
| **0.2** | Encontrar arquivos idênticos e revisar as cópias, sem apagar | Não | Concluída |
| **0.3** | Apagar com confirmação e mostrar o espaço liberado | Não | Em teste |
| **0.4** | Fotos parecidas | Não | |
| **0.5** | Fotos borradas e escuras, além de prints | Não | |
| **0.6** | Categorias automáticas com um modelo pronto | Sim | |
| **0.7** | Modelo próprio para bom dia, correntes, memes e comprovantes | Sim | |
| **0.8** | Acabamento e testes com a família | Sim | |
| **1.0** | Publicação do APK | Sim | |
| **Futuro** | Busca por frase | Sim | |

## Stack prevista

- [Expo](https://expo.dev) + React Native + **TypeScript**
- [Expo Router](https://docs.expo.dev/router/introduction/) para navegação
- [expo-media-library](https://docs.expo.dev/versions/latest/sdk/media-library/) para acessar fotos e vídeos
- [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) para guardar o resultado da análise e não repetir trabalho
- [expo-image](https://docs.expo.dev/versions/latest/sdk/image/) para mostrar as miniaturas
- [ML Kit](https://developers.google.com/ml-kit/vision/image-labeling) para as primeiras categorias, no próprio aparelho
- Modelo próprio de classificação de imagens a partir da versão 0.7
- GitHub Actions para gerar o APK

## Desafios técnicos

| Desafio | Caminho inicial |
|---|---|
| Analisar milhares de fotos sem travar o celular | Processar em lotes, usar miniaturas e salvar o progresso |
| Comparar arquivos grandes | Comparar primeiro o tamanho e calcular o hash só dos candidatos |
| Reconhecer fotos parecidas, mas não idênticas | Hash perceptual, que compara a aparência da imagem |
| Apagar com segurança | Conferir os arquivos de novo, pedir confirmação no app e no Android e checar o que realmente saiu |
| Usar IA nativa com Expo | Build de desenvolvimento, já que módulos nativos extras não rodam no Expo Go |
| Treinar o modelo com categorias brasileiras | Montar um conjunto próprio de imagens, sem usar fotos pessoais sem autorização |

## Autor

**Murilo Moretto Marques**, com apoio do Claude na concepção.

## Licença

A definir.
