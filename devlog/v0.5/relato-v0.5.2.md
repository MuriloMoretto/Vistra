# v0.5.2: Exclusão na galeria real

**Data:** 30/12/2026

## Objetivo

Liberar a exclusão das cópias no APK completo. A busca já foi conferida na galeria real, na v0.5 e na v0.5.1, com o mesmo resultado nas duas.

## O que foi feito

- **Exclusão liberada no APK completo**, com o que já existia desde a v0.3: confirmação do Vistra, confirmação do Android, nova leitura dos arquivos antes de apagar e conferência do que realmente saiu.
- **Apagar um grupo por vez:** cada grupo ganhou um botão para apagar só as cópias dele. Dá para apagar um, conferir na Galeria e só depois seguir.
- **Continuar revisando:** depois de apagar, a pessoa volta para os grupos que faltam, sem precisar procurar de novo.
- **README:** o resultado da v0.5.1 no celular entrou na seção sobre a primeira busca.

## Problemas encontrados e soluções

### Voltar para a revisão depois de cada exclusão

**Causa:** a lista era desmontada ao abrir a confirmação. Quem apagasse um grupo no meio de uma lista longa voltaria para o começo dela.

**Solução:** a lista continua montada por baixo das outras etapas. Os grupos que já passaram pela exclusão saem dela, e os marcados com "Manter todas" ficam.

## Validação

**No computador:** testes no navegador, com galerias simuladas.

| Teste | Resultado |
|---|---|
| Apagar só um grupo | Ok: só as cópias dele saem, e os outros continuam na lista |
| Apagar o restante, com um grupo em "Manter todas" | Ok: esse grupo não é mexido |
| Recusar na confirmação do Android | Ok: nada é apagado |
| Arquivo que sumiu depois da busca | Ok: o grupo é pulado, com aviso |
| Permissão de localização negada | Ok: nenhum botão de apagar aparece |
| APK completo simulado, com 20.000 arquivos | Ok |

**No celular:** pendente.

## Limitações conhecidas

- A exclusão não passa pela lixeira e não pode ser desfeita.
