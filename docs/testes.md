# Verificação da plataforma

A referência é main b389284. A coleta local usou Linux, Node 22.22.1 e Playwright 1.64.1 com Chromium headless. O script da Cena Web registrou [18 quadros](evidencias/cena.json) da primeira revisão da capa, sem excesso de largura ou imagem quebrada. A inspeção complementar foi feita nas capturas reais. As fotos antigas foram capturadas com a fonte externa bloqueada, portanto a comparação inclui diferenças de fallback.

## Antes e depois

|Antes|Depois|
|---|---|
|![Capa anterior em notebook](evidencias/antes.png)|![Capa revisada em notebook](evidencias/inicio1366.png)|
|![Capa anterior em celular](evidencias/antes-mobile.png)|![Capa revisada em celular](evidencias/inicio390.png)|

A ilustração antes cruzava o título e o acesso à apostila ficava distante. O novo enquadramento reserva uma coluna para a placa e separa o título das peças. Em [paisagem](evidencias/inicio812.png) a primeira versão exigia rolar para iniciar. A segunda reduz o espaço vertical. Na apostila, o primeiro teste encontrou CSS exposto em 320 px após uma edição de cabeçalho. A estrutura foi corrigida. O título [Dado Eletrônico](evidencias/previsao-dado.png) saía do painel e agora usa a largura do contêiner.

## Ensaios reproduzíveis

* [Oito testes Node](evidencias/motor.log) e [integração em DOM simulado](evidencias/logica.log). Exercitam fases, persistência, rejeição de dados inválidos, PWM, limites, segmentos, oito estações, 14 peças, quatro exemplos, seis entradas rejeitadas e circuito de ramo único.
* validar.cjs em 320×640, 360×800, 390×844, 430×932, 768×1024, 1024×768, 1366×768, 1440×900 e 1920×1080. Rodada completa local passou, incluindo rotação, movimento reduzido em 320 e WebGL desativado. A captura da versão anterior usa CSS remoto de fontes substituído por folha vazia. A revisão da interface móvel ocorreu durante uma repetição, com nova rodada separada em 320, 360 e 390. A CI repete tudo em checkout limpo.
* [Teste funcional](evidencias/pl.log) concluiu [Semáforo](evidencias/projeto0-1366.png) com amarelo a 2 s, Piano com 330 Hz, Missão em 499/500, Dimmer em 127, Pixel em ciano, [Dado](evidencias/projeto5-1366.png) por contagem de segmentos, Ré a 20/51 cm e Garra a 40/90 graus. A primeira expectativa do teste do Dado usava 7 em vez de 6. A correção foi feita no teste. A lógica original ficou preservada.
* Testados também [ramo de 10 mA](evidencias/fios.png) e desfazer/refazer, chave de Ohm, sete experiências extras do kit, passo e restauração de rascunho, monitor serial, [hipótese e nova tentativa](evidencias/diagnostico.png), exportação e reimportação JSON, rejeição de JSON inválido, [QR na aula](evidencias/aula.png) e [recarga offline](evidencias/offline.png). O teste verifica geração do SVG de QR, sem comprovar leitura em câmera física.
* [Axe e métricas](evidencias/axe.log). Cinco ocorrências de contraste na capa motivaram escurecer o fundo do Piano e o rodapé. Sem violações detectadas na segunda passagem pelas sete telas com regras WCAG 2.0 A/AA e 2.1 AA do axe-core 4.11.1. Sem certificação WCAG 2.2. As amostras de LCP e CLS são locais e preliminares, coletadas 300 ms após carregamento de fontes. Não representam tráfego real ou experiência no campus. INP, FPS sustentado e consumo de energia ainda não foram medidos.
* A primeira execução remota verde da branch foi [51874327126](https://github.com/httpsdebs/Apostila-Arduino/actions/runs/51874327126). Conferir os checks do commit mais novo no PR. O workflow antigo falhava no passo único que agregava vários comandos. Não foi possível isolar a versão do Ubuntu como causa.

## Revisão Cena Web

O [formulário](evidencias/avaliacao.json) permanece sem notas e sem revisão humana. As evidências abaixo orientam a avaliação. Nenhuma soma foi presumida.

|Critério|Evidência e limite|
|---|---|
|Originalidade /15|Bancada de fios e guia de projeto próprios. Falta avaliação independente da autoria visual.|
|Arte /15|Comparação das capas e material original. Falta revisão em projetor.|
|Animações /15|Camadas acompanhadas em rolagem e alternativa com redução. Retorno e cadência sem inspeção completa.|
|Interação /10|Teste dos oito ajustes e nova tentativa. Falta observação de uso por alunos.|
|Composição /10|Capturas de capa e Dado após correção de sobreposição. Falta revisar todos os capítulos.|
|Funcionalidade /10|Logs acima. Sem cobertura de todos os caminhos de cada ferramenta.|
|Responsividade /10|Nove resoluções e paisagem. Sem zoom real de 200%, teclado virtual e áreas seguras em aparelho.|
|Desempenho /10|LCP e CLS preliminares. Sem dados de campo.|
|Acessibilidade /5|Axe, controles nativos e redução de movimento. Faltam leitor de tela e percurso completo por teclado.|

Não testado em hardware Arduino, Windows, Android, iOS, Safari, Firefox ou Edge. A aprovação visual e pedagógica continua pendente.
