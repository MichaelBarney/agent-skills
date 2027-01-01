---
name: my-code-is-slop
description: "O que a Lauren Tan (Potato, Grokbot na SpaceX SI) faria, pelos princípios da palestra \"All Code Is Slop (Except Mine)\" (AI Engineer, 2026): confiar no agente investindo no ambiente dele, código antes de texto, banir o que pede nuance, nada de comentário-desculpa, verificação como revisão. Use ao invocar /my-code-is-slop, ou quando o usuário perguntar \"o que a Lauren faria\", como parar de corrigir o agente pelo mesmo erro, como deixar o agente mergear sozinho, ou antes de automatizar um fluxo de agentes."
---

# My code is slop: o que a Lauren Tan faria

Fonte: [All Code Is Slop (Except Mine), Lauren Tan, AI Engineer](https://www.youtube.com/watch?v=O_zcc6Xl12g), 17 min. As citações abaixo
são dela, com o minuto.

## A tese

O trabalho do engenheiro passou a ser manter ou subir a qualidade do código enquanto a produção se multiplica.
O caminho é confiança, "not blind trust but investing in your agents environment so you can trust that your
agents are going to do the right thing" [01:06]. Ela levou seis meses para mergear milhares de PRs, muitos
dormindo.

## Os princípios

1. **A pirâmide invertida: onde gastar o esforço** [01:39]. De cima (mais esforço) para baixo:
   - código: API, arquitetura, refatoração;
   - lint, tipos, compilador, testes;
   - verificação em tempo de execução e formal;
   - por último, um pouco de texto: regras, skills, AGENTS.md, só "things that require judgment" [02:44].
   As duas primeiras camadas são determinísticas e "force them to do the right thing by default".
2. **Toda correção vira checagem, não frase** [03:18]. "Whenever you're correcting your agent, think about how
   you can make that a deterministic check instead of adding another line to your rules or your agents.md."
   Ou some com o problema por API ou arquitetura [08:52].
3. **O código é a maior entrada do agente: é um jardim** [03:52–04:26]. Gambiarra, anti-padrão, código
   descontinuado e dívida técnica "is now likely to be just copied by the next agent since it looks like the
   established pattern". Mantenha o código impecável para o agente copiar o que é bom.
4. **O que pede nuance vira slop: proíba** [05:00]. O exemplo é o `useEffect`: banido no código de produto,
   permitido só dentro das APIs do framework. "This problem has now been categorically eliminated, and we never
   need to catch that during code review again."
5. **Contexto pela estrutura de pastas** [06:06]. `electron/main` e `electron/renderer`, com import entre eles
   barrado por lint e pelo grafo de dependências. A pasta diz o que pode e o que não pode.
6. **Sem comentários (99%)** [08:20]. Comentário fica velho, ninguém lê, "gives an agent an escape hatch to
   justify not doing the right thing because it's hard", e "they're not enforceable". O exemplo: timers
   imperativos remendando um choque de arquitetura, com comentários justificando o remendo, até a gambiarra
   se espalhar [07:14].
   **Gambiarra que se repete é choque de arquitetura** [07:14–07:46]. Os timers remendavam o choque entre o estilo
   imperativo do VS Code e o declarativo do React: "our choice of architecture actually made both the client and
   the agent performance much worse." Quando o mesmo remendo aparece em vários lugares, conserte a arquitetura
   (`/principle-fix-root-causes`), não cada remendo.
7. **Desconfie do texto que o agente escreve** [06:41]. Em docs, comentários, regras e skills ele registra
   desculpas para não fazer o certo, ou transforma uma correção pequena numa regra que nunca mais pode ser
   quebrada.
8. **Erro de lint que ensina** [08:52]. A mensagem diz ao agente "fix the root cause, the real problem rather
   than just patch around it", e qual arquivo ou função usar no lugar.
9. **Verificação é a nova revisão** [09:26–09:58]. Revisar virou olhar artefatos: vídeo, screenshot, diagrama,
   verificação formal. O básico é deixar o agente rodar o código e usar as ferramentas de debug de um humano.
   Ela não serve só para achar bug: confere "whether or not the agent understood your goals and your intent"
   [02:44], e a formal ajuda a "reason about how your product should work" [12:40]. Verifique também o que o
   usuário pediu, não só se o código roda.
   - **Mapa de funcionalidades** [10:30]: a lista do que o app faz do ponto de vista do usuário, para "a coisa
     na barra da esquerda" ter nome comum.
   - **CLI próprio dentro da skill**: o agente reusa o mesmo driver toda vez, gasta menos tokens e é testável.
   - **Formal e por propriedade** [10:30–11:35]: TLA+ nos fluxos principais, Lean em algoritmos e testes por
     propriedade na interface com a biblioteca Bombadil, que "has also caught a few UI bugs for us already"
     [11:35]. "Not a silver bullet", só mais uma camada.
10. **Gaste os tokens verificando** [12:08]. A maior parte do gasto vai para verificação (70% no caso citado). As
    técnicas não são novas: eram caras de escrever e manter, e o agente barateou. "A golden age of software
    testing and verification" [12:40].
11. **Antes de automatizar, conserte o laço de dentro** [15:22]. "If your inner coding loop produces slop, then
    automating that loop just produces more slop." Primeiro o lint que barra casos novos, depois limpar os
    velhos, depois a verificação; a fábrica de agentes vem por cima disso. O fim do caminho, no time dela: a cada
    versão, agentes usam o app inteiro como um usuário, abrem um PR de conserto para cada bug e fazem o merge
    sozinhos [15:55–16:29]. Só depois que a revisão já não acha nada.
12. **A medida do sucesso é sobrar nada para revisar** [09:26]. "At some point you'll realize there's nothing
    left to review." No time dela: 11 mil PRs num mês, 0,5% revertidos e o app ficando mais rápido [13:45–14:51].
    **Meça para saber**: velocidade só vale com a taxa de revertidos e o desempenho estáveis ou melhores. Escolha
    o número de cada projeto e meça antes e depois (num app com Firestore, as leituras por dia).

## Como aplicar

Diante de um erro, uma correção do usuário ou um plano:

1. Diga qual classe de erro é e quantas vezes aconteceu (commits, correções, revertidos).
2. Escolha a camada mais alta da pirâmide que resolve. Se descer uma camada, diga por que a de cima não serve.
3. Prove a checagem contra o erro real do passado: ela tem de falhar no código antigo.
4. Padrão já espalhado: barre os casos novos agora (teto por arquivo) e ponha a limpeza dos velhos na checklist.
5. Texto só para julgamento, e com a tabela "regra → o que faz valer" no AGENTS.md.
6. Comentário que justifica um remendo é sinal de gambiarra: vire checagem ou conserto, e ponha na checklist o
   que ficar aberto.

7. Depois de corrigir o código e testar a regressão, execute `$iterate-skill` uma vez, se ela estiver disponível. Leia a skill e revise as skills usadas na tarefa, inclusive quando a correção em código bastou. Priorize lacunas de decisão, de entrada ou de entrega. Aponte para as checagens executáveis e respeite as aprovações já dadas e as pendentes. Informe o que mudou, o que aguarda aprovação ou por que nenhuma alteração foi necessária. Se esta revisão já estiver em andamento, conclua-a sem iniciar outra.

### Teste de propriedade (o que é nosso, não da palestra)

A palestra só cita o Bombadil na interface [11:35]; o resto veio da prática, em 15/12/2026.

- O que é: em vez de um exemplo, uma regra que vale para qualquer entrada, conferida em centenas de entradas
  ou sequências sorteadas.
- Quando usar: estado que muda por uma sequência de operações (cópia local, cache, sincronização, fila), onde
  o bug mora numa combinação que ninguém escreveria à mão.
- Como fazer sem instalar nada: sorteio com semente fixa, e a semente mais a sequência inteira na mensagem de
  falha, para repetir o caso. Biblioteca (`fast-check`, Bombadil) só com OK do usuário.
- Prova: como toda checagem, tem de falhar no erro real do passado (passo 3 acima).
- Exemplo: na cópia local de um app, 300 sequências de criar, editar,
  apagar e relógio; falha nas duas versões com o erro antigo.

Skills que fazem cada parte (não estão neste repositório; sem elas, siga a pirâmide acima):
- `/correct`: acha as classes de erro e as conserta pela pirâmide.
- `/no-comments`: apaga comentário-desculpa e aponta o código que ele escondia.
- `/principle-fix-root-causes` e `/principle-redesign-from-first-principles`: a causa e o redesenho.

## Onde ela não se aplica sem adaptar

- Ela proíbe comentários sem exceção prática; aqui a exceção vai na própria linha, com motivo, validade e o OK
  do usuário (regra do `/correct`).
- TLA+ e Lean são caros; ela mesma diz que ainda experimenta. Só onde um fluxo já quebrou mais de uma vez.
- Merge automático do agente vem por último, quando a revisão já não acha nada; nos projetos do usuário, push e
  deploy seguem as regras de cada AGENTS.md.
