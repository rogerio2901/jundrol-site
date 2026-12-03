// Technical articles for /conteudo/. General maintenance guidance only: no claims about stock, lead times or services.
export const ARTICLES = [
  {
    slug: 'identificar-rolamento-sem-codigo',
    tag: 'Rolamentos',
    icon: 'rolamentos',
    title: 'Como identificar um rolamento sem o código gravado',
    description: 'Código apagado ou ilegível? Com três medidas, o tipo de rolamento e a vedação dá para chegar à referência certa na maioria dos casos.',
    body: `
<p>Desgaste, corrosão e calor costumam apagar a gravação do anel. Quando o código não dá mais para ler, a peça ainda conta quase tudo o que você precisa saber. Na maior parte dos rolamentos padronizados, três medidas e o tipo de construção já levam à referência.</p>

<h2>1. Meça as três dimensões</h2>
<p>Limpe a peça e use um paquímetro. Meça em mais de um ponto e anote em milímetros:</p>
<ul>
  <li><strong>d</strong>: diâmetro interno (o furo, onde entra o eixo);</li>
  <li><strong>D</strong>: diâmetro externo;</li>
  <li><strong>B</strong>: largura do anel.</li>
</ul>
<p>Se as medidas derem valores como 12,70 mm, 19,05 mm ou 25,40 mm, desconfie de um rolamento em polegadas: esses números são frações exatas de polegada (1/2", 3/4" e 1").</p>

<h2>2. Descubra o tipo de rolamento</h2>
<p>Medidas iguais podem existir em construções diferentes, então o tipo importa tanto quanto as dimensões. Observe:</p>
<ul>
  <li><strong>Esferas ou rolos?</strong> Rolos podem ser cilíndricos, cônicos, em barril ou agulhas.</li>
  <li><strong>O anel externo se separa?</strong> No rolamento de rolos cônicos, a capa (anel externo) sai e o cone fica com os rolos.</li>
  <li><strong>Os anéis inclinam um em relação ao outro?</strong> É o caso dos autocompensadores, de esferas ou de rolos.</li>
  <li><strong>A carga é no sentido do eixo?</strong> Rolamentos axiais têm forma de arruela, com as esferas entre dois discos.</li>
</ul>

<h2>3. Veja a vedação</h2>
<p>Anote se o rolamento é aberto, se tem placa metálica (blindagem) ou vedação de borracha, e se ela existe dos dois lados ou de um só. Esses detalhes viram sufixos no código, como ZZ ou 2RS, e cada fabricante usa a sua nomenclatura.</p>

<h2>4. Cruze com a tabela de medidas</h2>
<p>Com tipo e medidas em mãos, a busca nas tabelas dos fabricantes é direta. Um exemplo: um rolamento fixo de uma carreira de esferas com 25 × 52 × 15 mm corresponde à referência 6205. Se o furo é o mesmo, mas a peça é mais robusta (25 × 62 × 17 mm), a referência passa a ser 6305.</p>

<h2>5. Anote também a aplicação</h2>
<p>Rotação, temperatura, tipo de carga e a máquina onde o rolamento trabalha ajudam a confirmar a escolha e a decidir sobre detalhes como folga interna e tipo de vedação.</p>

<h2>O que mandar para consultar</h2>
<ul>
  <li>Foto de frente e de lado, com boa luz;</li>
  <li>As três medidas (d, D e B);</li>
  <li>Qualquer letra ou número que ainda dê para ler;</li>
  <li>Em que máquina e posição o rolamento trabalha.</li>
</ul>`
  },
  {
    slug: 'quantidade-certa-de-graxa',
    tag: 'Lubrificação',
    icon: 'lubrificantes',
    title: 'Graxa demais também prejudica o rolamento: como acertar a quantidade',
    description: 'Excesso de graxa aquece o rolamento e falta de graxa desgasta. Veja referências práticas para o primeiro enchimento e para a relubrificação.',
    body: `
<p>É comum pensar que, na dúvida, mais graxa protege mais. Não é assim. Graxa em excesso é batida pelos elementos rolantes, o atrito interno aumenta, a temperatura sobe e a graxa se degrada mais rápido. O excesso também força os vedadores e acaba vazando. Já a falta de graxa deixa o contato metal com metal e acelera o desgaste.</p>

<h2>Primeiro enchimento</h2>
<p>Uma referência comum nos catálogos dos fabricantes, para rotações normais, é:</p>
<ul>
  <li>preencher completamente o espaço livre dentro do rolamento;</li>
  <li>preencher só uma parte do espaço livre da caixa, em geral de 30% a 50%.</li>
</ul>
<p>Em rotações altas, a recomendação costuma ser de menos graxa na caixa, para evitar aquecimento.</p>

<h2>Quanto colocar na relubrificação</h2>
<p>Uma fórmula de referência muito usada para relubrificar pela lateral do rolamento é:</p>
<p class="formula">Quantidade (g) = 0,005 × D × B</p>
<p>Com D (diâmetro externo) e B (largura) em milímetros. Para um rolamento 6205 (52 × 15 mm), por exemplo: 0,005 × 52 × 15 ≈ 3,9 g.</p>
<p>Para saber quanto a sua engraxadeira entrega por bombada, pese dez bombadas numa balança e divida por dez. Assim a quantidade deixa de ser no olho.</p>

<h2>De quanto em quanto tempo</h2>
<p>O intervalo depende da rotação, da temperatura, da carga e do nível de contaminação do ambiente. Use as tabelas do fabricante do rolamento ou do equipamento como ponto de partida e ajuste com o histórico da máquina. Depois de relubrificar, é normal a temperatura subir um pouco e estabilizar em seguida.</p>

<h2>Cuidados que evitam falhas</h2>
<ul>
  <li><strong>Não misture graxas sem verificar a compatibilidade.</strong> Espessantes diferentes podem reagir e a mistura perde consistência.</li>
  <li><strong>Limpe o bico graxeiro antes de engraxar</strong>, para não empurrar sujeira para dentro do rolamento.</li>
  <li><strong>Rolamentos vedados dos dois lados</strong> (como os 2RS ou ZZ) normalmente saem de fábrica lubrificados para a vida útil e não são relubrificados.</li>
  <li><strong>Escolha a graxa pela condição de trabalho</strong>: temperatura, rotação, presença de água e contato com alimentos mudam a especificação.</li>
</ul>
<p class="small">Os valores acima são referências gerais. Sempre prevalece a recomendação do fabricante do rolamento e do equipamento.</p>`
  },
  {
    slug: 'guia-linear-perdendo-precisao',
    tag: 'Movimentação linear',
    icon: 'movimentacao-linear',
    title: 'Guia linear perdendo precisão: as 4 causas mais comuns',
    description: 'Folga, ruído e movimento travado têm causas conhecidas. Veja o que verificar antes de trocar trilhos e patins.',
    body: `
<p>Guias lineares trabalham com tolerâncias pequenas. Quando a máquina começa a perder repetibilidade, a fazer ruído ou a "pular" no movimento, a causa quase sempre está em uma destas quatro frentes.</p>

<h2>1. Lubrificação e contaminação</h2>
<p>Sem lubrificante suficiente, as esferas desgastam as pistas. Com cavaco, poeira ou fluido de corte entrando no patim, o desgaste é ainda mais rápido. Verifique os raspadores e as vedações dos patins: se estiverem rasgados ou endurecidos, a contaminação entra. Confira também se o sistema de lubrificação está de fato chegando a todos os patins.</p>

<h2>2. Montagem e base</h2>
<p>A guia copia a superfície onde está montada. Base fora de planicidade, trilhos fora de paralelismo, trilho que não encosta na face de referência ou parafusos com torque errado deformam o conjunto e criam pontos de aperto. O sintoma típico é o movimento ficar mais pesado em um trecho do curso.</p>

<h2>3. Desgaste e perda de pré-carga</h2>
<p>Com o uso, a pré-carga diminui e aparece folga. A máquina perde rigidez, vibra mais e o acabamento da peça piora. Patins danificados também podem ter esferas marcadas ou o retentor das esferas quebrado. Na troca, use patins do mesmo tamanho, série e classe de pré-carga indicados pelo fabricante.</p>

<h2>4. Sobrecarga e impactos</h2>
<p>Colisões, cargas fora do centro e momentos maiores que os previstos marcam as pistas. Depois disso, o patim passa a ter pontos de travamento ao percorrer o trilho. Vale revisar o dimensionamento quando a máquina recebeu ferramentas ou dispositivos mais pesados do que os originais.</p>

<h2>Como fazer um teste rápido</h2>
<ul>
  <li>Com a máquina desligada e segura, desloque o patim à mão ao longo do curso e sinta se há trechos ásperos ou degraus;</li>
  <li>Com um relógio comparador, verifique folga e paralelismo;</li>
  <li>Inspecione raspadores, vedações e o estado do lubrificante.</li>
</ul>

<h2>O que informar para a reposição</h2>
<ul>
  <li>Marca e modelo gravados no patim ou no trilho;</li>
  <li>Tamanho, tipo de patim (flangeado ou estreito, por exemplo) e quantidade;</li>
  <li>Comprimento do trilho e furação;</li>
  <li>Fotos do conjunto montado.</li>
</ul>`
  }
];
