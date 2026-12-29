'use strict';
// Coordenadas do modelo render_board.py, mm antes de transformações.
// Câmera ortográfica: (-9,-12,11), alvo (0,0,1), escala 10,6, 880×704.
(function(){
 const items=[
  {id:'pcb',step:0,title:'Placa de circuito (PCB)',short:'PCB',desc:'Sustenta as peças. As trilhas de cobre conectam os componentes e transportam os sinais elétricos.',group:'pcb',xyz:[43,19,.15],offset:[105,6]},
  {id:'reset',step:0,title:'Botão RESET',short:'RESET',desc:'Reinicia o microcontrolador e faz o programa começar novamente, sem apagar o sketch gravado.',group:'support',xyz:[5.55,4.5,4.2],offset:[-105,28]},
  {id:'indicators',step:0,title:'LEDs indicadores',short:'LEDs',desc:'Indicam alimentação e atividade. O LED L costuma indicar a saída digital 13 no Uno R3.',group:'support',xyz:[62.75,15.3,.7],offset:[74,-85]},
  {id:'chip',step:1,title:'Microcontrolador ATmega328P',short:'ATmega328P',desc:'Executa o sketch: lê os sensores, processa instruções e controla as saídas digitais e os sinais PWM.',group:'chip',xyz:[43,34,5.25],offset:[114,-47]},
  {id:'serial',step:1,title:'Interface USB–serial',short:'USB–serial',desc:'No Uno R3 original, o ATmega16U2 faz a comunicação USB com o computador e a serial do microcontrolador.',group:'support',xyz:[15.5,14,1.47],offset:[102,43]},
  {id:'usb',step:2,title:'Conector USB-B',short:'USB-B',desc:'Transmite o programa e dados entre computador e placa. Também pode alimentar o Arduino por USB.',group:'ports',xyz:[2,15,11],offset:[-98,75]},
  {id:'dc',step:2,title:'Entrada DC',short:'Entrada DC',desc:'Conector para fonte externa compatível. O regulador da placa adapta a alimentação; consulte as especificações antes de ligar.',group:'ports',xyz:[4,45,9.4],offset:[-72,-64]},
  {id:'capacitors',step:2,title:'Capacitores de alimentação',short:'Capacitores',desc:'Ajudam a estabilizar a tensão, armazenando energia por instantes e reduzindo oscilações na alimentação.',group:'support',xyz:[15,40,6.75],offset:[106,-22]},
  {id:'digital',step:3,title:'Pinos digitais',short:'Digitais',desc:'Leem entradas digitais ou comandam saídas HIGH/LOW. Os pinos marcados com ~ também suportam PWM.',group:'headers',xyz:[31,2.27,8.2],offset:[76,84]},
  {id:'power',step:3,title:'Pinos de alimentação',short:'Alimentação',desc:'Reúnem conexões como 5V, 3,3V, GND e Vin. Verifique o diagrama e os limites de corrente antes de alimentar periféricos.',group:'headers',xyz:[35,51,8.2],offset:[-103,-26]},
  {id:'analog',step:3,title:'Entradas analógicas A0–A5',short:'Analógicos',desc:'Convertem a tensão dos sensores em valores numéricos. O ADC padrão do Uno R3 possui resolução de 10 bits (0–1023).',group:'headers',xyz:[56,51,8.2],offset:[105,19]},
  {id:'icsp',step:3,title:'Conector ICSP',short:'ICSP',desc:'Expõe sinais SPI e permite programação em circuito. O Uno R3 possui conectores ICSP para seus microcontroladores.',group:'headers',xyz:[64.9,26.8,5.7],offset:[76,60]}
 ];
 const project=(item,frame)=>{
   const s=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
   const t=frame/24, lift={pcb:0,support:1.08*s((t-.24)/.50),chip:3.12*s((t-.06)/.62),ports:1.9*s((t-.14)/.66),headers:2.25*s((t-.18)/.70)}[item.group];
   const [x,y,z]=item.xyz,p=[(x-34.3)*.1,(y-26.7)*.1,z*.1+lift-1];
   const norm=Math.sqrt(325),right=[.8,-.6,0],up=[(6/norm),(8/norm),(15/norm)];
   return [.5+(p[0]*right[0]+p[1]*right[1])/10.6,.5-(p[0]*up[0]+p[1]*up[1]+p[2]*up[2])/(10.6*704/880)];
 };
 if(typeof module==='object'){module.exports={items,project};return}
 window.BoardParts={items,project};
})();
