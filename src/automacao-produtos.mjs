// Products listed inside each automation category (/automacao/<categoria>/<produto>/).
// "ref" points to a product already listed in another category (the card links there).
// img: photo key in assets/automacao/fotos/<img>.(jpg|png|webp); without it the category drawing is used.
export const AUTO_PRODUCTS = {
  'robos-articulados': [
    { slug: 'rt605', name: 'Robô articulado RT605', img: 'ra605', text: 'Robô de 6 eixos compacto para carga leve, indicado para manipulação e montagem em ambiente seco.', facts: [['Carga nominal / máx.', '5 / 7 kg'], ['Alcance', '710 ou 909 mm'], ['Repetibilidade', '±0,03 a ±0,04 mm'], ['Proteção', 'IP32']] },
    { slug: 'ra605', name: 'Robô articulado RA605', img: 'ra605', text: 'Robô de 6 eixos para cargas leves, com corpo vedado para ambientes com pó e respingos.', facts: [['Carga nominal / máx.', '5 / 7 kg'], ['Alcance', '710 ou 909 mm'], ['Repetibilidade', '±0,02 a ±0,03 mm'], ['Proteção', 'IP65']] },
    { slug: 'ra610', name: 'Robô articulado RA610', img: 'ra610', text: 'Robô de 6 eixos de porte médio, com versões de maior alcance ou maior carga.', facts: [['Carga', '7 a 30 kg, conforme a versão'], ['Alcance', '1.151 a 1.869 mm'], ['Repetibilidade', '±0,05 a ±0,06 mm'], ['Proteção', 'IP54, punho IP65']] },
    { slug: 'ra620', name: 'Robô articulado RA620', img: 'ra610', text: 'Robô de 6 eixos para peças mais pesadas, paletização e carga de máquinas.', facts: [['Carga', '20 ou 30 kg'], ['Alcance', '1.621 ou 1.739 mm'], ['Repetibilidade', '±0,06 mm'], ['Proteção', 'IP54, punho IP65']] }
  ],
  'robo-scara': [
    { ref: 'robo-scara-serie-lu/rs405-400' },
    { ref: 'robo-scara-serie-lu/rs405-500' },
    { ref: 'robo-scara-serie-lu/rs410-600' },
    { ref: 'robo-scara-serie-lu/rs410-700' },
    { ref: 'robo-scara-serie-lu/rs410-800' }
  ],
  'servomotores': [
    { slug: 'servomotor-em1', name: 'Servomotor CA HIWIN EM1', img: 'servomotor', text: 'Servomotor de corrente alternada com encoder de alta resolução, para eixos de máquinas e automação.', facts: [['Potência', '50 W a 2 kW'], ['Rotação nominal', '3.000 rpm até 750 W; 2.000 rpm de 1 a 2 kW'], ['Encoder', '17 ou 23 bits, incremental ou absoluto'], ['Proteção', 'IP67 até 750 W; IP65 de 1 a 2 kW'], ['Opções', 'Freio e eixo com chaveta']] },
    { slug: 'driver-e1', name: 'Servo driver HIWIN E1', img: 'driver', text: 'Driver para servomotores com função de segurança STO e resposta rápida, com comando por pulso ou rede.', facts: [['Potência', '400 W a 7,5 kW'], ['Resposta de velocidade', '3,2 kHz'], ['Segurança', 'STO integrado'], ['Comunicação', 'Pulso, tensão analógica, EtherCAT, mega-ulink']] },
    { slug: 'driver-e2', name: 'Servo driver HIWIN E2', img: 'driver-e2', text: 'Driver compacto para servomotores de baixa potência.', facts: [['Potência', '500 W a 1,2 kW'], ['Alimentação', '100 a 240 Vca'], ['Encoders', 'Digital, Tamagawa, EnDat, BiSS-C'], ['Comunicação', 'Pulso, EtherCAT, mega-ulink']] },
    { slug: 'controlador-himc', name: 'Controlador de movimento HIMC', img: 'driver', text: 'Controlador que sincroniza vários eixos HIWIN pela rede EtherCAT.', facts: [['Eixos', 'Até 16 sincronizados'], ['Ciclo', '250 µs'], ['Rede', 'EtherCAT']] }
  ],
  'fusos-maquinas-operatrizes': [
    { slug: 'fusos-romi', name: 'Fusos para máquinas Romi', img: 'fuso', text: 'Fusos de esferas de reposição para tornos e centros de usinagem Romi.', facts: [['Medidas comuns', 'D28 × P6, D36 × P10, D40 × P5, D50 × P10, D63 × P16, D80 × P16'], ['Informe', 'Modelo da máquina, eixo e comprimento']] },
    { slug: 'fusos-okuma', name: 'Fusos para máquinas Okuma', img: 'fuso', text: 'Fusos de esferas de reposição para tornos e centros de usinagem Okuma.', facts: [['Tipo', 'Fuso retificado com castanha pré-carregada'], ['Informe', 'Modelo da máquina, eixo e comprimento']] },
    { slug: 'fusos-chiron', name: 'Fusos para máquinas Chiron', img: 'fuso', text: 'Fusos de esferas de reposição para centros de usinagem Chiron.', facts: [['Tipo', 'Fuso retificado de alta velocidade'], ['Informe', 'Modelo da máquina, eixo e comprimento']] },
    { slug: 'fusos-grob', name: 'Fusos para máquinas Grob', img: 'fuso', text: 'Fusos de esferas de reposição para centros de usinagem Grob.', facts: [['Tipo', 'Fuso retificado de alta velocidade'], ['Informe', 'Modelo da máquina, eixo e comprimento']] },
    { slug: 'fusos-fanuc-robodrill', name: 'Fusos para Fanuc Robodrill', img: 'fuso', text: 'Fusos de esferas de reposição para centros de usinagem Fanuc Robodrill.', facts: [['Tipo', 'Fuso retificado de alta velocidade'], ['Informe', 'Modelo da máquina, eixo e comprimento']] }
  ],
  'boston-gear': [
    { slug: 'redutor-serie-700', name: 'Redutor Boston Gear série 700', img: 'bg-redutor', text: 'Redutor de coroa e sem-fim de uma ou duas reduções, com dimensões padronizadas para reposição direta.', facts: [['Potência', '1/40 a 25 hp'], ['Reduções', '5:1 a 3.600:1'], ['Construção', 'Ferro fundido, coroa de bronze, rolamentos de rolos cônicos']] },
    { slug: 'redutor-inox-ss700', name: 'Redutor inox Boston Gear SS700', img: 'bg-inox', text: 'Redutor de aço inoxidável para a indústria de alimentos e áreas com lavagem.', facts: [['Material', 'Aço inoxidável'], ['Uso', 'Alimentos, bebidas e farmacêutica']] },
    { slug: 'redutores-helicoidais', name: 'Redutores helicoidais Boston Gear', img: 'bg-redutor', text: 'Redutores de engrenagens helicoidais das séries 800, 600 e 200, além de planetários Micron.', facts: [['Séries', '800, 600 e 200'], ['Planetários', 'Micron, de precisão']] },
    { slug: 'engrenagens', name: 'Engrenagens Boston Gear', img: 'bg-engrenagens', text: 'Engrenagens de estoque em medidas padrão para transmissão de potência.', facts: [['Tipos', 'Dentes retos, helicoidais, cônicas, coroa e sem-fim, cremalheiras']] },
    { slug: 'acoplamentos', name: 'Acoplamentos Boston Gear', img: 'bg-acoplamento', text: 'Acoplamentos, cardãs e colares para ligar eixos de motores, redutores e máquinas.', facts: [['Linha', 'Acoplamentos, cardãs, colares de eixo, polias e rodas dentadas']] },
    { slug: 'embreagens-centric', name: 'Limitadores de torque Centric', img: 'bg-centric', text: 'Embreagens de sobrecarga que desacoplam a transmissão quando o torque passa do limite ajustado.', facts: [['Tipos', 'Mecânicos e pneumáticos'], ['Faixa', '35 a 50.000 lbf·pol']] }
  ],
  'fusos-de-esferas-hiwin': [
    { slug: 'fuso-retificado', name: 'Fuso de esferas retificado', img: 'fuso', text: 'Fuso de alta precisão para máquinas CNC, mesas de coordenadas e equipamentos de medição.', facts: [['Precisão', 'Classes C0 a C7'], ['Castanha', 'Simples ou dupla, com pré-carga'], ['Pontas', 'Usinadas conforme desenho']] },
    { slug: 'fuso-laminado', name: 'Fuso de esferas laminado', img: 'fuso-laminado', text: 'Fuso de uso geral, mais econômico, para automação e máquinas de posicionamento.', facts: [['Precisão', 'Classes C6 a C10'], ['Uso', 'Automação, transportadores, eixos de posicionamento']] },
    { slug: 'super-s', name: 'Fuso HIWIN Super S', img: 'fuso', text: 'Fuso para alta velocidade, com recirculação das esferas que reduz ruído e aquecimento.', facts: [['Destaque', 'Alta velocidade'], ['Uso', 'Centros de usinagem e máquinas rápidas']] },
    { slug: 'super-t-q1', name: 'Fusos HIWIN Super T e Q1', img: 'fuso', text: 'Fusos de baixo ruído e baixa vibração.', facts: [['Destaque', 'Silencioso'], ['Uso', 'Equipamentos médicos, de laboratório e de escritório']] },
    { slug: 'heavy-load', name: 'Fuso HIWIN Heavy Load', img: 'fuso', text: 'Fuso para cargas axiais altas, usado em injetoras e prensas elétricas.', facts: [['Destaque', 'Alta capacidade de carga'], ['Uso', 'Injetoras e prensas elétricas']] },
    { slug: 'castanha-rotativa', name: 'Fusos HIWIN R1 e R2', img: 'fuso', text: 'Fusos de castanha rotativa: o fuso fica parado e a castanha gira, bom para cursos longos.', facts: [['R1', 'Castanha rotativa'], ['R2', 'Castanha rotativa compacta com rolamento integrado']] },
    { slug: 'ball-spline', name: 'Ball spline HIWIN', img: 'fuso', text: 'Eixo estriado com esferas, que transmite torque e permite movimento linear ao mesmo tempo.', facts: [['Uso', 'Robôs SCARA, máquinas de montagem']] }
  ],
  'guias-lineares-hiwin': [
    { slug: 'hg', name: 'Guia linear HIWIN série HG', img: 'guia-hg', text: 'Guia de esferas para carga alta, com contato em quatro carreiras e autoalinhamento.', facts: [['Tamanhos', '15 a 65'], ['Destaque', 'Carga igual nas quatro direções'], ['Exemplo de código', 'HGH20CA, HGW25CC']] },
    { slug: 'eg', name: 'Guia linear HIWIN série EG', img: 'guia-eg', text: 'Guia de perfil baixo para equipamentos compactos.', facts: [['Destaque', 'Altura reduzida'], ['Uso', 'Automação e equipamentos de pequeno porte']] },
    { slug: 'mg', name: 'Guia miniatura HIWIN série MG', img: 'guia-mg', text: 'Guias miniatura MGN (estreitas) e MGW (largas) para eletrônicos, medição e equipamentos médicos.', facts: [['Tamanhos', 'A partir de 5'], ['Versões', 'MGN e MGW']] },
    { slug: 'rg', name: 'Guia de rolos HIWIN série RG', img: 'guia-rg', text: 'Guia com rolos no lugar de esferas, para alta rigidez e cargas pesadas.', facts: [['Destaque', 'Alta rigidez'], ['Uso', 'Máquinas-ferramenta pesadas']] },
    { slug: 'cg', name: 'Guia linear HIWIN série CG', img: 'guia-hg', text: 'Evolução da HG, com maior capacidade de momento e fita de proteção no trilho.', facts: [['Destaque', 'Maior capacidade de momento']] },
    { slug: 'we', name: 'Guia linear HIWIN série WE', img: 'guia-eg', text: 'Guia de trilho largo, boa para montagem com um trilho só.', facts: [['Destaque', 'Trilho largo, resistente a momento']] },
    { slug: 'qh-qe', name: 'Guias silenciosas HIWIN QH, QE, QW e QR', img: 'guia-hg', text: 'Guias com tecnologia SynchMotion, mais silenciosas e com maior intervalo de lubrificação.', facts: [['Destaque', 'Baixo ruído'], ['Versões', 'QH, QE, QW e QR (rolos)']] }
  ],
  'robo-scara-serie-lu': [
    { slug: 'rs405-400', name: 'Robô SCARA RS405-400-LU', img: 'scara', text: 'SCARA compacto de 4 eixos com raio de 400 mm.', facts: [['Carga nominal / máx.', '2 / 5 kg'], ['Raio', '400 mm'], ['Curso Z', '200 ou 400 mm'], ['Repetibilidade XY', '±0,01 mm'], ['Proteção', 'IP20 (IP40 opcional)']] },
    { slug: 'rs405-500', name: 'Robô SCARA RS405-500-LU', img: 'scara', text: 'SCARA compacto de 4 eixos com raio de 500 mm.', facts: [['Carga nominal / máx.', '2 / 5 kg'], ['Raio', '500 mm'], ['Curso Z', '200 ou 400 mm'], ['Repetibilidade XY', '±0,02 mm'], ['Proteção', 'IP20 (IP40 opcional)']] },
    { slug: 'rs410-600', name: 'Robô SCARA RS410-600-LU', img: 'rs410', text: 'SCARA de 4 eixos para até 10 kg, raio de 600 mm.', facts: [['Carga nominal / máx.', '5 / 10 kg'], ['Raio', '600 mm'], ['Curso Z', '200 ou 400 mm'], ['Repetibilidade XY', '±0,02 mm'], ['Proteção', 'IP20 (IP40 opcional)']] },
    { slug: 'rs410-700', name: 'Robô SCARA RS410-700-LU', img: 'rs410', text: 'SCARA de 4 eixos para até 10 kg, raio de 700 mm.', facts: [['Carga nominal / máx.', '5 / 10 kg'], ['Raio', '700 mm'], ['Curso Z', '200 ou 400 mm'], ['Repetibilidade XY', '±0,02 mm'], ['Proteção', 'IP20 (IP40 opcional)']] },
    { slug: 'rs410-800', name: 'Robô SCARA RS410-800-LU', img: 'rs410', text: 'SCARA de 4 eixos para até 10 kg, raio de 800 mm.', facts: [['Carga nominal / máx.', '5 / 10 kg'], ['Raio', '800 mm'], ['Curso Z', '200 ou 400 mm'], ['Repetibilidade XY', '±0,025 mm'], ['Proteção', 'IP20 (IP40 opcional)']] }
  ],
  'robos-industriais-hiwin': [
    { ref: 'robos-articulados/rt605' },
    { ref: 'robos-articulados/ra605' },
    { ref: 'robos-articulados/ra610' },
    { ref: 'robos-articulados/ra620' },
    { ref: 'robo-scara-serie-lu/rs405-400' },
    { ref: 'robo-scara-serie-lu/rs410-600' },
    { slug: 'rd403', name: 'Robô delta HIWIN RD403', img: 'delta', text: 'Robô delta de alta velocidade para separar e embalar produtos sobre esteira.', facts: [['Eixos', '4'], ['Carga', '3 kg'], ['Área de trabalho', '1.100 mm de diâmetro, 300 mm de altura'], ['Repetibilidade', '±0,1 mm'], ['Proteção', 'IP65']] }
  ],
  'robos-cartesianos': [
    { slug: 'kk', name: 'Módulo linear HIWIN KK', img: 'kk', text: 'Eixo linear compacto com fuso de esferas e trilho em U, base para montar robôs cartesianos.', facts: [['Tamanhos', 'KK60, KK86 e KK100'], ['Curso', 'Até 1.228 mm'], ['Repetibilidade', '±0,003 mm (precisão) ou ±0,01 mm']] },
    { slug: 'ka', name: 'Módulo linear HIWIN KA', img: 'ka', text: 'Eixo com base de alumínio, acionado por fuso ou correia, para cursos longos.', facts: [['Acionamento', 'Fuso de esferas ou correia'], ['Repetibilidade', '±0,01 mm']] },
    { slug: 'ks-ku', name: 'Módulos lineares HIWIN KS e KU', img: 'ks', text: 'Eixos fechados com fita de vedação inox, para ambientes com pó.', facts: [['Destaque', 'Fita de vedação inox'], ['Acionamento', 'Fuso de esferas (KS também por correia)']] },
    { slug: 'km', name: 'Robô cartesiano HIWIN KM', img: 'km', text: 'Sistema cartesiano pronto, montado com módulos KK em XY ou XYZ.', facts: [['Configurações', 'XY e XYZ em balanço'], ['Motores', 'Servos de 50 W a 1 kW']] }
  ]
};
