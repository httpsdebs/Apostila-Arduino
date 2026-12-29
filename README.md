# Arduino do Zero

[**Abrir a bancada**](https://httpsdebs.github.io/Apostila-Arduino/Arduino%20do%20Zero.html) · [Laboratório interativo](https://httpsdebs.github.io/Apostila-Arduino/) · [English](README.en.md) · [Contribuir](CONTRIBUTING.md) · [Plano de seis meses](ROADMAP.md)

**O que acontece com o semáforo se o amarelo durar meio segundo a mais?** Na bancada, você pode prever o resultado, avançar uma instrução por vez e observar qual LED acende. Para experimentar, basta um navegador.

![Tela de escolha de projetos com o botão Começar pelo Semáforo e os cartões das oito atividades](docs/guia.jpg)

## Laboratório de bancada
Na [página de entrada](https://httpsdebs.github.io/Apostila-Arduino/), explore a desmontagem de um modelo ilustrativo da placa e selecione 12 componentes pelos pontos interativos. A seção [bancada interativa](https://httpsdebs.github.io/Apostila-Arduino/#sinal) reúne as oito demonstrações com os mesmos valores do motor didático, ações, trechos de código e acesso às aulas completas. O piano e os alertas têm controle de som. A placa não substitui os diagramas elétricos da apostila.

## Uma aula de 20 minutos

1. **Prever · 5 min** — Abra **Começar pelo Semáforo**. Em duplas, leiam os tempos do programa e estimem a duração de um ciclo.
2. **Testar · 10 min** — Respondam à pergunta inicial. Liguem o circuito, pausem e usem **Avançar**. Anotem qual pino corresponde a cada cor. Na etapa de ajuste, mudem o amarelo de 1.500 para 2.000 ms.
3. **Explicar · 5 min** — Qual instrução mudou? Peça à dupla que explique por que o ciclo passou de 9,5 para 10 segundos.

<details>
<summary>Ver a sequência animada da bancada</summary>

![LED verde no D10, amarelo no D9 e vermelho no D8, com a instrução correspondente destacada](docs/semaforo.gif)

A animação reúne capturas em modo passo a passo. A duração dos quadros é ilustrativa.
</details>

## Oito projetos para explorar

| Projeto | Pergunta para investigar | Tempo sugerido |
|---|---|---|
| Semáforo | Como o programa controla a duração de cada luz? | 20 min |
| Piano | Como associar um botão a uma nota? | 30 min |
| Missão Impossível | Que leitura de luz dispara o alarme? | 40 min |
| Dimmer LED | Como converter uma leitura analógica em brilho? | 20 min |
| Pixel | Que mistura de vermelho, verde e azul produz amarelo? | 35 min |
| Dado Eletrônico | Quais segmentos formam cada número? | 60 min |
| Sensor de Ré | Como a distância altera os bipes? | 40 min |
| Garra Robótica | Como o movimento do joystick controla o servo? | 50 min |

## Para estudantes e professores

Déborah Silvério Alves Morales desenvolve e mantém o projeto para iniciantes em programação e eletrônica. Em 2026, lecionou para cerca de **90 estudantes em quatro turmas** da rede pública paulista. Essa estimativa descreve o contexto de ensino. O uso da apostila ainda não foi medido.

A bancada oferece modelos didáticos, um catálogo de 14 peças e exercícios guiados. A simulação aceita um conjunto limitado de instruções. Para a montagem física, consulte a documentação do kit e dos componentes. O modelo introdutório do Uno R3 é ilustrativo e a apostila aborda a BlackBoard do Kit Iniciante V8.

## Como usar localmente

Baixe o ZIP do repositório, extraia a pasta inteira e abra `Arduino do Zero.html`. Mantenha os arquivos CSS, JavaScript e a pasta `img/` juntos. Não há etapa de compilação. As fontes da nova interface são locais. O navegador guarda o progresso localmente, que pode variar conforme o endereço ou perfil usado.

[Como testar e contribuir](CONTRIBUTING.md) · [Notas técnicas](INSIDE.md) · [Fontes e créditos](CREDITS.md)

A [licença MIT](LICENSE) cobre somente o código original. Textos didáticos, imagens, animações e materiais de terceiros ficam fora dessa autorização.
