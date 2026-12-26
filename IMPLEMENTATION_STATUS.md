# Arduino do Zero · acompanhamento

[PR #3 em rascunho](https://github.com/httpsdebs/Apostila-Arduino/pull/3) · [branch](https://github.com/httpsdebs/Apostila-Arduino/tree/feature/arduino-interactive-platform) · base b389284. A versão pública permanece em main. Sem aprovação humana ou merge.

[Inventário e roteiro](docs/auditoria.md) · [Testes e imagens](docs/testes.md) · [Execução, arquitetura, licenças e publicação](docs/manutencao.md)

TESTADO indica apenas o recorte descrito. EM DESENVOLVIMENTO identifica fases parciais, inclusive quando já existem ensaios. Nenhuma fase foi declarada VALIDADA.

|Fase e objetivo|Estado|Arquivos e resultado|Teste ou evidência|Limitação e próxima ação|
|---|---|---|---|---|
|01 Preservar base|TESTADO|docs/auditoria.md, backup local e branch separada|Git, Pages, PRs, capturas|Sem acesso a cópias de outros colaboradores. Revisar histórico de assets.|
|02 Restaurar CI|TESTADO|.github/workflows/inside.yml, validar.cjs, plataforma.cjs, inspecao.cjs. PR, push, logs e vídeos|Actions 51874327126 e ensaios locais|Verificar checks do último SHA.|
|03 Identidade|EM DESENVOLVIMENTO|base.css, tema.css, fonts, capa.css. Archivo local e tokens comuns|Comparação da capa|Restam regras legadas. Consolidar tokens e paleta escura.|
|04 Navegar|TESTADO|index.html, bancada.js. Entrada direta, histórico, menu, capítulos e retomada|Semáforo pela capa, índice, progresso|Conferir retorno em navegadores móveis e posição exata de leitura.|
|05 Cenas|EM DESENVOLVIMENTO|capa.css, index.html. Pulso, placa, camadas e acesso imediato|cena.json e imagens|Abertura com WebP. Falta câmera contínua até o circuito.|
|06 Placa|EM DESENVOLVIMENTO|bancada.js. Projeção 3D CPU, inclinação, vista superior e giro|validar.cjs abre e remonta|Sem traseira detalhada, PBR ou WebGL. Revisar oclusão e pinagem visual.|
|07 Kit|EM DESENVOLVIMENTO|kit.js, bancada.js. 14 entradas, mais sete experiências interativas|logica e plataforma|Completar fichas, tolerância variável e controle inverso dos resistores.|
|08 Projetos|TESTADO|bancada.js. Sete acessos por projeto sobre quatro estados históricos|Oito ajustes completos em plataforma.cjs|Concluir e Simular apontam à mesma prática com validação. Expandir acompanhamento por etapa de montagem.|
|09 Editor|EM DESENVOLVIMENTO|bancada.js. Passo, tempo serial, limpeza, download e rascunhos|Quatro sketches e entradas inválidas|Faltam worker, depuração ampliada, AVR, atalhos e teste de download.|
|10 Montagem|EM DESENVOLVIMENTO|laboratorio.js. Conexões por clique ou seletores, remoção, armazenamento e histórico|Exemplo e desfazer/refazer|Componentes fixos. Falta manipulação espacial, biblioteca livre e importação.|
|11 Motor|EM DESENVOLVIMENTO|circuito.js, motor.js. Continuidade, limite de resistência, polaridade e conflitos|motor.test.js|Um ramo. Expandir para potenciômetro e múltiplos nós sob carga.|
|12 Instrumentos|EM DESENVOLVIMENTO|bancada.js, laboratorio.js. Continuidade, corrente, potência, ciclo PWM e monitor serial|10 mA, chave, PWM e tempo serial|Faltam escalas de osciloscópio e sondas de tensão gerais.|
|13 Avaliar|EM DESENVOLVIMENTO|questoes.js, estudo.js. 40 questões e 16 reparos com hipótese e dicas|Estrutura, limites, tentativa incorreta e acerto|Reparos numéricos. Ampliar formatos e testar soluções por comportamento.|
|14 Professora|EM DESENVOLVIMENTO|aula.js, sessao.js, vendor. Sessão separada, tela cheia, setas, relógio, explicação e QR|SVG e estado inicial limpo|Faltam caneta, borracha, marca-texto, congelamento e testes em TV.|
|15 Leitura|EM DESENVOLVIMENTO|tema.css, aula.js. Notas, favoritos, espaçamento, texto e tema no livro|Captura de leitura e índice|Revisar contraste no escuro, índice recolhível e impressão.|
|16 Progresso|EM DESENVOLVIMENTO|estudo.js, motor.js. Distinções por ação, revisão, CSV, JSON e impressão|Ida e volta JSON e entrada inválida|Histórico limitado. Faltam perfis nomeados, remoção confirmada e exportação de notas.|
|17 PWA|TESTADO|manifest.webmanifest, sw.js, pwa.js, icon*. Cache por escopo e atualização|Chromium recarregado sem rede|Testar instalação real, troca de versão aberta e subdiretório publicado.|
|18 Acesso e desempenho|EM DESENVOLVIMENTO|tema.css, capa.css, aula.js. Menu, qualidade por resolução, redução e contraste|axe.log, nove larguras|Sem comprovação AA. Testar leitor de tela, INP e zoom.|
|19 Testes|TESTADO|motor.test.js, validar.cjs, plataforma.cjs, inspecao.cjs|docs/evidencias e artefatos de Actions|Ampliar para Safari, Firefox, Edge e aparelhos reais.|
|20 Refinamento|EM DESENVOLVIMENTO|capa.css, tema.css. Título, paisagem e contraste corrigidos|Antes/depois e revisão do Dado|Solicitar revisão visual humana antes de publicar.|
|21 Entrega|EM DESENVOLVIMENTO|docs/, README.md, este arquivo, PR #3|Documentação e branch separada|Manter rascunho. Retomar pendências e conferir checks antes da aprovação.|

## Retomada

Começar pelos checks do PR e reproduzir a configuração de docs/manutencao.md. Não trocar a ordem do vetor P nem as chaves de armazenamento existentes. Usar dados sintéticos nas evidências. Repetir a matriz depois de alterar a navegação ou os simuladores. A próxima rodada de produto deve priorizar acessibilidade e montagem guiada, depois cobertura dos componentes e do editor.
