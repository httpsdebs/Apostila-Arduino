// Cada bloco segue a ordem histórica de P. Os dois últimos itens são reparos.
const banco=[
[
 ['Qual pino controla o verde?','D10|D8|D9','O primeiro HIGH usa o pino 10.'],
 ['Qual a ordem do ciclo?','Verde, amarelo, vermelho|Amarelo, verde, vermelho|Vermelho, amarelo, verde','Siga as escritas HIGH na ordem do loop.'],
 ['O LED externo dispensa resistor em série.','Falso|Verdadeiro','O resistor limita a corrente.'],
 ['Quantos ms dura um ciclo de 4 s + 1,5 s + 4 s?',9500,'Some as durações e multiplique por mil.'],
 ['Com 3 V sobre 300 Ω, qual a corrente em mA?',10,'I = 3/300 A. Cada ampère corresponde a mil miliampères.'],
 ['O amarelo deve durar 1,5 s. A troca ocorre após 0,15 s. Corrija os ms.','delay(150);',1500,'Observe a unidade do argumento.','1 s contém 1000 ms.'],
 ['O verde deveria acender, mas acende o vermelho. Corrija o número do pino.','digitalWrite(8, HIGH);',10,'Confira a legenda da montagem.','D8 é vermelho, D9 amarelo e D10 verde.']
],[
 ['Qual configuração ativa o resistor interno?','INPUT_PULLUP|OUTPUT|INPUT','O pull-up mantém a entrada em HIGH com a tecla solta.'],
 ['A tecla pressionada liga o pino ao GND. Que nível é lido?','LOW|HIGH','O contato fechado leva o sinal a zero.'],
 ['Qual função interrompe um tom?','noTone|delay|digitalRead','noTone encerra a geração da onda.'],
 ['Qual pino corresponde ao segundo botão do vetor {2,3,4,5}?',3,'O índice 1 aponta para o segundo elemento.'],
 ['Se o período é 4 ms, qual a frequência em Hz?',250,'Divida 1 por 0,004 s.'],
 ['Mi deveria tocar, mas soa Dó. Troque a frequência em Hz.','tone(8, 262);',330,'Consulte a terceira nota.','A tabela é 262, 294, 330 e 349 Hz.'],
 ['A nota está correta, mas o buzzer permanece mudo. Corrija o primeiro argumento.','tone(7, 294);',8,'Siga o fio de sinal do buzzer.','A saída do transdutor é D8.']
],[
 ['Qual componente percebe o feixe?','LDR|Servo|4511','A resistência do LDR varia com a luz.'],
 ['O LDR é lido em qual entrada?','A0|D9|D8','O divisor de tensão alimenta A0.'],
 ['Com luz < 500, o valor 500 dispara o alarme?','Não|Sim','A comparação exclui a igualdade.'],
 ['Qual a maior leitura inteira que dispara com luz < 500?',499,'Subtraia uma unidade do limite.'],
 ['Quantos níveis distintos há de 0 a 1023?',1024,'Inclua o nível zero na contagem.'],
 ['O alarme deveria começar abaixo de 500. A leitura 450 fica silenciosa. Corrija o limite.','if (luz < 400)',500,'A condição é estrita.','A última leitura ativa deve ser 499.'],
 ['Feixe interrompido, buzzer ativo e LED apagado. Corrija o pino do LED.','digitalWrite(8, HIGH);',9,'D8 já aciona o buzzer.','O indicador usa D9.']
],[
 ['O que muda no PWM para controlar o brilho?','Tempo relativo em HIGH|Cor do LED|Valor do resistor','O ciclo de trabalho é a fração ativa do período.'],
 ['Qual terminal do potenciômetro fornece o sinal variável?','Cursor|Extremo em GND|Extremo em 5 V','O cursor percorre a pista resistiva.'],
 ['analogWrite(9, 255) mantém a saída alta no Uno R3.','Verdadeiro|Falso','255 representa o extremo superior.'],
 ['Quanto vale map(512,0,1023,0,255)?',127,'A divisão inteira descarta a fração.'],
 ['Qual o percentual em HIGH para 3 ms ativos em 4 ms?',75,'Divida o tempo ativo pelo período e multiplique por cem.'],
 ['O brilho máximo só chega à metade. Corrija o último argumento.','map(x, 0, 1023, 0, 127)',255,'A saída usa oito bits.','O máximo é 2⁸ menos um.'],
 ['O controle chega ao máximo cedo demais. Corrija o limite superior da entrada.','map(x, 0, 255, 0, 255)',1023,'O ADC usa dez bits.','O máximo é 2¹⁰ menos um.']
],[
 ['Onde ligar o cátodo comum do RGB deste projeto?','GND|5 V|A0','A corrente retorna pelo terminal comum.'],
 ['Quais canais produzem amarelo na mistura aditiva?','R e G|G e B|R e B','Some vermelho e verde.'],
 ['Os três canais devem compartilhar um único resistor?','Não|Sim','Cada canal precisa de limitação própria.'],
 ['Qual o valor do azul em ciano de intensidade máxima?',255,'Ciano combina verde e azul no máximo.'],
 ['Com canal 200 e leitura 512, quanto resulta de 200 × 512 / 1023 em inteiros?',100,'A parte fracionária é descartada.'],
 ['O resultado deveria ser magenta, mas está branco. Corrija o valor de G.','RGB(255, 255, 255)',0,'Identifique o canal excedente.','Magenta combina só vermelho e azul.'],
 ['A escrita destinada ao azul altera o verde. Corrija o pino.','analogWrite(10, 180);',11,'Confira a sequência R, G, B.','Os três canais ocupam D9, D10 e D11, nessa ordem.']
],[
 ['Qual peça converte BCD nos sinais dos segmentos?','4511|LDR|Potenciômetro','O 4511 decodifica quatro entradas.'],
 ['random(1,7) pode retornar 7?','Não|Sim','O limite superior é exclusivo.'],
 ['Qual par forma o algarismo 1?','b e c|a e d|f e g','São as barras à direita.'],
 ['Quantos segmentos formam o algarismo 6?',6,'Apenas b fica apagado entre a e g.'],
 ['Qual o valor decimal de 0101 em BCD?',5,'Some os pesos 4 e 1.'],
 ['Nunca sai seis. Corrija o segundo argumento para sortear de 1 a 6.','random(1, 6)',7,'O valor final não participa.','Use o sucessor do maior resultado.'],
 ['Aparece zero entre os resultados. Corrija o limite inferior.','random(0, 7)',1,'O menor valor participa.','A menor face de um dado é um.']
],[
 ['Por que dividir o percurso sonoro por dois?','Há ida e volta|Há dois LEDs|O sensor usa PWM','O eco retorna ao emissor.'],
 ['Qual alerta ocorre a 21 cm?','Lento|Rápido|Silêncio','A faixa intermediária vai de mais de 20 até 50 cm.'],
 ['A 50 cm o buzzer fica em silêncio.','Falso|Verdadeiro','Só há silêncio acima de 50 cm.'],
 ['Qual a menor distância inteira em cm sem alarme?',51,'É o primeiro inteiro acima de 50.'],
 ['Com velocidade de 340 m/s e eco em 2 ms, qual a distância em cm?',34,'340 × 0,002 / 2 resulta em 0,34 m.'],
 ['O alarme já silencia a 45 cm. Corrija a fronteira para silenciar apenas acima de 50 cm.','if (cm > 40)',50,'Compare a primeira distância silenciosa.','A condição usa maior estrito.'],
 ['O modo rápido começa em 10 cm e deveria começar em 20 cm na aproximação. Corrija o limite.','if (cm <= 10)',20,'A igualdade está incluída.','A última distância rápida é 20 cm.']
],[
 ['Qual atuador posiciona a garra?','Servo|Buzzer|LDR','O comando representa uma posição angular.'],
 ['O botão D2 tem prioridade sobre o eixo no sketch?','Sim|Não','A última escrita substitui a anterior.'],
 ['Com fonte externa apropriada para o servo, que referência compartilhar?','GND|D2|A0','O sinal exige uma referência elétrica comum.'],
 ['Qual o ângulo no centro com map(512,0,1023,40,140)?',90,'Some 40 à parte inteira de 512 × 100 / 1023.'],
 ['Qual a amplitude em graus entre 40° e 140°?',100,'Subtraia o limite inferior do superior.'],
 ['O botão deveria levar ao mínimo, mas leva ao máximo. Corrija o ângulo.','if (!digitalRead(2)) servo.write(140);',40,'Compare os dois limites.','A posição mínima adotada é 40°.'],
 ['O eixo termina em 120°, aquém dos 140° esperados. Corrija o último argumento.','map(x, 0, 1023, 40, 120)',140,'O último argumento define a saída máxima.','Com leitura 1023, o comando deve chegar a 140°.']
]]
