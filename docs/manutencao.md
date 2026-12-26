# Operação e manutenção

## Rodar e revisar

Use Node 22.22.1 e Python 3 na raiz. A aplicação é estática e não depende de npm em produção. Para evitar que outro dispositivo acesse a sua cópia, mantenha o servidor em loopback.

```sh
git switch feature/arduino-interactive-platform
python3 -m http.server 8080 --bind 127.0.0.1
```

Abra http://127.0.0.1:8080/ . Em Termius, encaminhe a porta local 8080 à porta 8080 do host SSH em 127.0.0.1. O QR de localhost só funciona num aparelho com o mesmo encaminhamento. Para aulas, use o endereço HTTPS após a aprovação da publicação.

Em outro terminal, numa cópia limpa com histórico completo, rode os testes. Use uma pasta anterior nova, sem arquivos pessoais. A comparação usa o commit da versão pública anterior.

```sh
node motor.test.js
node logica.cjs
npm install --no-save playwright@1.64.1 axe-core@4.11.1
npx playwright install --with-deps chromium
mkdir anterior && git archive b389284 | tar -xC anterior
export BASE_URL=http://127.0.0.1:8080/
node validar.cjs
node plataforma.cjs
node inspecao.cjs
```

## Organização

* index.html é a vitrine. base.css fornece a fonte e tokens comuns. capa.css organiza o enquadramento. tema.css refina a apostila sobre bancada.css e os estilos históricos.
* Arduino do Zero.html mantém P, os capítulos completos, desenhos, código e checklists. O índice de P é persistido. Não reordene o vetor sem migração. A ordem da vitrine foi alinhada a P. Os links #semaforo a #garra continuam abrindo a leitura. O prefixo guia- abre a prática.
* bancada.js controla as telas, a seleção e projeção da placa, as simulações e o editor. motor.js contém as transformações inteiras, os limites, o estado de cada estação e sua validação. Não depende do DOM. kit.js instala as experiências complementares. A geometria é uma ilustração educativa em perspectiva ortográfica, sem dimensões garantidas.
* questoes.js agrupa cinco questões e dois reparos por projeto. estudo.js corrige as respostas, guarda as últimas 2.000 tentativas e gera o relatório. Cada identificação usa 7 × índice do projeto + índice da questão. Alterar a ordem exige migrar o histórico.
* sessao.js separa a sessão normal das sessões temporárias de aula e visita. aula.js controla leitura, notas, QR e projeção. Recarregar a página temporária reinicia seus dados. Ao sair desse modo ou voltar à vitrine reaparece o perfil local. Use um perfil de navegador separado para cada aluno. Não há autenticação, sincronização nem proteção contra outros usuários do mesmo perfil.
* A cópia JSON inclui trilha, capítulos marcados e tentativas. Não inclui checklists, rascunhos, preferências, fios nem notas. CSV contém tentativas. Confira o arquivo antes de confirmar substituição no mesmo perfil. O armazenamento pode ser removido pelo navegador.
* sw.js guarda a lista explícita de recursos. A cada alteração de conteúdo, mude o sufixo de cacheName e inclua novos arquivos. O cache pertence ao escopo do registro relativo. O primeiro carregamento precisa de conexão. O botão de download atualiza a cópia. Um worker em espera só assume após ativação ou saída das abas. Para investigar uma versão antiga, inspecione Application / Service Workers sem limpar localStorage.

## Motor elétrico e limites

O ensaio de Ohm usa resistores ideais positivos. Em série, Req = R1 + R2. Em paralelo, Req = R1 × R2 / (R1 + R2). I = U / Req, P = U × I. Com chave aberta I e P são nulas. A polaridade inverte a corrente convencional. Os traços não modelam tempo de propagação.

Em circuito.js cada terminal é um vértice. Fios, botão fechado e trios verticais internos unem redes equipotenciais. O diagrama reduz a protoboard a dois grupos de cada lado da canaleta com três contatos visíveis por grupo. laboratorio.js desenha as ligações. O exemplo liga D9 ao resistor, ao LED e ao botão em série até GND. Feche o botão para obter (5 V − 2 V) / 300 Ω = 10 mA. A queda de 2 V é uma hipótese. A continuidade conta só condutores ideais. O teste de conflito é conservador e não resolve redes arbitrárias. Ligações adicionais podem ficar fora da análise. Sem cálculo térmico, transientes, carga do servo ou corrente real do microcontrolador. O editor e a bancada de fios são ensaios independentes.

O Dimmer representa três períodos normalizados com fração HIGH aproximada por PWM/255. Não mede frequência física. O potenciômetro usa a razão leitura/1023, referência de 5 V. O eco virtual adota 343 m/s. Exercícios com velocidade diferente informam a hipótese. O LDR ilustrativo usa 100 kΩ / (1 + 0,99 × iluminação percentual) no ramo superior. O dado sorteia de 1 a 6 sem animar as trocas preliminares.

## Interpretador

O parser de bancada.js aceita até 5000 caracteres, uma instrução por linha, comentários //, setup e loop com a sintaxe dos exemplos. O loop precisa conter delay de 20 a 10000 ms. Não há avaliação dinâmica nem laços aninhados. Cada passagem automática cede o controle no próximo delay. O passo manual consome uma instrução. O relógio serial soma delays e ignora tempo das instruções. O monitor conserva 50 linhas.

Use pinMode em setup com OUTPUT para D8, D9, D10 e D13 ou INPUT_PULLUP para D2. digitalWrite usa HIGH, LOW ou digitalRead(2) opcionalmente negado. analogWrite está restrito a D9 e 0–255. Serial.begin(9600) habilita Serial.println com inteiro 0–32767 ou digitalRead(2). O botão de restauração remove a edição local do exemplo. O código para hardware na apostila pode usar instruções fora desse subconjunto. Não há compilador C++, worker ou emulação AVR. Para avaliar AVR8js será necessário decidir como fornecer firmware compilado localmente, medir o custo da toolchain e isolar o processamento antes de aceitar programas gerais.

## Recursos e referências

* A autoria da apostila é de Déborah Silvério Alves Morales. As imagens originais em img/ são identificadas como renderizações próprias em INSIDE.md. A licença de redistribuição independente não foi confirmada.
* [Archivo variável](https://github.com/google/fonts/tree/main/ofl/archivo) é distribuída com a OFL em fonts/archivo-license.txt. O ícone é um desenho do projeto em icon.svg com PNGs renderizados no Chromium. O QR local usa [qrcode-generator 1.4.4](https://www.npmjs.com/package/qrcode-generator/v/1.4.4), MIT em vendor/LICENSE.txt.
* Referência de placa e pinos digitais, PWM e analógicos do [Uno Rev3](https://docs.arduino.cc/hardware/uno-rev3/) e [pinout A000066](https://docs.arduino.cc/resources/pinouts/A000066-full-pinout.pdf). A placa de introdução não substitui a identificação da BlackBoard do kit.
* A Cena Web 4.0 orientou composição, roteiro, inspeção e critérios. As bibliotecas de óptica, física e shaders foram consultadas como referência. Os estudos privados da skill não são distribuídos.

## Publicação e recuperação

Aguardar aprovação humana e testes verdes do PR #3. Após aprovação, integrar em main por revisão normal. Pages publica main na raiz. Conferir o workflow Pages, visitar /Apostila-Arduino/ e testar o redirecionamento para o Semáforo, escopo do worker, offline e atualização em uma segunda aba. Para desfazer, criar PR de reversão a partir do histórico e publicar com nova versão do cache. A base b38928453527b6a799612f68939681647107d35e continua recuperável. Se voltar à versão sem PWA, planejar também um worker de retirada no mesmo escopo para não manter clientes presos na cópia velha.
