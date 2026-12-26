# Base e inventário anterior à intervenção

Clone limpo de main b389284, referência local backup/antes-plataforma. PRs incorporados #1 e #2. Pages legacy main /, última publicação consultada 51838876017 verde. Nenhuma alteração local deste projeto encontrada. O diretório inicialmente aberto era de outro projeto e ficou intacto.

|Recurso e arquivo|Dependência e estado observado|Problema e intervenção|Aceite|
|---|---|---|---|
|Capa index.html|img/ WebP, Archivo remota, rolagem|LED invade título, CTA baixo em notebook, #semaforo abre leitura|ação principal abre pergunta diretamente e título legível|
|Camadas e kit index.html|cinco planos WebP e fotos|sem acesso imediato aos controles da apostila|atalhos para placa e kit|
|Apostila Arduino do Zero.html, tema.css|seções geradas por P, checklists locais|barra corta opções em 320 px|acesso por menu e hashes preservados|
|Trilha bancada.js e bancada.css|motor.js, oito estações|ordem da vitrine difere do vetor salvo|usar IDs, manter posições do vetor|
|Placa bancada.js|projeção 3D CPU com seleção|giro limitado a um eixo de controle|inclinação manual e retorno|
|Ohm e catálogo bancada.js|SVG, 14 opções, cálculos ideais|não há chave|abrir zera corrente e potência|
|Editor bancada.js|parser restrito, quatro programas e ligações fixas|edição perdida ao sair|salvar por exemplo, restaurar e baixar|
|Progresso e apresentação bancada.js|localStorage e classe present|validação parcial dos dados, risco de exibir progresso|rejeitar estado corrompido, revisar privacidade|
|Testes motor.test.js, logica.cjs, validar.cjs|Node e Chromium|inside.yml só roda em inside-the-board, falhas 51818729848 e 51818474931|testar push da feature e PR, guardar evidências|

Auditoria local com Chromium sem WebGL. Capturas de referência em /tmp/antes, fonte externa bloqueada para observar fallback. Testes de motor e lógica passaram. A ordem histórica da trilha é Semáforo, Piano, Missão Impossível, Dimmer LED, Pixel, Dado Eletrônico, Sensor de Ré e Garra Robótica.

## Roteiro de interação

|Cena e aprendizado|Enquadramento, luz e profundidade|Gesto, tempo e retorno|Celular e acesso estático|
|---|---|---|---|
|Energia, reconhecer o Uno|macro oblíqua em campo petróleo com sombra de contato|pulso até ON, 900 ms ease-out, ações imediatas, retorno estável|título acima da placa, sem pulso com redução|
|Componentes, separar funções|placa central em fundo claro, planos sobrepostos|rolagem de 0 a 30% abre pilha e depois destaca peças, inversão recompõe|legendas em fluxo e seletor por teclado|
|Circuito, fechar caminho|vista ortogonal, traço claro em plano escuro|chave alterna imediatamente entre caminho e interrupção, gesto reversível|leitura numérica sob controles|
|Código, prever saída|editor e saídas lado a lado em planos distintos|a cada delay realçar escrita, reiniciar volta à primeira|empilhar e manter texto|
|Resultado, testar hipótese|circuito frontal, pino ativo em contraste|avanço discreto por passo, reinício apaga LEDs|rótulos e botões sem arraste|
