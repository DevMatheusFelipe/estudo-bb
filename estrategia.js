// Metas, fases, revisão e tática. Critérios de professor, apoiados nas fontes citadas em EVID.
const META={VN:13,IF:12,CB:9,PT:9,MF:4,MA:4,AT:4,IN:3};
const RV=[1,7,30,45];
const FASES=[
{k:'base',n:'Base',s:6,m:[.6,.25,.15],alvo:.6,sim:0,o:'Passar uma vez por todos os assuntos, dos que mais valem para os que menos valem.',r:'Leia o resumo, feche e resolva as questões no mesmo bloco. Não espere terminar a teoria para começar as provas.',f:'Você avança ao ler tudo o que já caiu no BB, resolver 100 questões e acertar 60%, a partir da terceira semana.'},
{k:'cons',n:'Consolidação',s:5,m:[.2,.5,.3],alvo:.75,sim:2,o:'Trocar leitura por questões e atacar os assuntos em que você mais erra.',r:'Misture matérias no mesmo dia. Uma redação por semana e um simulado a cada duas semanas.',f:'Você avança com 250 questões e 75% de acerto recente.'},
{k:'des',n:'Desempenho',s:4,m:[.05,.55,.4],alvo:.85,sim:1,o:'Simular a prova inteira e corrigir o que ela mostrar.',r:'Um simulado por semana, em cinco horas e com redação. O dia seguinte é só de correção e erros.',f:'Você avança com dois simulados do BB seguidos em 84 pontos ou mais.'},
{k:'pol',n:'Polimento',s:1,m:[0,.3,.7],alvo:.85,sim:0,o:'Chegar descansado, com o conteúdo à mão.',r:'Reduza as horas em cerca de 40%. Só revisão, erros marcados e leis curtas. Nada de assunto novo.',f:'O último simulado fica para sete dias antes. Na véspera, separe documento e caneta e durma.'}];
const SIMS=['a23','a21','cx24','b21','ba24','c21','b23','c23'],RESERVA=['b23','c23'];
const CAMADAS=[
['Primeiro','Vendas, Informática e Bancários',['mkt','colab','cambio','tec','estr','dados','win','serv'],'Valem 60 dos 100 pontos. Nas provas do BB, estes assuntos são os que mais aparecem dentro delas.'],
['Junto, todos os dias em dose curta','Português e as matemáticas',['interp','sem','porc','jc','amort','func'],'Somam 30 pontos. Dependem de prática contínua, então rendem mais em blocos curtos e frequentes do que em maratona.'],
['Vantagem de quem estuda Direito','Normas e atendimento',['cdc','lbi','norm','gar','sig','pld'],'Você chega quase pronto. Treine o recorte da banca, confira as atualizações e transforme em ponto garantido.'],
['Manter o piso','Atualidades e Inglês',['dig','moeda','voc','leit'],'Valem 10 pontos. Zerar elimina, mas perseguir a nota máxima aqui custa mais do que devolve.']];
const MOT={c:['Não sabia o conteúdo','Volte ao resumo hoje e refaça a questão amanhã.'],p:['Confundi conceitos parecidos','Escreva a diferença em uma frase, com um exemplo de cada.'],l:['Li errado ou pulei uma palavra','Sublinhe o comando e o "exceto" antes de olhar as opções.'],t:['Chutei ou faltou tempo','Marque o assunto e treine três questões dele com relógio.']};
const EVID=[
['Resolver questões e espaçar o estudo têm utilidade alta; reler e grifar, baixa.','Dunlosky e colegas, 2013','https://www.whz.de/fileadmin/lehre/hochschuldidaktik/docs/dunloskiimprovingstudentlearning.pdf'],
['O intervalo ideal cresce com a distância da prova: algo entre 10% e 20% do tempo que falta. Para prazos perto de um ano, cai para 5% a 10%.','Cepeda e colegas, 2008; Carpenter e colegas, 2012','https://files.eric.ed.gov/fulltext/ED536925.pdf'],
['Três retomadas bem espaçadas, com acerto de memória, concentram quase todo o ganho.','Rawson e Dunlosky, 2011','https://eric.ed.gov/?id=EJ934616'],
['Misturar assuntos ajuda um pouco em matemática. Em textos o efeito é incerto, e em vocabulário o bloco único vai melhor.','Brunmair e Richter, 2019','https://reference.medscape.com/medline/abstract/31556629']];
