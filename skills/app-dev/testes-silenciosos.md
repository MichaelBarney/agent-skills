# Testes que não atrapalham quem usa o Mac

O usuário usa o Mac enquanto os agentes testam. Teste não toca som, não mostra janela nem menu na tela e não rouba o
foco. Em 28/12/2026 os testes de um app tocaram o som de erro 849 vezes em 6 horas, em duas abas ao mesmo tempo, e ele
achou que algo estranho usava o computador.

Tudo aqui roda no Mac, não na nuvem. `<pasta-da-skill>` é a pasta deste arquivo.

## Num app nativo

1. **Som, menu e janela entram por um lugar só**, recebido de fora e sem valor padrão. Só o `main` passa o de verdade; o
   teste passa um falso, que anota o pedido.
2. **O teste confere o pedido** ("bipou uma vez", "pediu o menu"), em vez de só ficar mudo.
3. **Tecla que ninguém trata também bipa**, e quem toca é o AppKit, não o código do app. A janela de teste é uma subclasse
   de `NSWindow` com `noResponder(for:)` e `keyDown(with:)` vazios. Só o primeiro não basta quando a janela tem um
   `NSWindowController`: a tecla segue para ele, e o bipe sai de lá.
4. **Janela ou painel que precisa existir de verdade** fica com `alphaValue = 0` e `ignoresMouseEvents = true`. Só pôr fora
   da tela não basta: o AppKit pode trazer de volta a janela com título. Teste não chama `NSApp.activate`.
5. **Uma conferência recusa o uso direto** (`NSSound.beep`, `popUp`, `activate`) fora desse lugar, dentro do comando de testes.

## Medir: antes e depois

[quieto.m](quieto.m) entra no processo de teste, engole som, menu e janela, e escreve `QUIETO …` com a pilha de chamadas.
A meta é zero linha.

```sh
clang -fobjc-arc -dynamiclib -o "$TMPDIR/quieto.dylib" <pasta-da-skill>/quieto.m -framework AppKit -framework AudioToolbox
DYLD_INSERT_LIBRARIES="$TMPDIR/quieto.dylib" <executável dos testes>
```

- Programas de `/usr/bin` e `/bin` (`perl`, `env`, `sh`) apagam as variáveis `DYLD_*`: chame o executável direto do zsh.
- Não use `lldb` para isso: ele abre um pedido de Touch ID na tela.
- É medição, não conserto: com ele ligado, o teste não prova que o app está mudo.
- Quem tocou o som, pelo log do sistema: `/usr/bin/log show --last 1h --predicate 'process == "systemsoundserverd" AND
  eventMessage CONTAINS "Incoming Request"'`. O nome do programa vem em `inClientPID`; `actionID 4096` é o som de erro.

## Abrir o app e clicar nele

Para o agente usar o app inteiro, sem os testes, a saída comum é uma máquina virtual sem janela
([Flavio Copes](https://flaviocopes.com/mac-test-vm/)): 8 GB de memória e 33 GB de disco. Só com OK do usuário.

## De onde veio

[brief-bar](https://github.com/mnsn/brief-bar/pull/149) (lugar único, janela muda, conferência),
[awesomux](https://github.com/Interactive-Buffoonery/awesomux/pull/1076) (de 79 bipes a zero) e
[whitenoise-mac](https://github.com/marmot-protocol/whitenoise-mac/pull/1549) (janela transparente).
