<h1 align="center">Vistra</h1>

<p align="center"><strong>Sua galeria limpa, organizada e só sua.</strong></p>

<p align="center">
  <img alt="Status" src="https://img.shields.io/badge/status-em%20desenvolvimento-F59E0B" />
  <img alt="Plataforma" src="https://img.shields.io/badge/plataforma-Android-3DDC84?logo=android&logoColor=white" />
  <img alt="Expo" src="https://img.shields.io/badge/Expo-React%20Native-000020?logo=expo&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" />
</p>

O Vistra é um app Android para quem vive recebendo o aviso de **memória cheia**. Ele analisa a galeria, encontra o que parece descartável, organiza o resto por assunto e ajuda a liberar espaço **sem perder as fotos que importam**.

> O projeto está em desenvolvimento, uma versão por vez. O relato de cada versão fica em [devlog/](devlog).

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

## Vale a leitura: como a primeira busca ficou mais rápida

A primeira busca é a que mais pesa, porque o app ainda não conhece nada da galeria. Também é a que decide se a pessoa continua usando o Vistra ou desiste de esperar.

Na v0.5, testada em um celular com **7.683 fotos e vídeos**, essa primeira vez levou **cerca de 3 minutos**. A v0.5.1 mudou o caminho para chegar ao mesmo resultado:

| Etapa | Antes (v0.5) | Depois (v0.5.1) |
|---|---|---|
| **Saber o tamanho dos arquivos** | Abria um por um | Pega todos de uma vez, no índice que o Android já mantém |
| **Procurar cópias** | Lia por inteiro todos os arquivos de mesmo tamanho | Lê só o começo deles e descarta os que já são diferentes |
| **Confirmar as cópias** | Pela leitura do arquivo inteiro | Pela leitura do arquivo inteiro, mas só de quem passou pela peneira |

É como procurar dois livros iguais em uma estante: primeiro você separa os que têm o mesmo número de páginas, depois compara a primeira página e só lê até o fim os que continuam iguais.

**O resultado:** no mesmo celular, a contagem de 7.694 arquivos passou a levar **2 segundos**, e a busca encontrou as mesmas 29 cópias.

**A segurança é a mesma.** O começo do arquivo serve só para descartar. Duas fotos nunca são tratadas como cópias sem que o arquivo inteiro seja comparado.

Os detalhes estão no [relato da v0.5.1](devlog/v0.5/relato-v0.5.1.md).

## Princípios

- **Você sempre decide.** Nada é apagado sem revisão e confirmação.
- **Na dúvida, o app não sugere apagar.** Comprovantes e documentos nunca vêm pré-selecionados.
- **Tudo fica no celular.** A análise roda no próprio aparelho, sem conta e sem enviar fotos para a internet.
- **Simples para qualquer idade.** Textos claros, botões grandes e nenhum alarme falso de "celular em perigo".

## Autor

**Murilo Moretto Marques**, com apoio do Claude na concepção.

## Licença

A definir.
