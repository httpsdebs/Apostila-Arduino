# Arduino do Zero — Inside the Board

## Referência para revisão

A base é o commit d47347159e805cadfed09ccf17cb74a184d00c14, preservado em `backup/pre-inside-d473471`. O endereço continua usando `Arduino do Zero.html`. O navegador carrega HTML, CSS e scripts locais. Não há etapa de compilação.

O HTML original combina estilos, capítulos, montagem em SVG, checklists, códigos e exercícios. Os oito capítulos gerais são orientação, kit, conceitos, instalação e Blink, leitura de código, comandos, problemas e glossário. Entre comandos e problemas aparecem os oito projetos. O conteúdo do kit BlackBoard V8 continua distinto do modelo introdutório do Uno R3.

Antes, a abertura reutilizava o semáforo e o índice não pesquisava o texto. A trilha registrava estações, erros e controles. Os checklists guardavam cada passo separadamente. A revisão conserva essas chaves e acrescenta `inside-read` para os capítulos. Na simulação anterior, avançar com o circuito desligado pulava a luz verde. Alterar o amarelo também reiniciava a contagem das outras cores. Agora o primeiro avanço começa em D10 e a mudança de duração só recarrega a espera se o amarelo estiver aceso.

## Percurso

| Cena | Ação e retorno | Alternativa |
| --- | --- | --- |
| 01 | A câmera se aproxima e o pulso percorre a placa em 1,9 s. A máscara do título se abre em 1 s. Voltar ao início reinicia a abertura. | Pular abertura ou usar o índice no cabeçalho. |
| 02 | Rolar uma altura de tela separa 11 grupos com interpolação cúbica suave. Voltar inverte o gesto até um ajuste manual. Girar, selecionar, ampliar e remontar alteram o modelo. | Painel adicional em telas pequenas. Seleção por teclado. Movimento reduzido usa controles manuais. |
| 03 | A fonte muda de polaridade e dois resistores mudam a resistência equivalente. Inverta os controles para comparar. | Valores numéricos independentes do fluxo animado. |
| 04 | A peça escolhida revela o desenho ou a montagem. Os anéis, o botão e o divisor permitem uma previsão antes da prática. | Texto e ligação para a montagem completa. |
| 05 | O editor realça a última escrita antes da espera. Pausar mantém o tempo restante. Editar interrompe a execução. | Restaurar repõe o exemplo. |
| 06 | Prever, testar e ajustar nas oito estações. Retomar pelo mapa. | A consulta livre inclui as etapas físicas e os sketches completos. |
| 07 | A placa se recompõe. ON indica energia e os demais indicadores representam marcos de progresso apenas nesta cena. | A lista textual distingue capítulos e projetos pendentes. |

## Limites e fontes

A geometria, a projeção ortográfica, os materiais e os controles de estudo foram escritos para esta versão. A metodologia e a interpolação seguem os estudos da Cena Web 4.0. O pacote da skill não é redistribuído. Mantêm-se as figuras e os recursos originais do repositório, cuja licença continua em aberto. Não foram incluídos modelos, fontes, músicas ou fotografias de terceiros.

O modelo usa polígonos projetados em Canvas 2D. É uma aproximação com ordenação de faces, sem malha CAD, ray tracing ou reprodução das trilhas reais. Pode haver oclusões em certas rotações. As trilhas animadas não servem de guia de montagem. O catálogo usa figuras vetoriais e vistas de circuito. A montagem virtual confere uma combinação de terminais contra cada exemplo original, sem resolver redes arbitrárias.

O editor valida um subconjunto de instruções com uma por linha. O painel de ajuda especifica pinos, faixas e sintaxe. Os quatro exemplos usam saídas digitais, PWM, entrada com pull-up, monitor serial e esperas. Não há emulação de CPU ou execução livre. Os oito projetos anteriores usam seus próprios modelos didáticos.

Fontes oficiais consultadas para o [Uno R3](https://docs.arduino.cc/hardware/uno-rev3/), a [pinagem e os limites de corrente](https://docs.arduino.cc/resources/pinouts/A000066-full-pinout.pdf) e a [alimentação do servo](https://docs.arduino.cc/learn/electronics/servo-motors/). A ficha do fabricante da peça utilizada deve orientar a montagem. Não houve verificação física do kit.

## Verificação

- `node motor.test.js` cobre cinco grupos de testes do motor.
- `node logica.cjs` executa o código em Node com elementos de interface simulados. Verifica as quatro etapas das oito estações, o catálogo, os dois cálculos, os programas e entradas inválidas.
- `validar.cjs` depende do Playwright e de um servidor local com a referência original na pasta anterior. O workflow prepara o ambiente, desativa WebGL e prevê capturas em 320 × 640, 390 × 844, 768 × 1024, 1366 × 768, 1440 × 900 e 1920 × 1080.

As verificações em Node passaram. As prévias isoladas da geometria ajudaram a corrigir a ocultação dos soquetes. O navegador local falhou ao inicializar. Capturas de página, revisão por leitor de tela, testes em aparelhos, verificação elétrica integral, métricas de carregamento e revisão humana permanecem pendentes. O avaliador da Cena Web não dispõe de evidências para uma pontuação total. O tamanho bruto dos quatro arquivos em tempo de execução é de aproximadamente 164 KB. Isso não mede LCP, CLS, INP ou fluidez.

## Vitrine e identidade visual

`index.html` é a abertura. A apostila continua em `Arduino do Zero.html` e usa `tema.css`. As imagens em `img/` são renderizações 3D próprias, ilustrativas, e não servem de guia de montagem.
