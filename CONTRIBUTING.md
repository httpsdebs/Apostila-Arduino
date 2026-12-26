# Como contribuir | How to contribute

Relatos em português ou inglês são bem-vindos. [Abra uma issue](https://github.com/httpsdebs/Apostila-Arduino/issues/new) com o projeto, a etapa, o navegador, os passos para reproduzir o problema e os resultados esperado e observado. Para dúvidas pedagógicas, indique o trecho e proponha uma explicação. Remova nomes, fotos, notas e outros dados de estudantes.

## Para alterar o código

1. Faça um fork, clone sua cópia e crie uma branch para uma mudança.
2. Na raiz do projeto, execute `python3 -m http.server 8000 --bind 127.0.0.1` e abra [a bancada local](http://127.0.0.1:8000/Arduino%20do%20Zero.html).
3. Com Node.js 20 ou superior, rode os dois comandos abaixo. Se alterar a lógica, inclua um teste para o caso corrigido.

```sh
node --test motor.test.js
node logica.cjs
```

4. Verifique a navegação pelo teclado, a tela estreita e a retomada do progresso ao recarregar a página. Para mudanças de interface, anexe capturas sem dados pessoais.
5. Abra um pull request para `main`. Descreva a mudança, como testou e o que ainda precisa de revisão. Identifique a origem e as permissões de qualquer material externo. Para mudanças de montagem, informe placa, versão, referência técnica e se houve teste físico.

## English

Report the activity, browser, steps, expected result and actual result. Remove student information. Fork the project, work on a branch, run both Node commands above and check keyboard navigation, narrow screens and saved progress. Submit a focused pull request against `main` with test results and source credits. Specify whether hardware changes were verified on a physical board.
