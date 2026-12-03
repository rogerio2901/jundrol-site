// Automation and linear motion pages (/automacao/<slug>/). Figures from the manufacturers' catalogues
// (HIWIN Multi-Axis Robots 2022 and robot datasheet 2019, HIWIN EM1/E1/E2 servo brochure 2023,
// HIWIN single-axis robots / KM catalogue, Boston Gear line card). Check the current datasheet before quoting.
export const AUTO_SECTION_TITLE = 'Movimentação linear e automação robotizada';

export const AUTO_PAGES = [
  {
    slug: 'robos-articulados',
    name: 'Robôs articulados',
    kicker: 'Robôs de 6 eixos',
    lead: 'Braços de 6 eixos que alcançam qualquer ponto e orientação dentro da área de trabalho. Usados para carga e descarga de máquinas, montagem, solda, polimento e paletização.',
    facts: [['Eixos', '6'], ['Carga', '5 a 30 kg, conforme o modelo'], ['Alcance', '710 a 1.869 mm'], ['Repetibilidade', '±0,02 a ±0,06 mm'], ['Fabricante', 'HIWIN']],
    table: {
      head: ['Série', 'Carga nominal / máx.', 'Alcance', 'Repetibilidade', 'Proteção'],
      rows: [
        ['RT605', '5 / 7 kg', '710 ou 909 mm', '±0,03 a ±0,04 mm', 'IP32'],
        ['RA605', '5 / 7 kg', '710 ou 909 mm', '±0,02 a ±0,03 mm', 'IP65'],
        ['RA610', '7 a 30 kg', '1.151 a 1.869 mm', '±0,05 a ±0,06 mm', 'IP54 (punho IP65)'],
        ['RA620', '20 ou 30 kg', '1.621 ou 1.739 mm', '±0,06 mm', 'IP54 (punho IP65)']
      ]
    },
    uses: ['Carga e descarga de tornos e centros de usinagem', 'Montagem e manipulação de peças', 'Solda, polimento e rebarbação', 'Paletização e embalagem'],
    ask: ['Peso da peça mais a garra', 'Distância que o braço precisa alcançar', 'Tempo de ciclo desejado', 'Ambiente (pó, óleo, lavagem)']
  },
  {
    slug: 'robo-scara',
    name: 'Robô SCARA',
    kicker: 'Robôs de 4 eixos',
    lead: 'O SCARA tem dois braços que giram no plano, um eixo vertical e a rotação da ferramenta. É rápido e preciso para pegar e colocar, montar e parafusar em bancadas.',
    facts: [['Eixos', '4 (X, Y, Z e rotação)'], ['Carga máxima', '5 ou 10 kg'], ['Raio de trabalho', '400 a 800 mm'], ['Curso do eixo Z', '200 ou 400 mm'], ['Repetibilidade', '±0,01 a ±0,025 mm']],
    series: [['RS405', 'Compacto, até 5 kg, raio de 400 ou 500 mm'], ['RS410', 'Até 10 kg, raio de 600, 700 ou 800 mm']],
    uses: ['Pick and place em linhas de montagem', 'Parafusamento e inserção de componentes', 'Dosagem de cola e vedante', 'Inspeção com câmera'],
    ask: ['Peso da peça mais a ferramenta', 'Raio e altura de trabalho', 'Ciclos por minuto'],
    more: 'robo-scara-serie-lu'
  },
  {
    slug: 'servomotores',
    name: 'Servomotores',
    kicker: 'Motores e drivers HIWIN',
    lead: 'Servomotores CA com encoder de alta resolução e drivers com rede industrial, para eixos que precisam de posição, velocidade e torque controlados.',
    facts: [['Potência', '50 W a 2 kW (motores EM1)'], ['Rotação nominal', '3.000 rpm até 750 W; 2.000 rpm de 1 a 2 kW'], ['Encoder', '17 bits ou 23 bits, incremental ou absoluto'], ['Proteção', 'IP67 até 750 W; IP65 de 1 a 2 kW'], ['Opções', 'Freio e eixo com chaveta']],
    series: [['Drivers E1', '400 W a 7,5 kW, STO integrado, resposta de 3,2 kHz'], ['Drivers E2', 'Compactos, 500 W a 1,2 kW, 100 a 240 Vca'], ['Comunicação', 'Pulso e tensão analógica, EtherCAT e mega-ulink'], ['Controlador HIMC', 'Até 16 eixos sincronizados']],
    uses: ['Eixos de máquinas e mesas lineares', 'Alimentadores e cortes no comprimento', 'Robôs cartesianos e pórticos', 'Retrofit de máquinas'],
    ask: ['Torque e rotação necessários', 'Tensão disponível', 'Tipo de comando (pulso, EtherCAT)', 'Modelo do motor atual, se for troca']
  },
  {
    slug: 'fusos-maquinas-operatrizes',
    name: 'Fusos para máquinas operatrizes',
    kicker: 'Reposição para máquinas CNC',
    lead: 'Fusos de esferas para tornos, centros de usinagem e retíficas. A identificação é feita pelo diâmetro, passo e comprimento, ou pelo modelo da máquina.',
    facts: [['Como é especificado', 'Diâmetro × passo × comprimento (ex.: D40 × P10)'], ['Precisão', 'Fusos retificados, classes C0 a C7'], ['Montagem', 'Castanha simples ou dupla, com pré-carga'], ['Fabricante', 'HIWIN']],
    series: [['Máquinas', 'Romi, Okuma, Chiron, Grob, Fanuc Robodrill e outras'], ['Exemplos de medidas', 'D28 × P6, D36 × P10, D40 × P5, D50 × P10, D63 × P16, D80 × P16']],
    uses: ['Troca de fuso com folga ou desgaste', 'Eixos X, Y e Z de centros de usinagem', 'Tornos CNC', 'Reforma e retrofit de máquinas'],
    ask: ['Marca e modelo da máquina', 'Eixo (X, Y ou Z)', 'Diâmetro, passo e comprimento total', 'Foto da peça e do flange da castanha']
  },
  {
    slug: 'boston-gear',
    name: 'Produtos Boston Gear',
    kicker: 'Transmissão de potência',
    lead: 'A Boston Gear, marca americana fundada em 1877 e hoje do grupo Altra, fabrica redutores, engrenagens e componentes de transmissão em medidas padrão.',
    facts: [['Redutores série 700', 'Coroa e sem-fim, 1/40 a 25 hp, reduções de 5:1 a 3.600:1'], ['Construção', 'Carcaça em ferro fundido, coroa de bronze, rolamentos de rolos cônicos'], ['Inox', 'Redutores SS700 para a indústria de alimentos']],
    series: [['Redutores', 'Série 700 (sem-fim), 800, 600 e 200 (helicoidais), planetários Micron'], ['Engrenagens', 'Dentes retos, helicoidais, cônicas, coroa e sem-fim, cremalheiras'], ['Acoplamentos e eixos', 'Acoplamentos, cardãs, colares, polias e rodas dentadas'], ['Mancais e buchas', 'Mancais de pé e de flange, buchas de bronze, terminais rotulares'], ['Embreagens Centric', 'Limitadores de torque mecânicos e pneumáticos']],
    uses: ['Transportadores e esteiras', 'Misturadores e agitadores', 'Máquinas de embalagem', 'Reposição de redutores importados'],
    ask: ['Código da plaqueta do redutor', 'Redução e potência', 'Posição de montagem e tipo de eixo']
  },
  {
    slug: 'fusos-de-esferas-hiwin',
    name: 'Fusos de esferas HIWIN',
    kicker: 'Retificados e laminados',
    lead: 'O fuso de esferas transforma giro em movimento linear com pouco atrito e sem folga. A HIWIN fabrica fusos retificados para alta precisão e laminados para uso geral.',
    facts: [['Retificados', 'Classes de precisão C0 a C7'], ['Laminados', 'Classes C6 a C10'], ['Opções', 'Pré-carga, castanha dupla, usinagem das pontas sob desenho']],
    series: [['Super S', 'Alta velocidade'], ['Super T e Q1', 'Baixo ruído e vibração'], ['Super Z', 'Miniatura, compacto'], ['Heavy Load', 'Cargas altas, injetoras e prensas'], ['Cool Type', 'Eixo refrigerado para alta rotação'], ['R1 e R2', 'Castanha rotativa'], ['EL', 'Autolubrificante'], ['Ball spline', 'Eixo estriado com esferas']],
    uses: ['Máquinas CNC e mesas de coordenadas', 'Injetoras e prensas elétricas', 'Robôs cartesianos e eixos lineares', 'Equipamentos de medição'],
    ask: ['Diâmetro e passo', 'Curso e comprimento total', 'Classe de precisão', 'Tipo de castanha e flange']
  },
  {
    slug: 'guias-lineares-hiwin',
    name: 'Guias lineares HIWIN',
    kicker: 'Trilhos e patins',
    lead: 'Trilho e patim com esferas ou rolos recirculantes para guiar cargas em linha reta com precisão e baixo atrito.',
    facts: [['Tamanhos', 'Do 5 (miniatura) ao 65 (carga pesada)'], ['Elementos rolantes', 'Esferas ou rolos'], ['Opções', 'Inox, cromo preto, autolubrificante E2, vedação extra']],
    series: [['HG', 'Carga alta, autoalinhante'], ['CG', 'Maior capacidade de momento'], ['EG', 'Perfil baixo'], ['MG (MGN e MGW)', 'Miniatura'], ['RG', 'Rolos, alta rigidez'], ['WE', 'Trilho largo'], ['QH, QE, QW e QR', 'SynchMotion, mais silenciosas'], ['AG', 'Monobloco angular, compacta']],
    uses: ['Máquinas-ferramenta e routers', 'Automação e robôs cartesianos', 'Equipamentos médicos e de medição', 'Portas e mesas deslizantes'],
    ask: ['Série e tamanho (ex.: HGH20CA)', 'Comprimento do trilho', 'Quantidade de patins por trilho', 'Foto da etiqueta do patim']
  },
  {
    slug: 'robo-scara-serie-lu',
    name: 'Robô SCARA série LU',
    kicker: 'HIWIN RS405 e RS410',
    lead: 'Linha de robôs SCARA HIWIN de 4 eixos em duas famílias: RS405 para cargas leves e RS410 para até 10 kg. O código indica o raio de trabalho e o curso do eixo Z.',
    facts: [['Como ler o código', 'RS410-700-400-LU: raio de 700 mm e curso Z de 400 mm'], ['Proteção', 'IP20 (IP40 opcional)'], ['Repetibilidade da rotação', '±0,01°'], ['Ciclo padrão', '0,42 s (RS405) e 0,52 s (RS410)']],
    table: {
      head: ['Modelo', 'Carga nominal / máx.', 'Raio', 'Curso Z', 'Repetibilidade XY'],
      rows: [
        ['RS405-400-…-LU', '2 / 5 kg', '400 mm', '200 ou 400 mm', '±0,01 mm'],
        ['RS405-500-…-LU', '2 / 5 kg', '500 mm', '200 ou 400 mm', '±0,02 mm'],
        ['RS410-600-…-LU', '5 / 10 kg', '600 mm', '200 ou 400 mm', '±0,02 mm'],
        ['RS410-700-…-LU', '5 / 10 kg', '700 mm', '200 ou 400 mm', '±0,02 mm'],
        ['RS410-800-…-LU', '5 / 10 kg', '800 mm', '200 ou 400 mm', '±0,025 mm']
      ]
    },
    uses: ['Montagem de eletrônicos', 'Separação e alimentação de peças', 'Parafusamento automático', 'Testes e inspeção'],
    ask: ['Peso da peça mais a ferramenta', 'Raio necessário', 'Curso vertical', 'Ciclos por minuto']
  },
  {
    slug: 'robos-industriais-hiwin',
    name: 'Robôs industriais HIWIN',
    kicker: 'Articulados, SCARA e delta',
    lead: 'A HIWIN fabrica robôs articulados de 6 eixos, SCARA de 4 eixos e robôs delta, com controlador e programação próprios. A escolha depende da carga, do alcance e da velocidade.',
    facts: [['Articulados', 'RT605, RA605, RA610 e RA620, de 5 a 30 kg'], ['SCARA', 'RS405 e RS410, até 10 kg'], ['Delta', 'RD403: 3 kg, área de 1.100 mm de diâmetro, IP65']],
    table: {
      head: ['Tipo', 'Eixos', 'Indicado para'],
      rows: [
        ['Articulado', '6', 'Alcance amplo, peças pesadas, solda e usinagem'],
        ['SCARA', '4', 'Montagem rápida em bancada, pick and place'],
        ['Delta', '4', 'Separação em alta velocidade sobre esteira']
      ]
    },
    uses: ['Células de usinagem', 'Linhas de montagem', 'Separação de produtos em esteira', 'Embalagem e paletização'],
    ask: ['O que o robô vai fazer', 'Peso da peça e alcance', 'Produção por hora'],
    links: ['robos-articulados', 'robo-scara-serie-lu']
  },
  {
    slug: 'robos-cartesianos',
    name: 'Robôs cartesianos',
    kicker: 'Eixos lineares XYZ',
    lead: 'Robôs montados com eixos lineares nas direções X, Y e Z. São simples de programar, cobrem áreas grandes e são montados conforme o curso e a carga da aplicação.',
    facts: [['Configurações', 'XY, XZ, YZ, XYZ e pórtico'], ['Acionamento', 'Fuso de esferas ou correia'], ['Repetibilidade', 'Até ±0,003 mm (eixos KK de precisão)'], ['Curso', 'Até 2.500 mm por eixo, conforme o módulo']],
    series: [['KK', 'Fuso e trilho em U, compacto; KK60, KK86 e KK100'], ['KA', 'Base de alumínio, fuso ou correia, cursos longos'], ['KS e KU', 'Com fita de vedação inox, à prova de pó'], ['KM', 'Sistemas cartesianos prontos com módulos KK']],
    uses: ['Pick and place e alimentação de máquinas', 'Dosagem, solda e marcação', 'Paletização leve', 'Inspeção e teste'],
    ask: ['Curso em cada eixo', 'Peso da carga', 'Velocidade e precisão', 'Motor e comando já existentes']
  }
];
