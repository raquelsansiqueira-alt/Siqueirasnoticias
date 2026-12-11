const express = require('express');
const path = require('path');
const Parser = require('rss-parser');

const crypto = require('crypto');
const app = express();
const PORT = process.env.PORT || 3000;
const TZ = 'America/Sao_Paulo';

const parser = new Parser({
  timeout: 20000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; CentralNoticias/3.22.8)',
    'Accept': 'application/rss+xml, application/xml, text/xml, */*'
  },
  customFields: {
    item: ['News:Source', 'source']
  }
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const BING_NEWS = 'https://www.bing.com/news/search';

const SOURCES = [
  {name:'G1', domains:['g1.globo.com']},
  {name:'Globo.com', domains:['globo.com']},
  {name:'O Globo', domains:['oglobo.globo.com']},
  {name:'Estadão', domains:['estadao.com.br']},
  {name:'Valor Econômico', domains:['valor.globo.com']},
  {name:'Correio Braziliense', domains:['correiobraziliense.com.br']},
  {name:'Folha de S.Paulo', domains:['folha.uol.com.br']},
  {name:'CNN Brasil', domains:['cnnbrasil.com.br']},
  {name:'Veja', domains:['veja.abril.com.br']},
  {name:'IstoÉ', domains:['istoe.com.br']},
  {name:'Metrópoles', domains:['metropoles.com']},
  {name:'UOL', domains:['uol.com.br']},
  {name:'JOTA', domains:['jota.info']},
  {name:'BBC News Brasil', domains:['bbc.com','bbc.co.uk']},
  {name:'ConJur', domains:['conjur.com.br']},
  {name:'Migalhas', domains:['migalhas.com.br']},
  {name:'R7', domains:['r7.com']},
  {name:'DW Brasil', domains:['dw.com']},
  {name:'Poder360', domains:['poder360.com.br']},
  {name:'Agência Brasil', domains:['agenciabrasil.ebc.com.br']},
  {name:'O Tempo', domains:['otempo.com.br']},
  {name:'ICL Notícias', domains:['iclnoticias.com.br']},
  {name:'Revista Oeste', domains:['revistaoeste.com']},
  {name:'Medicina S/A', domains:['medicinasa.com.br']}
];

// Fontes adicionais usadas EXCLUSIVAMENTE no painel STJ.
const STJ_EXTRA_SOURCES = [
  {name:'MídiaNews', domains:['midianews.com.br']},
  {name:'FolhaMax', domains:['folhamax.com']},
  {name:'O Fator', domains:['ofator.com.br']},
  {name:'Times Brasil', domains:['timesbrasil.com.br']},
  {name:'Primeira Página', domains:['primeirapagina.com.br']},
  {name:'Agência iNFRA', domains:['agenciainfra.com']},
  {name:'Gazeta do Povo', domains:['gazetadopovo.com.br']},
  {name:'Estado de Minas', domains:['em.com.br']},
  {name:'O POVO', domains:['opovo.com.br']},
  {name:'CartaCapital', domains:['cartacapital.com.br']},
  {name:'Terra', domains:['terra.com.br']},
  {name:'SBT News', domains:['sbtnews.sbt.com.br']},
  {name:'Jovem Pan', domains:['jovempan.com.br']},
  {name:'Band', domains:['band.com.br']},
  {name:'Exame', domains:['exame.com']},
  {name:'InfoMoney', domains:['infomoney.com.br']},
  {name:'Folha de Mato Grosso', domains:['folhadematogrosso.com.br']},
  {name:'Midiamax', domains:['midiamax.com.br']},
  {name:'Extra', domains:['extra.globo.com']},
  {name:'Intercept Brasil', domains:['intercept.com.br']},
  {name:'revista piauí', domains:['piaui.uol.com.br']},
  {name:'Amado Mundo', domains:['amadomundo.com']},
  {name:'Correio da Manhã', domains:['correiodamanha.com.br']},
  {name:'Broadcast', domains:['broadcast.com.br']},
  {name:'Direito Global', domains:['direitoglobal.com.br']},
  {name:"Jurinews", domains:["jurinews.com.br"]},
  {name:"Juristas", domains:["juristas.com.br"]},
  {name:"O Antagonista", domains:["oantagonista.com.br"]},
  {name:"Crusoé", domains:["crusoe.com.br"]},
  {name:"Money Times", domains:["moneytimes.com.br"]},
  {name:"IstoÉ Dinheiro", domains:["istoedinheiro.com.br"]},
  {name:"Brasil de Fato", domains:["brasildefato.com.br"]},
  {name:"Brasil 247", domains:["brasil247.com"]},
  {name:"Carta de Notícias", domains:["cartadenoticias.com.br"]},
  {name:"Agência Pública", domains:["apublica.org"]},
  {name:"The Brazilian Report", domains:["brazilian.report"]},
  {name:"Brazil Journal", domains:["braziljournal.com"]},
  {name:"Bahia Notícias", domains:["bahianoticias.com.br"]},
  {name:"Correio", domains:["correio24horas.com.br"]},
  {name:"A Tarde", domains:["atarde.com.br"]},
  {name:"Diário do Nordeste", domains:["diariodonordeste.verdesmares.com.br"]},
  {name:"Jornal do Commercio", domains:["jc.ne10.uol.com.br"]},
  {name:"Diario de Pernambuco", domains:["diariodepernambuco.com.br"]},
  {name:"Gazeta de Alagoas", domains:["gazetadealagoas.com.br"]},
  {name:"Cada Minuto", domains:["cadaminuto.com.br"]},
  {name:"Tribuna do Norte", domains:["tribunadonorte.com.br"]},
  {name:"O Popular", domains:["opopular.com.br"]},
  {name:"Jornal Opção", domains:["jornalopcao.com.br"]},
  {name:"Diário de Goiás", domains:["diariodegoias.com.br"]},
  {name:"RDNews", domains:["rdnews.com.br"]},
  {name:"Gazeta Digital", domains:["gazetadigital.com.br"]},
  {name:"Campo Grande News", domains:["campograndenews.com.br"]},
  {name:"A Gazeta", domains:["agazeta.com.br"]},
  {name:"Zero Hora / GZH", domains:["gauchazh.clicrbs.com.br"]},
  {name:"Correio do Povo", domains:["correiodopovo.com.br"]},
  {name:"Bem Paraná", domains:["bemparana.com.br"]},
  {name:"ND Mais", domains:["ndmais.com.br"]},
  {name:"Diário do Pará", domains:["diariodopara.com.br"]},
  {name:"O Liberal", domains:["oliberal.com"]},
  {name:"A Crítica", domains:["acritica.com"]},
  {name:"Imirante", domains:["imirante.com"]},
  {name:"Cidadeverde.com", domains:["cidadeverde.com"]},
  {name:"Jornal da Paraíba", domains:["jornaldaparaiba.com.br"]},
  {name:"Jornal de Brasília", domains:["jornaldebrasilia.com.br"]},
  {name:"Diário do Poder", domains:["diariodopoder.com.br"]},
  {name:"Congresso em Foco", domains:["congressoemfoco.com.br"]},
  {name:"GPS Brasília", domains:["gpsbrasilia.com.br"]},
  {name:"Brasília Capital", domains:["brasiliacapital.com.br"]}
];

const STJ_SOURCES = [...SOURCES, ...STJ_EXTRA_SOURCES.filter(extra =>
  !SOURCES.some(base => base.name === extra.name)
)];

const MINISTERS = [
  {name:'Edson Fachin', label:'Ministro Edson Fachin', terms:['Edson Fachin','Fachin']},
  {name:'Cármen Lúcia', label:'Ministra Cármen Lúcia', terms:['Cármen Lúcia','Carmen Lucia']},
  {name:'Dias Toffoli', label:'Ministro Dias Toffoli', terms:['Dias Toffoli','Toffoli']},
  {name:'Alexandre de Moraes', label:'Ministro Alexandre de Moraes', terms:['Alexandre de Moraes','Moraes']},
  {name:'Luiz Fux', label:'Ministro Luiz Fux', terms:['Luiz Fux','Fux']},
  {name:'Nunes Marques', label:'Ministro Nunes Marques', terms:['Nunes Marques','Kassio Nunes Marques','Kássio Nunes Marques']},
  {name:'André Mendonça', label:'Ministro André Mendonça', terms:['André Mendonça','Andre Mendonca']},
  {name:'Flávio Dino', label:'Ministro Flávio Dino', terms:['Flávio Dino','Flavio Dino']},
  {name:'Cristiano Zanin', label:'Ministro Cristiano Zanin', terms:['Cristiano Zanin','Zanin']},
  {name:'Gilmar Mendes', label:'Ministro Gilmar Mendes', terms:['Gilmar Mendes']}
];


const STJ_MINISTERS = [
  {name:'Luis Felipe Salomão', label:'Presidente Luis Felipe Salomão', terms:['Luis Felipe Salomão','Luis Felipe Salomao','Salomão','Salomao'], president:true},
  {name:'Francisco Falcão', label:'Ministro Francisco Falcão', terms:['Francisco Falcão','Francisco Falcao','Falcão','Falcao']},
  {name:'Nancy Andrighi', label:'Ministra Nancy Andrighi', terms:['Nancy Andrighi','Fátima Nancy Andrighi','Fatima Nancy Andrighi']},
  {name:'João Otávio de Noronha', label:'Ministro João Otávio de Noronha', terms:['João Otávio de Noronha','Joao Otavio de Noronha','João Otávio','Joao Otavio','Noronha']},
  {name:'Humberto Martins', label:'Ministro Humberto Martins', terms:['Humberto Martins']},
  {name:'Maria Thereza de Assis Moura', label:'Ministra Maria Thereza de Assis Moura', terms:['Maria Thereza de Assis Moura','Maria Thereza Moura','Maria Thereza']},
  {name:'Herman Benjamin', label:'Ministro Herman Benjamin', terms:['Herman Benjamin','Antonio Herman de Vasconcellos e Benjamin','Antonio Herman Benjamin']},
  {name:'Og Fernandes', label:'Ministro Og Fernandes', terms:['Og Fernandes','Geraldo Og Fernandes']},
  {name:'Mauro Campbell Marques', label:'Ministro Mauro Campbell Marques', terms:['Mauro Campbell Marques','Mauro Campbell']},
  {name:'Benedito Gonçalves', label:'Ministro Benedito Gonçalves', terms:['Benedito Gonçalves','Benedito Goncalves']},
  {name:'Raul Araújo', label:'Ministro Raul Araújo', terms:['Raul Araújo','Raul Araujo','Raul Araújo Filho','Raul Araujo Filho']},
  {name:'Isabel Gallotti', label:'Ministra Isabel Gallotti', terms:['Isabel Gallotti','Maria Isabel Diniz Gallotti Rodrigues','Maria Isabel Gallotti']},
  {name:'Antonio Carlos Ferreira', label:'Ministro Antonio Carlos Ferreira', terms:['Antonio Carlos Ferreira','Antônio Carlos Ferreira']},
  {name:'Ricardo Villas Bôas Cueva', label:'Ministro Ricardo Villas Bôas Cueva', terms:['Ricardo Villas Bôas Cueva','Ricardo Villas Boas Cueva','Villas Bôas Cueva','Villas Boas Cueva']},
  {name:'Sebastião Reis Júnior', label:'Ministro Sebastião Reis Júnior', terms:['Sebastião Reis Júnior','Sebastiao Reis Junior','Sebastião Reis','Sebastiao Reis']},
  {name:'Marco Buzzi', label:'Ministro Marco Buzzi', terms:['Marco Buzzi','Marco Aurélio Gastaldi Buzzi','Marco Aurelio Gastaldi Buzzi']},
  {name:'Marco Aurélio Bellizze', label:'Ministro Marco Aurélio Bellizze', terms:['Marco Aurélio Bellizze','Marco Aurelio Bellizze','Marco Bellizze']},
  {name:'Sérgio Kukina', label:'Ministro Sérgio Kukina', terms:['Sérgio Kukina','Sergio Kukina','Sérgio Luiz Kukina','Sergio Luiz Kukina']},
  {name:'Moura Ribeiro', label:'Ministro Moura Ribeiro', terms:['Moura Ribeiro','Paulo Dias de Moura Ribeiro']},
  {name:'Regina Helena Costa', label:'Ministra Regina Helena Costa', terms:['Regina Helena Costa']},
  {name:'Rogerio Schietti Cruz', label:'Ministro Rogerio Schietti Cruz', terms:['Rogerio Schietti Cruz','Rogério Schietti Cruz','Rogerio Schietti','Rogério Schietti']},
  {name:'Gurgel de Faria', label:'Ministro Gurgel de Faria', terms:['Gurgel de Faria','Luiz Alberto Gurgel de Faria']},
  {name:'Reynaldo Soares da Fonseca', label:'Ministro Reynaldo Soares da Fonseca', terms:['Reynaldo Soares da Fonseca','Reynaldo Fonseca']},
  {name:'Ribeiro Dantas', label:'Ministro Ribeiro Dantas', terms:['Ribeiro Dantas','Marcelo Navarro Ribeiro Dantas','Marcelo Ribeiro Dantas']},
  {name:'Antonio Saldanha Palheiro', label:'Ministro Antonio Saldanha Palheiro', terms:['Antonio Saldanha Palheiro','Antônio Saldanha Palheiro','Saldanha Palheiro']},
  {name:'Joel Ilan Paciornik', label:'Ministro Joel Ilan Paciornik', terms:['Joel Ilan Paciornik','Joel Paciornik']},
  {name:'Messod Azulay Neto', label:'Ministro Messod Azulay Neto', terms:['Messod Azulay Neto','Messod Azulay']},
  {name:'Paulo Sérgio Domingues', label:'Ministro Paulo Sérgio Domingues', terms:['Paulo Sérgio Domingues','Paulo Sergio Domingues']},
  {name:'Teodoro Silva Santos', label:'Ministro Teodoro Silva Santos', terms:['Teodoro Silva Santos']},
  {name:'Afrânio Vilela', label:'Ministro Afrânio Vilela', terms:['Afrânio Vilela','Afranio Vilela','José Afrânio Vilela','Jose Afranio Vilela']},
  {name:'Daniela Teixeira', label:'Ministra Daniela Teixeira', terms:['Daniela Teixeira','Daniela Rodrigues Teixeira']},
  {name:'Maria Marluce Caldas Bezerra', label:'Ministra Maria Marluce Caldas Bezerra', terms:['Maria Marluce Caldas Bezerra','Marluçe Caldas','Marluce Caldas']},
  {name:'Carlos Pires Brandão', label:'Ministro Carlos Pires Brandão', terms:['Carlos Pires Brandão','Carlos Pires Brandao','Carlos Augusto Pires Brandão','Carlos Augusto Pires Brandao']}
];

// Variações editoriais adicionais do monitoramento STJ.
const STJ_EXTRA_NAMES = {
  'Luis Felipe Salomão': ['Felipe Salomão','Felipe Salomao','Luís Felipe Salomão'],
  'Maria Thereza de Assis Moura': ['Maria Thereza Rocha de Assis Moura'],
  'João Otávio de Noronha': ['João Otávio Noronha','Joao Otavio Noronha'],
  'Maria Marluce Caldas Bezerra': ['Maria Marluce Caldas'],
  'Sebastião Reis Júnior': ['Sebastião Reis Junior']
};
STJ_MINISTERS.forEach(m=>{
  m.terms=[...new Set([...m.terms,...(STJ_EXTRA_NAMES[m.name]||[])])];
});
STJ_MINISTERS.push({name:'Fátima Maranhão',label:'Desembargadora Fátima Maranhão',terms:['Fátima Maranhão','Fatima Maranhao','Maria de Fátima Moraes Bezerra Cavalcanti Maranhão']});

const QUERIES = {
  stf: [
    '"Supremo Tribunal Federal" OR STF',
    'CNJ OR "Conselho Nacional de Justiça"',
    '"Edson Fachin" OR "Cármen Lúcia" OR "Dias Toffoli"',
    '"Alexandre de Moraes" OR "Luiz Fux" OR "Nunes Marques"',
    '"André Mendonça" OR "Flávio Dino" OR "Cristiano Zanin" OR "Gilmar Mendes"'
  ],
  stj: [
    'STJ OR "Superior Tribunal de Justiça"',
    '"Luis Felipe Salomão" OR "Mauro Campbell Marques" OR "Herman Benjamin"',
    '"Francisco Falcão" OR "Nancy Andrighi" OR "João Otávio de Noronha" ',
    '"Maria Thereza de Assis Moura" OR "Og Fernandes" OR "Benedito Gonçalves" OR "Raul Araújo"',
    '"Isabel Gallotti" OR "Antonio Carlos Ferreira" OR "Ricardo Villas Bôas Cueva" OR "Sebastião Reis Júnior"',
    '"Marco Buzzi" OR "Marco Aurélio Bellizze" OR "Sérgio Kukina" OR "Moura Ribeiro"',
    '"Regina Helena Costa" OR "Rogerio Schietti Cruz" OR "Gurgel de Faria" OR "Reynaldo Soares da Fonseca"',
    '"Ribeiro Dantas" OR "Antonio Saldanha Palheiro" OR "Joel Ilan Paciornik" OR "Messod Azulay Neto"',
    '"Paulo Sérgio Domingues" OR "Teodoro Silva Santos" OR "Afrânio Vilela" OR "Daniela Teixeira"',
    '"Maria Marluce Caldas Bezerra" OR "Carlos Pires Brandão"',
    '"Instituto Brasileiro de Estudos e Desenvolvimento de Direito Empresarial"',
    '"Humberto Martins" (ministro OR STJ OR CJF OR tribunal OR magistrado)',
    '"Felipe Salomão" OR "Mauro Campbell" OR "Sebastião Reis"',
    '"Villas Bôas Cueva" OR "Marco Bellizze" OR "Rogerio Schietti" OR "Rogério Schietti"',
    '"Maria Thereza Rocha de Assis Moura" OR "Maria Marluce Caldas" OR "Fátima Maranhão"',
    '"Maria de Fátima Moraes Bezerra Cavalcanti Maranhão"',
    '(CJF OR "Conselho da Justiça Federal" OR "Corregedoria-Geral da Justiça Federal") ("Felipe Salomão" OR "Mauro Campbell" OR "Ribeiro Dantas" OR "Joel Ilan Paciornik")',
    '(CJF OR "Conselho da Justiça Federal") ("Messod Azulay Neto" OR "Paulo Sérgio Domingues" OR "Afrânio Vilela" OR "Daniela Teixeira")',
    '(TSE OR "Tribunal Superior Eleitoral") ("Sérgio Kukina" OR "Marco Bellizze" OR "Villas Bôas Cueva")',
  ],
  judiciario: [
    'AJUFE OR "Associação dos Juízes Federais" OR "Justiça Federal"',
    '"Supremo Tribunal Federal" OR STF',
    'CNJ OR "Conselho Nacional de Justiça"',
    'STJ OR "Superior Tribunal de Justiça"',
    '"Edson Fachin" OR "Cármen Lúcia" OR "Dias Toffoli" OR "Alexandre de Moraes"',
    '"Luiz Fux" OR "Nunes Marques" OR "André Mendonça" OR "Flávio Dino" OR "Cristiano Zanin" OR "Gilmar Mendes"'
  ],
  saude: [
    'saúde OR SUS OR Anvisa',
    '"Ministério da Saúde" OR "plano de saúde" OR "planos de saúde" OR ANS',
    'OMS OR "Organização Mundial da Saúde" OR hospital OR hospitais OR "rede hospitalar"',
    '"Rede D\'Or" OR Hapvida OR "Instituto Consenso"',
    'semaglutida OR Ozempic OR Wegovy OR tirzepatida OR Mounjaro',
    'autismo OR TEA OR "transtorno do espectro autista"',
    'câncer OR oncologia OR tumor OR quimioterapia OR radioterapia OR imunoterapia',
    '"canetas emagrecedoras" OR "caneta emagrecedora" OR obesidade OR bariátrica',
    'Ebola OR sarampo OR "doenças transmissíveis"',
    'pandemia OR pandêmica OR pandêmico OR coronavírus OR covid OR "covid-19" OR "SARS-CoV-2"',
    'gripe OR influenza OR H1N1 OR medicina',
    'dengue OR zika OR chikungunya OR "febre amarela"',
    'tuberculose OR meningite OR hepatite OR HIV OR Aids',
    'vacina OR vacinação OR imunização OR "cobertura vacinal"',
    'diabetes OR insulina OR glicemia',
    '"saúde mental" OR depressão OR ansiedade OR burnout',
    '"saúde da mulher" OR endometriose OR menopausa OR "câncer de mama" OR "colo do útero"',
    'pediatria OR "saúde infantil" OR bronquiolite OR VSR',
    'Alzheimer OR demência OR geriatria OR "saúde do idoso"',
    'infarto OR AVC OR hipertensão OR colesterol OR cardiologia',
    'telemedicina OR "inteligência artificial" medicina OR "IA na saúde"',
    '"pesquisa clínica" OR "estudo clínico" OR "ensaio clínico"',
    'epidemia OR surto OR "emergência sanitária" OR "vigilância epidemiológica"',
    'Fiocruz OR OPAS OR "Organização Pan-Americana da Saúde"'
  ]
};

const CACHE_TTL_MS = 30 * 1000;

// ============================================================
// BUSCA INTELIGENTE GLOBAL v3.19
// - amplia consultas com buscas de segurança por veículo;
// - confirma candidatos também pelo corpo da matéria;
// - preserva sempre a URL original do veículo.
// ============================================================
const SMART_SITE_DOMAINS = [
  'g1.globo.com',
  'metropoles.com',
  'uol.com.br',
  'cnnbrasil.com.br',
  'poder360.com.br',
  'agenciabrasil.ebc.com.br',
  'jota.info',
  'conjur.com.br',
  'migalhas.com.br',
  'valor.globo.com',
  'estadao.com.br',
  'folha.uol.com.br',
  'oglobo.globo.com',
  'correiobraziliense.com.br'
];

const STJ_SMART_SITE_DOMAINS = [
  ...SMART_SITE_DOMAINS,
'midianews.com.br','folhamax.com','iclnoticias.com.br',
  'ofator.com.br','timesbrasil.com.br','primeirapagina.com.br','agenciainfra.com',
  'gazetadopovo.com.br','em.com.br','opovo.com.br','cartacapital.com.br',
  'terra.com.br','sbtnews.sbt.com.br','jovempan.com.br','band.com.br',
  'exame.com','infomoney.com.br',
  'folhadematogrosso.com.br','midiamax.com.br','extra.globo.com','intercept.com.br','piaui.uol.com.br',
  'amadomundo.com','correiodamanha.com.br','broadcast.com.br','direitoglobal.com.br',
  "jurinews.com.br",
  "juristas.com.br",
  "oantagonista.com.br",
  "crusoe.com.br",
  "moneytimes.com.br",
  "istoedinheiro.com.br",
  "brasildefato.com.br",
  "brasil247.com",
  "cartadenoticias.com.br",
  "apublica.org",
  "brazilian.report",
  "braziljournal.com",
  "bahianoticias.com.br",
  "correio24horas.com.br",
  "atarde.com.br",
  "diariodonordeste.verdesmares.com.br",
  "jc.ne10.uol.com.br",
  "diariodepernambuco.com.br",
  "gazetadealagoas.com.br",
  "cadaminuto.com.br",
  "tribunadonorte.com.br",
  "opopular.com.br",
  "jornalopcao.com.br",
  "diariodegoias.com.br",
  "rdnews.com.br",
  "gazetadigital.com.br",
  "campograndenews.com.br",
  "agazeta.com.br",
  "gauchazh.clicrbs.com.br",
  "correiodopovo.com.br",
  "bemparana.com.br",
  "ndmais.com.br",
  "diariodopara.com.br",
  "oliberal.com",
  "acritica.com",
  "imirante.com",
  "cidadeverde.com",
  "jornaldaparaiba.com.br",
  "jornaldebrasilia.com.br",
  "diariodopoder.com.br",
  "congressoemfoco.com.br",
  "gpsbrasilia.com.br",
  "brasiliacapital.com.br"
];

const SMART_SAFETY_TERMS = {
  stf:'STF OR "Supremo Tribunal Federal" OR "Edson Fachin" OR "Cármen Lúcia" OR "Dias Toffoli" OR "Alexandre de Moraes" OR "Luiz Fux" OR "Nunes Marques" OR "André Mendonça" OR "Flávio Dino" OR "Cristiano Zanin" OR "Gilmar Mendes"',
  stj:'STJ OR "Superior Tribunal de Justiça" OR "Luis Felipe Salomão" OR "Nancy Andrighi" OR "Herman Benjamin" OR "Mauro Campbell Marques" OR "Instituto Brasileiro de Estudos e Desenvolvimento de Direito Empresarial"',
  judiciario:'STF OR STJ OR CNJ OR TSE OR AJUFE OR "Justiça Federal" OR Judiciário',
  saude:'saúde OR SUS OR Anvisa OR ANS OR câncer OR autismo OR semaglutida OR dengue OR vacina OR diabetes OR "saúde mental" OR gripe OR medicina',
  geral:'política OR Justiça OR economia OR Brasil OR internacional',
  editorial:'STF OR STJ OR CNJ OR TSE OR Congresso OR Senado OR Câmara OR economia',
  newsletter:'mulheres OR feminicídio OR mobilidade OR transporte OR metrô OR trem'
};

const smartSiteCursor = {};
const ARTICLE_TEXT_CACHE_MS = 10 * 60 * 1000;
const articleTextCache = new Map();

function smartExpandedQueries(queries, context='geral'){
  const base=[...(queries||[])];
  const safety=SMART_SAFETY_TERMS[context] || SMART_SAFETY_TERMS.geral;

  // Uma busca de segurança geral sempre entra.
  base.push(safety);

  // A cada atualização, consulta quatro veículos diferentes.
  // Assim cobrimos todos os veículos sem sobrecarregar o Render.
  const domains=['stj','saude'].includes(context) ? STJ_SMART_SITE_DOMAINS : SMART_SITE_DOMAINS;
  const siteCount=context==='stj' ? 7 : 4;
  const cursor=smartSiteCursor[context] || 0;
  for(let i=0;i<siteCount;i++){
    const domain=domains[(cursor+i)%domains.length];
    base.push(`site:${domain} ${safety}`);
  }
  smartSiteCursor[context]=(cursor+siteCount)%domains.length;

  // STJ: busca nominal individual em rodízio. Em três atualizações todos os 33
  // ministros são consultados, reduzindo perdas sem disparar dezenas de buscas
  // simultâneas a cada ciclo.
  if(context==='stj'){
    const ministerCursor=smartSiteCursor.stjMinisters || 0;
    for(let i=0;i<11;i++){
      const minister=STJ_MINISTERS[(ministerCursor+i)%STJ_MINISTERS.length];
      const variants=[...new Set([minister.name,...minister.terms.filter(t=>t.trim().split(/\s+/).length>=2)])];
      const names=variants.map(t=>`"${t}"`).join(' OR ');
      base.push(`(${names}) (STJ OR CJF OR TSE OR ministro OR ministra OR tribunal OR desembargadora)`);
    }
    smartSiteCursor.stjMinisters=(ministerCursor+11)%STJ_MINISTERS.length;
  }

  return [...new Set(base.filter(Boolean))];
}

async function loadSmartQuerySet(queries,context='geral'){
  const expanded=smartExpandedQueries(queries,context);
  return Promise.allSettled(expanded.map(loadFeed));
}

function stripArticleHtml(html=''){
  return decodeHtmlEntities(
    String(html)
      .replace(/<script[\s\S]*?<\/script>/gi,' ')
      .replace(/<style[\s\S]*?<\/style>/gi,' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi,' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi,' ')
      .replace(/<[^>]+>/g,' ')
      .replace(/\s+/g,' ')
  ).trim();
}

function extractEditorialHtml(html=''){
  const raw=String(html||'');

  // 1) Muitos jornais expõem o texto limpo no JSON-LD (schema.org Article/NewsArticle).
  // Preferimos articleBody porque ele não inclui menu, rodapé, "mais lidas" ou chamadas laterais.
  const bodies=[];
  const bodyRegex=/["']articleBody["']\s*:\s*["']([\s\S]*?)(?<!\\)["']\s*(?:,|})/gi;
  let m;
  while((m=bodyRegex.exec(raw))){
    let value=m[1]
      .replace(/\\n/g,' ')
      .replace(/\\r/g,' ')
      .replace(/\\t/g,' ')
      .replace(/\\"/g,'"')
      .replace(/\\\//g,'/')
      .replace(/\\u([0-9a-f]{4})/gi,(_,h)=>String.fromCharCode(parseInt(h,16)));
    if(value.length>250) bodies.push(value);
  }
  if(bodies.length) return bodies.sort((a,b)=>b.length-a.length)[0];

  // 2) Se não houver articleBody, prioriza a tag <article>.
  const articles=[...raw.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/gi)]
    .map(x=>x[1]).filter(x=>x && x.length>300);
  if(articles.length) return articles.sort((a,b)=>b.length-a.length)[0];

  // 3) Fallback para <main>. Antes de converter em texto, remove blocos que normalmente
  // carregam conteúdo alheio à matéria e geravam falsos positivos no painel STJ.
  const mains=[...raw.matchAll(/<main\b[^>]*>([\s\S]*?)<\/main>/gi)]
    .map(x=>x[1]).filter(x=>x && x.length>300);
  if(mains.length) return mains.sort((a,b)=>b.length-a.length)[0];

  return '';
}

function cleanEditorialBlock(html=''){
  return String(html||'')
    .replace(/<(nav|aside|footer)\b[\s\S]*?<\/\1>/gi,' ')
    .replace(/<[^>]*(?:class|id)=["'][^"']*(?:related|recomend|mais-lidas|mais-lidos|leia-tambem|leia_mais|sidebar|newsletter|footer|menu|share|social)[^"']*["'][^>]*>[\s\S]*?<\/[^>]+>/gi,' ');
}

async function getArticleText(url='', editorialOnly=false){
  if(!url || !/^https?:\/\//i.test(url)) return '';

  const cacheKey=`${editorialOnly?'editorial':'page'}|${url}`;
  const cached=articleTextCache.get(cacheKey);
  if(cached && Date.now()-cached.at<ARTICLE_TEXT_CACHE_MS) return cached.text;

  let text='';
  try{
    const response=await fetch(url,{
      redirect:'follow',
      signal:AbortSignal.timeout(5500),
      headers:{
        'User-Agent':'Mozilla/5.0 (compatible; CentralNoticias/3.22.8)',
        'Accept':'text/html,application/xhtml+xml'
      }
    });

    if(response.ok){
      const type=response.headers.get('content-type')||'';
      if(type.includes('text/html') || type.includes('application/xhtml')){
        const html=await response.text();
        if(editorialOnly){
          const editorial=extractEditorialHtml(html);
          // Importante: no STJ NÃO usamos a página inteira como fallback.
          // Se não conseguimos separar o texto editorial, título/resumo ainda podem validar a matéria,
          // mas menu/rodapé/chamadas não podem fazê-la entrar no painel.
          text=editorial ? stripArticleHtml(cleanEditorialBlock(editorial)).slice(0,50000) : '';
        }else{
          text=stripArticleHtml(html).slice(0,50000);
        }
      }
    }
  }catch(err){
    // Falha de leitura do corpo não derruba a coleta.
  }

  articleTextCache.set(cacheKey,{at:Date.now(),text});
  return text;
}

function stjRealContentMatch(text=''){
  const n=normalize(text);
  if(!n) return false;
  if(/\bstj\b|superior tribunal de justica/.test(n)) return true;
  if(n.includes('instituto brasileiro de estudos e desenvolvimento de direito empresarial')) return true;
  const legalContext=/\b(ministro|ministra|magistrado|magistrada|tribunal|corte|relator|relatora|turma|secao|julgamento|julgar|julgou|decisao|decidiu|voto|acordao|recurso|habeas corpus|processo|liminar|desembargador|desembargadora|judiciario|cjf|tse|justica federal|conselho da justica federal|tribunal superior eleitoral|corregedor|corregedoria)\b/;
  const nonJudicialContext=/\b(ator|atriz|novela|personagem|elenco|dramaturgia|telenovela|cantor|artista|celebridade|candidato|candidata|deputado|deputada|vereador|vereadora)\b/;
  return STJ_MINISTERS.some(m=>m.terms.some(term=>{
    const t=normalize(term).trim();
    if(!t || t.split(/\s+/).length<2) return false;
    const rx=new RegExp('\\b'+escapeRegExp(t)+'\\b','g');
    let match;
    while((match=rx.exec(n))){
      const pos=match.index;
      const context=n.slice(Math.max(0,pos-260),pos+t.length+260);
      if(m.name==='Humberto Martins'){
        const explicit=/\b(ministro|magistrado|desembargador)\s+humberto martins\b|\bhumberto martins\s*,?\s*(ministro|magistrado|desembargador)\b/.test(context);
        if(explicit) return true;
        if(nonJudicialContext.test(context)) continue;
      }
      if(legalContext.test(context)) return true;
    }
    return false;
  }));
}

async function confirmModuleCandidates(items,module,maxBodyChecks=36){
  // STJ tem uma validação final mais rigorosa: a busca serve apenas para DESCOBRIR a URL.
  // Para aparecer no painel, a matéria precisa citar STJ/Tribunal/ministro no conteúdo real.
  if(module==='stj'){
    const confirmed=[];
    const candidates=(items||[])
      .sort((a,b)=>new Date(b.publishedAt)-new Date(a.publishedAt))
      .slice(0,Math.max(maxBodyChecks,120));

    for(let i=0;i<candidates.length;i+=4){
      const batch=candidates.slice(i,i+4);
      const checked=await Promise.all(batch.map(async item=>{
        const feedText=`${item.title} ${item.summary||''}`;

        // Título/subtítulo já comprovam que a matéria é pertinente.
        if(stjRealContentMatch(feedText)){
          return {...item,tags:classify(feedText),matchOrigin:'feed'};
        }

        // Caso contrário, abre a matéria e verifica SOMENTE o bloco editorial.
        const editorialBody=await getArticleText(item.url,true);
        if(!editorialBody || !stjRealContentMatch(editorialBody)) return null;

        const fullText=`${feedText} ${editorialBody}`;
        return {...item,tags:classify(fullText),matchOrigin:'body'};
      }));
      confirmed.push(...checked.filter(Boolean));
    }

    const seen=new Set();
    return confirmed.filter(item=>{
      const key=normalize(`${item.source}|${item.url}`);
      if(!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  // Demais painéis permanecem com a lógica anterior.
  const confirmed=[];
  const pending=[];
  for(const item of items||[]){
    const feedText=`${item.title} ${item.summary||''}`;
    if(moduleMatch(module,feedText)){
      confirmed.push({...item,tags:classify(feedText),matchOrigin:'feed'});
    }else pending.push(item);
  }

  const bodyCandidates=pending
    .sort((a,b)=>new Date(b.publishedAt)-new Date(a.publishedAt))
    .slice(0,maxBodyChecks);

  for(let i=0;i<bodyCandidates.length;i+=4){
    const batch=bodyCandidates.slice(i,i+4);
    const checked=await Promise.all(batch.map(async item=>{
      const body=await getArticleText(item.url);
      if(!body) return null;
      const fullText=`${item.title} ${item.summary||''} ${body}`;
      if(!moduleMatch(module,fullText)) return null;
      return {...item,tags:classify(fullText),matchOrigin:'body'};
    }));
    confirmed.push(...checked.filter(Boolean));
  }

  const seen=new Set();
  return confirmed.filter(item=>{
    const key=normalize(`${item.source}|${item.title}`);
    if(!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function candidateMatchesTerms(item,terms=[],excludeTerms=[]){
  const initial=normalize(`${item.title} ${item.summary||''}`);

  if((excludeTerms||[]).some(term=>initial.includes(normalize(term)))) return false;
  if((terms||[]).some(term=>initial.includes(normalize(term)))) return true;

  const body=await getArticleText(item.url);
  if(!body) return false;

  const full=normalize(`${item.title} ${item.summary||''} ${body}`);
  if((excludeTerms||[]).some(term=>full.includes(normalize(term)))) return false;
  return (terms||[]).some(term=>full.includes(normalize(term)));
}



const DIRECT_FEEDS = {
  stf: [
    {source:'Agência Brasil', url:'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml'},
    {source:'Poder360', url:'https://www.poder360.com.br/feed/'},
    {source:'Migalhas', url:'https://www.migalhas.com.br/rss'},
    {source:'ConJur', url:'https://www.conjur.com.br/feed/'}
  ],
  judiciario: [
    {source:'Agência Brasil', url:'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml'},
    {source:'Poder360', url:'https://www.poder360.com.br/feed/'},
    {source:'Migalhas', url:'https://www.migalhas.com.br/rss'},
    {source:'ConJur', url:'https://www.conjur.com.br/feed/'}
  ],
  stj: [
    {source:'Agência Brasil', url:'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml'},
    {source:'Poder360', url:'https://www.poder360.com.br/feed/'},
    {source:'Migalhas', url:'https://www.migalhas.com.br/rss'},
    {source:'ConJur', url:'https://www.conjur.com.br/feed/'}
  ],
  saude: [
    {source:'Agência Brasil', url:'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml'},
    {source:'Poder360', url:'https://www.poder360.com.br/feed/'}
  ]
};

async function loadDirectFeed(feed) {
  try {
    const response = await fetch(feed.url, {
      headers: {
        'User-Agent':'Mozilla/5.0 (compatible; CentralNoticias/3.22.8)',
        'Accept':'application/rss+xml, application/xml, text/xml, */*'
      }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return parser.parseString(await response.text());
  } catch (err) {
    console.warn(`Feed direto falhou (${feed.source}):`, err.message);
    return {items:[]};
  }
}

function mapDirectItem(item, module, sourceName, idx) {
  const url = item.link || item.guid;
  if (!url || !/^https?:\/\//i.test(url)) return null;

  const title = String(item.title || 'Sem título').trim();
  const summary = String(item.contentSnippet || item.content || item.description || '')
    .replace(/<[^>]+>/g,' ')
    .replace(/\s+/g,' ')
    .trim();

  // O feed oficial do STJ já é, por definição, conteúdo do módulo STJ.
  if (!(module === 'stj' && sourceName === 'STJ') && !moduleMatch(module, `${title} ${summary}`)) return null;

  return {
    id:item.guid || item.id || `direct-${module}-${idx}-${url}`,
    module,
    title,
    source:sourceName,
    url,
    publishedAt:item.isoDate || item.pubDate || new Date().toISOString(),
    summary,
    tags:classify(`${title} ${summary}`)
  };
}

let cache = {stf:[], stj:[], judiciario:[], saude:[]};
let cacheAt = {stf:0, stj:0, judiciario:0, saude:0};
let refreshing = {stf:null, stj:null, judiciario:null, saude:null};
let diagnostics = {
  stf:{ok:false,count:0,error:null,lastAttempt:null},
  stj:{ok:false,count:0,error:null,lastAttempt:null},
  judiciario:{ok:false,count:0,error:null,lastAttempt:null},
  saude:{ok:false,count:0,error:null,lastAttempt:null}
};

const publishedTimeCache = new Map();

function decodeHtmlEntities(value='') {
  return String(value)
    .replace(/&quot;/g, '"')
    .replace(/&#34;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}


function brasiliaIsoFromLocalDate(value='') {
  const text = decodeHtmlEntities(String(value)).trim();

  let m = text.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (m) {
    const [, y, mo, d, h, mi, sec='00'] = m;
    return `${y}-${mo}-${d}T${h}:${mi}:${sec}-03:00`;
  }

  m = text.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s*-\s*|\s+|,\s*|\s+às\s+|\s+as\s+)(\d{2}):(\d{2})(?::(\d{2}))?$/i);
  if (m) {
    const [, d, mo, y, h, mi, sec='00'] = m;
    return `${y}-${mo}-${d}T${h}:${mi}:${sec}-03:00`;
  }

  return null;
}

function extractAgenciaBrasilPublishedTime(html='') {
  // Para a Agência Brasil, prioriza o horário que aparece VISIVELMENTE na matéria.
  // Exemplo: "Publicado em 21/08/2026 - 16:16".
  const plainText = decodeHtmlEntities(
    String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
  ).trim();

  const visible = plainText.match(
    /Publicado\s+em\s+(\d{2}\/\d{2}\/\d{4})\s*-\s*(\d{2}):(\d{2})(?::(\d{2}))?/i
  );

  if (visible) {
    const [, datePart, hour, minute, second='00'] = visible;
    const [day, month, year] = datePart.split('/');
    const isoBrasilia = `${year}-${month}-${day}T${hour}:${minute}:${second}-03:00`;
    const d = new Date(isoBrasilia);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }

  // Fallback: tenta padrões estruturados somente se o texto visível não estiver disponível.
  const candidates = [];
  const patterns = [
    /<meta[^>]+property=["']article:published_time["'][^>]+content=["']([^"']+)["']/gi,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']article:published_time["']/gi,
    /<meta[^>]+itemprop=["']datePublished["'][^>]+content=["']([^"']+)["']/gi,
    /<meta[^>]+content=["']([^"']+)["'][^>]+itemprop=["']datePublished["']/gi,
    /"datePublished"\s*:\s*"([^"]+)"/gi,
    /"dateCreated"\s*:\s*"([^"]+)"/gi
  ];

  for (const pattern of patterns) {
    let m;
    while ((m = pattern.exec(html)) !== null) candidates.push(m[1]);
  }

  for (const candidate of candidates) {
    const raw = decodeHtmlEntities(candidate).trim();

    if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(raw)) {
      const d = new Date(raw);
      if (!Number.isNaN(d.getTime())) return d.toISOString();
    }

    const local = brasiliaIsoFromLocalDate(raw);
    if (local) {
      const d = new Date(local);
      if (!Number.isNaN(d.getTime())) return d.toISOString();
    }
  }

  return null;
}


function firstValidDate(values) {
  for (const value of values) {
    if (!value) continue;
    const cleaned = decodeHtmlEntities(String(value)).trim();
    const d = new Date(cleaned);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  return null;
}

function extractPublishedTimeFromHtml(html='') {
  const candidates = [];

  // Metatags muito usados pelos portais jornalísticos.
  const metaPatterns = [
    /<meta[^>]+property=["']article:published_time["'][^>]+content=["']([^"']+)["']/gi,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']article:published_time["']/gi,
    /<meta[^>]+name=["']date["'][^>]+content=["']([^"']+)["']/gi,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']date["']/gi,
    /<meta[^>]+name=["']pubdate["'][^>]+content=["']([^"']+)["']/gi,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']pubdate["']/gi,
    /<meta[^>]+itemprop=["']datePublished["'][^>]+content=["']([^"']+)["']/gi,
    /<meta[^>]+content=["']([^"']+)["'][^>]+itemprop=["']datePublished["']/gi
  ];

  for (const pattern of metaPatterns) {
    let m;
    while ((m = pattern.exec(html)) !== null) candidates.push(m[1]);
  }

  // JSON-LD: datePublished é o padrão mais comum em NewsArticle/Article.
  const jsonDate = /"datePublished"\s*:\s*"([^"]+)"/gi;
  let jm;
  while ((jm = jsonDate.exec(html)) !== null) candidates.push(jm[1]);

  // Alguns portais usam dateCreated como data principal quando datePublished não existe.
  const jsonCreated = /"dateCreated"\s*:\s*"([^"]+)"/gi;
  let jc;
  while ((jc = jsonCreated.exec(html)) !== null) candidates.push(jc[1]);

  return firstValidDate(candidates);
}

async function getOriginalPublishedTime(url, fallback) {
  if (!url) return fallback;
  if (publishedTimeCache.has(url)) return publishedTimeCache.get(url);

  let published = null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent':'Mozilla/5.0 (compatible; CentralNoticias/3.22.8)',
        'Accept':'text/html,application/xhtml+xml'
      }
    });

    clearTimeout(timer);

    if (response.ok) {
      const html = await response.text();
      published = url.includes('agenciabrasil.ebc.com.br')
        ? extractAgenciaBrasilPublishedTime(html)
        : extractPublishedTimeFromHtml(html);
    }
  } catch (err) {
    console.warn('Horário original indisponível:', url, err.message);
  }

  const result = published || fallback;
  publishedTimeCache.set(url, result);
  return result;
}

async function enrichPublishedTimes(items, maxItems=40) {
  const selected = items.slice(0, maxItems);
  const output = [];

  // Pequenos lotes para não sobrecarregar os veículos nem o Render.
  for (let i = 0; i < selected.length; i += 5) {
    const batch = selected.slice(i, i + 5);
    const enriched = await Promise.all(batch.map(async item => ({
      ...item,
      publishedAt: await getOriginalPublishedTime(item.url, item.publishedAt)
    })));
    output.push(...enriched);
  }

  return output;
}

function normalize(s='') {
  return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
}

function sourceFromUrl(url='') {
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./,'');
    // Ordem importa: domínios mais específicos primeiro.
    const ordered = [...SOURCES].sort((a,b) =>
      Math.max(...b.domains.map(d=>d.length)) - Math.max(...a.domains.map(d=>d.length))
    );
    for (const source of ordered) {
      for (const domain of source.domains) {
        const d = domain.toLowerCase().replace(/^www\./,'');
        if (host === d || host.endsWith('.'+d)) return source.name;
      }
    }
  } catch {}
  return '';
}

function sourceFromUrlForModule(url='', module=''){
  if(!['stj','saude'].includes(module)) return sourceFromUrl(url);
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./,'');
    const ordered = [...STJ_SOURCES].sort((a,b) =>
      Math.max(...b.domains.map(d=>d.length)) - Math.max(...a.domains.map(d=>d.length))
    );
    for (const source of ordered) {
      for (const domain of source.domains) {
        const d=domain.toLowerCase().replace(/^www\./,'');
        if(host===d || host.endsWith('.'+d)) return source.name;
      }
    }
  } catch {}
  return '';
}

function cleanOriginalArticleUrl(value=''){
  try{
    const u=new URL(value);
    ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid','ocid']
      .forEach(k=>u.searchParams.delete(k));
    u.hash='';
    return u.toString();
  }catch{
    return value;
  }
}

function originalFromBing(link='') {
  try {
    const u = new URL(link);
    const host = u.hostname.toLowerCase();

    if (host.endsWith('bing.com') && u.pathname.toLowerCase().includes('/news/apiclick.aspx')) {
      const original = u.searchParams.get('url');
      if (original && /^https?:\/\//i.test(original)) return cleanOriginalArticleUrl(original);
    }

    if (!host.endsWith('bing.com') && /^https?:\/\//i.test(link)) {
      return cleanOriginalArticleUrl(link);
    }
  } catch {}
  return null;
}

function classify(text='') {
  const n = normalize(text);
  const tags = [];
  if (/\bstf\b|supremo tribunal federal/.test(n)) tags.push('STF');
  if (/\bcnj\b|conselho nacional de justica/.test(n)) tags.push('CNJ');
  if (/\bstj\b|superior tribunal de justica/.test(n)) tags.push('STJ');
  if (/\bajufe\b|associacao dos juizes federais/.test(n)) tags.push('Ajufe');
  if (/saude|sus|anvisa|\boms\b|hospital|plano de saude|ministerio da saude|rede d.?or|hapvida|\bans\b|semaglutida|ozempic|wegovy|tirzepatida|mounjaro|autismo|\btea\b|cancer|oncologia|tumor|quimioterapia|radioterapia|imunoterapia|obesidade|bariatrica|ebola|sarampo|doencas? transmissiveis?|pandemi|coronavirus|covid|sars-cov-2|gripe|influenza|h1n1|bronquiolite|pneumonia|\bvsr\b|dengue|zika|chikungunya|febre amarela|tuberculose|meningite|hepatite|\bhiv\b|\baids\b|vacina|vacinacao|imunizacao|diabetes|insulina|glicemia|saude mental|depressao|ansiedade|burnout|saude da mulher|endometriose|menopausa|pediatria|alzheimer|demencia|geriatria|infarto|\bavc\b|hipertensao|colesterol|cardiologia|telemedicina|inteligencia artificial|pesquisa clinica|estudo clinico|ensaio clinico|epidemia|surto|emergencia sanitaria|vigilancia epidemiologica|fiocruz|\bopas\b|medicina/.test(n)) tags.push('Saúde');
  MINISTERS.forEach(m=>{
    if (m.terms.some(t=>n.includes(normalize(t)))) tags.push(m.name);
  });
  STJ_MINISTERS.forEach(m=>{
    if (m.terms.some(t=>n.includes(normalize(t)))) tags.push(m.name);
  });
  return [...new Set(tags)];
}

const HEALTH_STRONG_PATTERNS = [
  /\b(sus|anvisa|ans|fiocruz|opas|oms)\b/,
  /ministerio da saude|organizacao mundial da saude|organizacao pan-americana da saude|agencia nacional de saude suplementar|agencia nacional de vigilancia sanitaria/,
  /plano(s)? de saude|saude suplementar|rede hospitalar|gestao hospitalar|rede d.?or|hapvida|instituto consenso/,
  /cancer|oncologi|tumor|quimioterapia|radioterapia|imunoterapia|leucemia|linfoma|metastase/,
  /dengue|zika|chikungunya|febre amarela|sarampo|ebola|tuberculose|meningite|hepatite|\bhiv\b|\baids\b|covid|coronavirus|sars-cov-2/,
  /vacina|vacinacao|imunizacao|cobertura vacinal/,
  /semaglutida|tirzepatida|ozempic|wegovy|mounjaro|obesidade|cirurgia bariatrica/,
  /diabetes|insulina|glicemia|hipoglicemia/,
  /autismo|transtorno do espectro autista|\btea\b/,
  /saude mental|psiquiatr|psicolog|depressao|transtorno de ansiedade|burnout|prevencao do suicidio/,
  /endometriose|menopausa|cancer de mama|colo do utero|saude reprodutiva|mortalidade materna|pre-natal/,
  /pediatria|bronquiolite|virus sincicial respiratorio|\bvsr\b/,
  /alzheimer|demencia|geriatria/,
  /cardiologia|doenca cardiovascular|hipertensao|infarto|acidente vascular cerebral|\bavc\b/,
  /gripe|influenza|h1n1|pneumonia|virus respiratorio/,
  /epidemia|surto epidemiologico|emergencia sanitaria|vigilancia epidemiologica/,
  /pesquisa clinica|ensaio clinico|estudo clinico|novo tratamento|nova terapia|medicamento|farmaco|telemedicina|prontuario eletronico|dispositivo medico/
];

const HEALTH_CONTEXT_PATTERNS = [
  /saude|medic|clinica|paciente|tratamento|diagnostico|doenca|sintoma|terapia|hospital|farmac|epidemi|sanitari|vacin|mortalidade|prevencao|atendimento|cirurgia|exame|infect|virus|bacteria/
];

const HEALTH_WEAK_PATTERNS = [
  /hospital|hospitais|crianca|criancas|idoso|idosos|ansiedade|medicina|tecnologia|inteligencia artificial|pesquisa|estudo|morte|mortes/
];

function healthRelevanceScore(text=''){
  const n=normalize(text);
  let score=0;
  let strong=0;
  for(const rx of HEALTH_STRONG_PATTERNS){ if(rx.test(n)){ score+=3; strong++; } }
  for(const rx of HEALTH_CONTEXT_PATTERNS){ if(rx.test(n)) score+=2; }
  for(const rx of HEALTH_WEAK_PATTERNS){ if(rx.test(n)) score+=1; }

  // Palavras genéricas só entram quando acompanhadas de contexto real de saúde.
  if(strong===0 && !HEALTH_CONTEXT_PATTERNS.some(rx=>rx.test(n))) return 0;
  return score;
}

function moduleMatch(module, text='') {
  const n = normalize(text);
  if (module === 'stf') {
    return /\bstf\b|supremo tribunal federal|\bcnj\b|conselho nacional de justica/.test(n) ||
      MINISTERS.some(m=>m.terms.some(t=>n.includes(normalize(t))));
  }
  if (module === 'stj') {
    return /\bstj\b|superior tribunal de justica/.test(n) ||
      STJ_MINISTERS.some(m=>m.terms.some(t=>n.includes(normalize(t))));
  }
  if (module === 'judiciario') {
    return /\bajufe\b|associacao dos juizes federais|justica federal|\bstf\b|supremo tribunal federal|\bcnj\b|conselho nacional de justica|\bstj\b|superior tribunal de justica/.test(n) ||
      MINISTERS.some(m=>m.terms.some(t=>n.includes(normalize(t)))) ||
      STJ_MINISTERS.some(m=>m.terms.some(t=>n.includes(normalize(t))));
  }
  return healthRelevanceScore(text) >= 3;
}
function feedUrl(query) {
  const p = new URLSearchParams({
    q: query,
    format: 'RSS',
    setmkt: 'pt-BR',
    qft: 'interval="7"'
  });
  return `${BING_NEWS}?${p.toString()}`;
}

async function loadFeed(query) {
  const response = await fetch(feedUrl(query), {
    headers: {
      'User-Agent':'Mozilla/5.0 (compatible; CentralNoticias/3.22.8)',
      'Accept':'application/rss+xml, application/xml, text/xml, */*'
    }
  });
  if (!response.ok) throw new Error(`Bing News respondeu HTTP ${response.status}`);
  const xml = await response.text();
  if (!xml.includes('<rss')) throw new Error('Resposta do Bing não parece ser RSS');
  return parser.parseString(xml);
}

async function fetchModule(module, force=false) {
  const now = Date.now();
  if (!force && cache[module].length && now-cacheAt[module] < CACHE_TTL_MS) return cache[module];
  if (refreshing[module]) return refreshing[module];

  diagnostics[module].lastAttempt = new Date().toISOString();
  diagnostics[module].error = null;

  refreshing[module] = (async()=>{
    const [bingResults, directResults] = await Promise.all([
      loadSmartQuerySet(QUERIES[module],module),
      Promise.all((DIRECT_FEEDS[module] || []).map(loadDirectFeed))
    ]);

    const ok = bingResults.filter(r=>r.status==='fulfilled');
    const failed = bingResults.filter(r=>r.status==='rejected');

    if (!ok.length && !(directResults || []).some(r => (r.items || []).length)) {
      throw new Error(failed.map(f=>f.reason?.message || String(f.reason)).join(' | ') || 'Nenhum feed respondeu');
    }

    const rawItems = ok.flatMap(r=>r.value.items || []);
    const mapped = rawItems.map((item, idx)=>{
      const originalUrl = originalFromBing(item.link);
      if (!originalUrl) return null;

      const source = sourceFromUrlForModule(originalUrl,module);
      if (!source) return null;

      const title = String(item.title || 'Sem título').trim();
      const summary = String(item.contentSnippet || item.content || item.description || '')
        .replace(/<[^>]+>/g,' ')
        .replace(/\s+/g,' ')
        .trim();
      const text = `${title} ${summary}`;

      return {
        id: item.guid || item.id || `${module}-${idx}-${originalUrl}`,
        module,
        title,
        source,
        url: originalUrl,
        publishedAt: item.isoDate || item.pubDate || new Date().toISOString(),
        summary,
        tags: classify(text)
      };
    }).filter(Boolean);

    const directMapped = [];
    (DIRECT_FEEDS[module] || []).forEach((feed, feedIndex) => {
      const parsed = directResults[feedIndex] || {items:[]};
      (parsed.items || []).slice(0,100).forEach((item, idx) => {
        const mappedItem = mapDirectItem(item, module, feed.source, idx);
        if (mappedItem) directMapped.push(mappedItem);
      });
    });

    const merged = [...directMapped, ...mapped];

    // Primeiro remove duplicatas óbvias; depois confirma também no corpo.
    const seenCandidates=new Set();
    const candidates=merged.filter(n=>{
      const key=normalize(`${n.source}|${n.title}`);
      if(!key || seenCandidates.has(key)) return false;
      seenCandidates.add(key);
      return true;
    }).sort((a,b)=>new Date(b.publishedAt)-new Date(a.publishedAt));

    const bodyChecks = module==='saude' ? 80 : (module==='stj' ? 60 : 36);
    const unique=(await confirmModuleCandidates(candidates,module,bodyChecks))
      .sort((a,b)=>new Date(b.publishedAt)-new Date(a.publishedAt));

    cache[module] = unique;
    cacheAt[module] = Date.now();
    diagnostics[module] = {
      ok:true,
      count:unique.length,
      candidates:candidates.length,
      confirmedByBody:unique.filter(n=>n.matchOrigin==='body').length,
      error:failed.length ? failed.map(f=>f.reason?.message || String(f.reason)).join(' | ') : null,
      lastAttempt:new Date().toISOString()
    };
    return unique;
  })().catch(err=>{
    console.error(`Erro ao atualizar ${module}:`, err);
    diagnostics[module] = {
      ok:false,
      count:cache[module].length,
      error:err.message,
      lastAttempt:new Date().toISOString()
    };
    return cache[module] || [];
  }).finally(()=>{
    refreshing[module] = null;
  });

  return refreshing[module];
}


const HEALTH_FILTERS = {
  'Hapvida':['hapvida'],
  'Semaglutida':['semaglutida','ozempic','wegovy'],
  'Autismo':['autismo','tea','transtorno do espectro autista'],
  'ANS':['ans','agencia nacional de saude suplementar'],
  'Câncer':['cancer','oncologia','tumor','quimioterapia','radioterapia','imunoterapia'],
  'Canetas Emagrecedoras':['caneta emagrecedora','canetas emagrecedoras','semaglutida','ozempic','wegovy','tirzepatida','mounjaro'],
  'Ebola':['ebola'],
  'Sarampo':['sarampo'],
  'Doenças Transmissíveis':['doenca transmissivel','doencas transmissiveis'],
  'Pandemias':['pandemia','pandemica','pandemico'],
  'Covid-19':['covid','covid-19','coronavirus','sars-cov-2'],
  'Gripe':['gripe','influenza','h1n1'],
  'Medicina':['medicina'],
  'Ministério da Saúde':['ministerio da saude'],
  'SUS':['sus','sistema unico de saude'],
  'Anvisa':['anvisa','agencia nacional de vigilancia sanitaria'],
  'Planos de Saúde':['plano de saude','planos de saude','saude suplementar'],
  'OMS':['oms','organizacao mundial da saude'],
  'Rede Hospitalar':['hospital','hospitais','rede hospitalar'],
  'Rede D’Or':['rede d or','rede dor'],
  'Instituto Consenso':['instituto consenso'],
  'Doenças Respiratórias':['gripe','influenza','bronquiolite','pneumonia','virus respiratorio','vsr','virus sincicial respiratorio'],
  'Doenças Infecciosas':['dengue','zika','chikungunya','febre amarela','tuberculose','meningite','hepatite','hiv','aids'],
  'Vacinas e Imunização':['vacina','vacinas','vacinacao','imunizacao','cobertura vacinal','calendario vacinal'],
  'Medicamentos':['medicamento','medicamentos','remedio','remedios','farmaco','farmacos','registro na anvisa','recall de medicamento','lote de medicamento'],
  'Obesidade e Emagrecimento':['obesidade','emagrecimento','bariatrica','cirurgia bariatrica','semaglutida','tirzepatida','ozempic','wegovy','mounjaro'],
  'Diabetes':['diabetes','diabetes tipo 1','diabetes tipo 2','insulina','glicemia'],
  'Saúde Mental':['saude mental','depressao','ansiedade','burnout','suicidio','psiquiatria'],
  'Saúde da Mulher':['saude da mulher','cancer de mama','cancer do colo do utero','colo do utero','endometriose','menopausa','saude reprodutiva'],
  'Saúde Infantil':['saude infantil','pediatria','crianca','criancas','bronquiolite','vsr'],
  'Saúde do Idoso':['saude do idoso','idoso','idosos','envelhecimento','alzheimer','demencia','geriatria'],
  'Cardiologia':['infarto','avc','hipertensao','colesterol','cardiologia','doenca cardiovascular'],
  'Hospitais e Gestão':['hospital','hospitais','rede hospitalar','gestao hospitalar','fusao hospitalar','aquisicao hospitalar','investimento hospitalar'],
  'Pesquisa e Ciência':['pesquisa clinica','estudo clinico','ensaio clinico','pesquisa medica','nova terapia','novas terapias'],
  'Tecnologia em Saúde':['telemedicina','inteligencia artificial','ia na saude','ia na medicina','prontuario eletronico','dispositivo medico'],
  'Epidemias e Surtos':['epidemia','epidemias','surto','surtos','emergencia sanitaria','vigilancia epidemiologica'],
  'Saúde Internacional':['opas','organizacao pan-americana da saude','oms','organizacao mundial da saude','emergencia global','saude internacional'],
  'Fiocruz':['fiocruz','fundacao oswaldo cruz']
};

function matchHealthFilter(item, filterName) {
  if (!filterName || !HEALTH_FILTERS[filterName]) return true;
  const hay = normalize(`${item.title} ${item.source} ${item.summary || ''}`);
  return HEALTH_FILTERS[filterName].some(term => hay.includes(normalize(term)));
}

function filterNews(items,q,minister,tag,health) {
  let out = items;
  if (q) {
    const term = normalize(q);
    out = out.filter(n=>normalize(`${n.title} ${n.source} ${n.summary} ${n.tags.join(' ')}`).includes(term));
  }
  if (minister) out = out.filter(n=>n.tags.some(t=>normalize(t)===normalize(minister)));
  if (tag) out = out.filter(n=>n.tags.some(t=>normalize(t)===normalize(tag)));
  if (health) out = out.filter(n=>matchHealthFilter(n,health));
  return out;
}



const NEWSPAPER_COVERS = [
  {
    id:'folha',
    name:'Folha de S.Paulo',
    page:'https://www.frontpages.com/folha-de-s-paulo/',
    official:'https://acervo.folha.uol.com.br/digital/'
  },
  {
    id:'oglobo',
    name:'O Globo',
    page:'https://www.frontpages.com/o-globo/',
    official:'https://jornaldigital.oglobo.globo.com/'
  },
  {
    id:'valor',
    name:'Valor Econômico',
    page:'https://www.frontpages.com/valor-economico/',
    official:'https://valor.globo.com/'
  },
  {
    id:'estadao',
    name:'Estadão',
    page:'https://www.frontpages.com/o-estado-de-s-paulo/',
    official:'https://www.estadao.com.br/'
  }
];

const coverCache = new Map();
const COVER_CACHE_MS = 15 * 60 * 1000;

function absoluteUrl(base, value='') {
  try { return new URL(value, base).href; } catch { return null; }
}

function extractCoverImage(html, baseUrl) {
  const candidates = [];

  const metaPatterns = [
    /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/gi,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/gi,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/gi,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/gi
  ];

  for (const pattern of metaPatterns) {
    let m;
    while ((m = pattern.exec(html)) !== null) candidates.push(m[1]);
  }

  // Imagens da capa costumam trazer "Front Page" no alt.
  const imgPatterns = [
    /<img[^>]+alt=["'][^"']*Front Page[^"']*["'][^>]+(?:src|data-src)=["']([^"']+)["']/gi,
    /<img[^>]+(?:src|data-src)=["']([^"']+)["'][^>]+alt=["'][^"']*Front Page[^"']*["']/gi,
    /<img[^>]+class=["'][^"']*(?:cover|front)[^"']*["'][^>]+(?:src|data-src)=["']([^"']+)["']/gi
  ];

  for (const pattern of imgPatterns) {
    let m;
    while ((m = pattern.exec(html)) !== null) candidates.push(m[1]);
  }

  for (const raw of candidates) {
    const url = absoluteUrl(baseUrl, raw.replace(/&amp;/g,'&'));
    if (!url) continue;
    if (/logo|icon|avatar|sprite/i.test(url)) continue;
    if (/\.(?:jpe?g|png|webp)(?:\?|$)/i.test(url) || /front|cover|newspaper/i.test(url)) {
      return url;
    }
  }

  return null;
}

async function getCoverInfo(newspaper, force=false) {
  const cached = coverCache.get(newspaper.id);
  if (!force && cached && Date.now() - cached.at < COVER_CACHE_MS) return cached;

  let imageUrl = null;
  let error = null;

  try {
    const response = await fetch(newspaper.page, {
      redirect:'follow',
      headers:{
        'User-Agent':'Mozilla/5.0 (compatible; CentralNoticias/3.22.8)',
        'Accept':'text/html,application/xhtml+xml'
      }
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const html = await response.text();
    imageUrl = extractCoverImage(html, newspaper.page);

    if (!imageUrl) throw new Error('Imagem da capa não localizada');
  } catch (err) {
    error = err.message;
    console.warn(`Capa ${newspaper.name}:`, err.message);
  }

  const data = {at:Date.now(), imageUrl, error};
  coverCache.set(newspaper.id, data);
  return data;
}

app.get('/api/covers', async (req,res)=>{
  const today = new Intl.DateTimeFormat('pt-BR',{
    timeZone:'America/Sao_Paulo',
    day:'2-digit',
    month:'2-digit',
    year:'numeric'
  }).format(new Date());

  const newspapers = await Promise.all(NEWSPAPER_COVERS.map(async n => {
    const info = await getCoverInfo(n);
    return {
      id:n.id,
      name:n.name,
      official:n.official,
      sourcePage:n.page,
      available:Boolean(info.imageUrl),
      image:info.imageUrl ? `/api/cover-image/${n.id}?v=${encodeURIComponent(today)}` : null
    };
  }));

  res.json({date:today,newspapers});
});

app.get('/api/cover-image/:id', async (req,res)=>{
  const newspaper = NEWSPAPER_COVERS.find(n=>n.id===req.params.id);
  if (!newspaper) return res.status(404).end();

  const info = await getCoverInfo(newspaper);
  if (!info.imageUrl) return res.status(404).end();

  try {
    const response = await fetch(info.imageUrl, {
      redirect:'follow',
      headers:{
        'User-Agent':'Mozilla/5.0 (compatible; CentralNoticias/3.22.8)',
        'Referer':newspaper.page,
        'Accept':'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
      }
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const bytes = Buffer.from(await response.arrayBuffer());

    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control','public, max-age=900');
    res.send(bytes);
  } catch (err) {
    console.warn(`Proxy capa ${newspaper.name}:`,err.message);
    res.status(502).end();
  }
});

function escapeRegExp(value=''){
  return String(value).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
}

function stjHighlightWhatsApp(text=''){
  let out=String(text||'').replace(/\s+/g,' ').trim();
  const terms=[
    'Superior Tribunal de Justiça','STJ',
    ...STJ_MINISTERS.flatMap(m=>m.terms)
  ].filter(t=>String(t).trim().length>=4)
   .sort((a,b)=>b.length-a.length);
  for(const term of [...new Set(terms)]){
    const rx=new RegExp(`(?<!\\*)(${escapeRegExp(term)})(?!\\*)`,'giu');
    out=out.replace(rx,'*$1*');
  }
  return out;
}

function stjExcerptFromText(text='', fallback=''){
  const clean=String(text||'').replace(/\s+/g,' ').trim();
  const fallbackClean=String(fallback||'').replace(/\s+/g,' ').trim();
  if(!clean) return fallbackClean.slice(0,900);

  const sentences=clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [clean];
  const scored=sentences.map((sentence,index)=>{
    const t=sentence.trim();
    let score=0;
    if(/\bSTJ\b/i.test(t)) score+=8;
    if(/Superior Tribunal de Justi[cç]a/i.test(t)) score+=9;
    if(STJ_MINISTERS.some(m=>m.terms.some(term=>normalize(t).includes(normalize(term))))) score+=10;
    if(t.length>=80 && t.length<=550) score+=2;
    if(/cookie|privacidade|assine|newsletter|publicidade|menu|login|compartilhe/i.test(t)) score-=8;
    return {t,index,score};
  }).filter(x=>x.t.length>=45);

  scored.sort((a,b)=>b.score-a.score || a.index-b.index);
  const best=scored[0];
  if(!best || best.score<=0) return (fallbackClean || clean).slice(0,900);

  const selected=[best];
  const next=sentences[best.index+1]?.trim();
  if(next && next.length>=45 && !/cookie|privacidade|assine|newsletter|publicidade|menu|login/i.test(next)){
    selected.push({t:next,index:best.index+1});
  }
  return selected.map(x=>x.t).join(' ').slice(0,1200);
}

async function buildStjCopyText(item){
  const body=await getArticleText(item.url,true);
  const excerpt=stjExcerptFromText(body,item.summary || item.title);
  return `*${item.source}* | ${stjHighlightWhatsApp(excerpt)}\n${item.url}`;
}

app.get('/api/stj/copy',async(req,res)=>{
  try{
    const url=cleanOriginalArticleUrl(String(req.query.url||''));
    if(!url) return res.status(400).json({error:'Link não informado.'});

    // Segurança: só aceita links que já estão na coleta atual do STJ.
    const items=await fetchModule('stj',false);
    const item=items.find(n=>cleanOriginalArticleUrl(n.url)===url);
    if(!item) return res.status(404).json({error:'Matéria não encontrada na coleta atual do STJ.'});

    res.json({text:await buildStjCopyText(item)});
  }catch(err){
    res.status(500).json({error:'Não foi possível preparar o trecho desta matéria.'});
  }
});

app.get('/api/config',(_,res)=>{
  res.json({
    sources:SOURCES.map(s=>s.name),
    panelSources:Object.fromEntries(['stf','stj','geral','judiciario','saude'].map(module=>[module,
      (['stj','saude'].includes(module)?STJ_SOURCES:SOURCES).map(({name,domains})=>({name,url:'https://'+domains[0]}))
    ])),
    stjSources:STJ_SOURCES.map(s=>s.name),
    healthSources:STJ_SOURCES.map(s=>s.name),
    ministers:MINISTERS.map(m=>({name:m.name,label:m.label})),
    stjMinisters:STJ_MINISTERS.map(m=>({name:m.name,label:m.label,president:Boolean(m.president)})),
    healthFilters:Object.keys(HEALTH_FILTERS)
  });
});

app.get('/api/news',async(req,res)=>{
  const module = ['stf','stj','judiciario','saude'].includes(req.query.module) ? req.query.module : 'stf';
  const items = await fetchModule(module,false);
  const filtered = filterNews(items,req.query.q,req.query.minister,req.query.tag,req.query.health).slice(0,40);
  const enriched = await enrichPublishedTimes(filtered,40);
  enriched.sort((a,b)=>new Date(b.publishedAt)-new Date(a.publishedAt));
  res.json(enriched);
});

app.post('/api/refresh',async(req,res)=>{
  const module = ['stf','stj','judiciario','saude'].includes(req.body.module) ? req.body.module : 'stf';
  const items = await fetchModule(module,true);
  res.json({ok:diagnostics[module].ok,module,count:items.length,diagnostics:diagnostics[module]});
});

app.get('/api/status',(_,res)=>{
  res.json({version:'3.22.8',now:new Date().toISOString(),modules:diagnostics});
});



const GENERAL_FILTERS = {
  'Política':['politica','governo','presidencia','planalto','lula','congresso','senado','camara','eleicao','eleicoes','partido','ministro','ministra','stf','stj','tse','cnj'],
  'Justiça':['stf','supremo tribunal federal','stj','superior tribunal de justica','tse','tribunal superior eleitoral','cnj','justica','judiciario','pgr','ministerio publico','tribunal','magistratura'],
  'Economia':['economia','mercado','ibovespa','bolsa','dolar','inflacao','juros','selic','pib','emprego','desemprego','tesouro','banco central','petroleo','ouro','credito','imposto','fiscal'],
  'Brasil':['brasil','governo federal','congresso','senado','camara','stf','stj','saude publica','seguranca publica','desastre','crise nacional'],
  'Mundo':['mundo','internacional','estados unidos','eua','china','europa','russia','ucrania','israel','gaza','onu','guerra','conflito','eleicao internacional','diplomacia','economia global']
};

const GENERAL_EXCLUDED_TERMS = [
  'futebol','brasileirao','libertadores','copa do brasil','jogador','tecnico',
  'celebridade','famoso','famosa','atriz','ator','cantor','cantora','influencer',
  'reality','big brother','bbb','novela','show','cinema','serie','streaming',
  'fofoca','horoscopo'
];

const GENERAL_QUERIES = [
  '"política brasileira" OR governo OR Congresso OR STF',
  'STF OR STJ OR TSE OR CNJ OR Justiça',
  '"economia brasileira" OR inflação OR juros OR Banco Central OR mercado',
  'Brasil OR "notícias do Brasil"',
  'mundo OR internacional OR guerra OR eleições OR economia global'
];

function generalText(item){
  return normalize(`${item.title} ${item.summary || ''} ${item.source || ''}`);
}

function isExcludedGeneral(item){
  const text = generalText(item);
  return GENERAL_EXCLUDED_TERMS.some(term=>text.includes(normalize(term)));
}

function matchGeneralFilter(item, filterName){
  if (!filterName || !GENERAL_FILTERS[filterName]) return true;
  const text = generalText(item);
  return GENERAL_FILTERS[filterName].some(term=>text.includes(normalize(term)));
}

function generalImportanceScore(item, allItems){
  const ageHours = Math.max(0, (Date.now()-new Date(item.publishedAt).getTime())/3600000);
  const recency = Math.max(0, 36-ageHours);

  const words = new Set(
    normalize(item.title)
      .replace(/[^a-z0-9\s]/g,' ')
      .split(/\s+/)
      .filter(w=>w.length>=5 && !['sobre','entre','depois','antes','brasil','governo','noticia','noticias','segundo','contra','pode','para','pela','pelos','pelas','mais','como','esta','esse','essa'].includes(w))
  );

  let relatedCount = 1;
  const sources = new Set([item.source]);

  for (const other of allItems){
    if (other===item) continue;
    const owords = new Set(
      normalize(other.title)
        .replace(/[^a-z0-9\s]/g,' ')
        .split(/\s+/)
        .filter(w=>w.length>=5)
    );
    let common = 0;
    for (const w of words) if (owords.has(w)) common++;
    if (common>=2){
      relatedCount++;
      sources.add(other.source);
    }
  }

  const impactBonus =
    /stf|stj|congresso|senado|camara|presidencia|planalto|eleicao|economia|inflacao|juros|banco central|guerra|conflito|onu/.test(generalText(item))
      ? 20 : 0;

  return recency + relatedCount*8 + sources.size*12 + impactBonus;
}

function isSameSaoPauloDay(dateValue, reference=new Date()) {
  const fmt = d => new Intl.DateTimeFormat('en-CA',{
    timeZone:'America/Sao_Paulo',
    year:'numeric',month:'2-digit',day:'2-digit'
  }).format(new Date(d));
  return fmt(dateValue) === fmt(reference);
}

function simplePtDate(dateValue=new Date()){
  const parts = new Intl.DateTimeFormat('en-CA',{
    timeZone:'America/Sao_Paulo',
    year:'numeric',month:'2-digit',day:'2-digit'
  }).formatToParts(new Date(dateValue));
  const obj={}; parts.forEach(p=>{if(p.type!=='literal') obj[p.type]=p.value});
  return `${Number(obj.day)}.${Number(obj.month)}.${obj.year}`;
}

async function fetchGeneralNews(force=false){
  const results = await loadSmartQuerySet(GENERAL_QUERIES,'geral');
  const ok = results.filter(r=>r.status==='fulfilled');
  const rawItems = ok.flatMap(r=>r.value.items || []);

  const mapped = rawItems.map((item, idx)=>{
    const originalUrl = originalFromBing(item.link);
    if (!originalUrl) return null;

    const source = sourceFromUrl(originalUrl);
    if (!source) return null;

    const title = String(item.title || 'Sem título').trim();
    const summary = String(item.contentSnippet || item.content || item.description || '')
      .replace(/<[^>]+>/g,' ')
      .replace(/\s+/g,' ')
      .trim();

    return {
      id:item.guid || item.id || `general-${idx}-${originalUrl}`,
      module:'geral',
      title,
      source,
      url:originalUrl,
      publishedAt:item.isoDate || item.pubDate || new Date().toISOString(),
      summary,
      tags:[]
    };
  }).filter(Boolean).filter(n=>!isExcludedGeneral(n));

  const seen = new Set();
  const unique = mapped.filter(n=>{
    const key = normalize(`${n.source}|${n.title}`);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const enriched = await enrichPublishedTimes(unique.slice(0,120),120);
  enriched.sort((a,b)=>generalImportanceScore(b,enriched)-generalImportanceScore(a,enriched));
  return enriched;
}

app.get('/api/general-news', async (req,res)=>{
  const items = await fetchGeneralNews(false);
  const filterName = req.query.filter || '';
  const q = normalize(req.query.q || '');

  let out = items.filter(n=>matchGeneralFilter(n,filterName));
  if(q){
    out = out.filter(n=>generalText(n).includes(q));
  }

  res.json(out.slice(0,50));
});

app.get('/api/general-highlight/:period', async (req,res)=>{
  const period = req.params.period;
  const labels = {manha:'manhã',tarde:'tarde',noite:'noite'};
  if(!labels[period]) return res.status(400).json({error:'Período inválido'});

  const now = new Date();
  let items = await fetchGeneralNews(false);
  items = items.filter(n=>isSameSaoPauloDay(n.publishedAt,now));

  // Janelas editoriais. Se não houver volume suficiente, usa o dia inteiro até o momento.
  const hourFmt = new Intl.DateTimeFormat('en-GB',{
    timeZone:'America/Sao_Paulo',hour:'2-digit',hour12:false
  });

  const withHour = items.map(n=>({
    ...n,
    localHour:Number(hourFmt.format(new Date(n.publishedAt)))
  }));

  let windowed = withHour;
  if(period==='manha') windowed = withHour.filter(n=>n.localHour < 12);
  if(period==='tarde') windowed = withHour.filter(n=>n.localHour >= 12 && n.localHour < 18);
  if(period==='noite') windowed = withHour.filter(n=>n.localHour >= 18);

  if(windowed.length < 6) windowed = withHour;

  windowed.sort((a,b)=>generalImportanceScore(b,windowed)-generalImportanceScore(a,windowed));

  // Evita várias versões do mesmo fato.
  const selected=[];
  const usedTitles=[];
  for (const item of windowed){
    const words = normalize(item.title).split(/\s+/).filter(w=>w.length>=5);
    let duplicatedTopic=false;

    for(const prev of usedTitles){
      const pwords = new Set(prev);
      let common=0;
      words.forEach(w=>{if(pwords.has(w)) common++});
      if(common>=3){ duplicatedTopic=true; break; }
    }
    if(duplicatedTopic) continue;

    selected.push(item);
    usedTitles.push(words);
    if(selected.length>=20) break;
  }

  // Agrupa por veículo sem repetir o nome.
  const groups = new Map();
  selected.forEach(item=>{
    if(!groups.has(item.source)) groups.set(item.source,[]);
    groups.get(item.source).push(item);
  });

  const lines = [
    `*Edição da ${labels[period]}*`,
    `_${simplePtDate(now)}_`
  ];

  if(!groups.size){
    lines.push('', 'Nenhuma matéria relevante localizada para este período.');
  }else{
    for(const [source, sourceItems] of groups.entries()){
      lines.push('', `*${source}*`);
      sourceItems.forEach((n,i)=>{
        if(i>0) lines.push('');
        lines.push(n.title);
        lines.push(n.url);
      });
    }
  }

  res.json({
    period,
    text:lines.join('\n'),
    count:selected.length,
    generatedAt:now.toISOString()
  });
});

const FIRST_EDITION_QUERIES = {
  momento: [
    '"política brasileira" OR política Brasil',
    'Lula OR Planalto OR Presidência OR "governo federal"',
    'Congresso OR Senado OR Câmara OR eleições',
    'STF OR "Supremo Tribunal Federal" OR TSE',
    'crise política OR investigação OR "três poderes"'
  ],
  tresPoderes: [
    'STF OR "Supremo Tribunal Federal"',
    '"Alexandre de Moraes" OR "Edson Fachin" OR "Cármen Lúcia"',
    '"Dias Toffoli" OR "Luiz Fux" OR "Gilmar Mendes"',
    '"Flávio Dino" OR "Cristiano Zanin" OR "Nunes Marques" OR "André Mendonça"',
    'STF OR Supremo OR ministro OR ministros',
    'Planalto OR Presidência OR Lula OR Congresso OR Senado OR Câmara'
  ],
  judiciario: [
    'STJ OR "Superior Tribunal de Justiça"',
    'TSE OR "Tribunal Superior Eleitoral"',
    'CNJ OR "Conselho Nacional de Justiça"',
    '"Justiça Federal" OR tribunal OR Judiciário',
    'advocacia OR PGR OR "Ministério Público"'
  ],
  economia: [
    '"economia brasileira" OR inflação OR juros OR Selic',
    'dólar OR Bolsa OR Ibovespa OR mercado',
    'PIB OR emprego OR desemprego OR Tesouro',
    'petróleo OR ouro OR bancos OR crédito'
  ]
};

async function fetchEditorialQueries(queries) {
  const results = await loadSmartQuerySet(queries,'editorial');
  const feeds = results.filter(r => r.status === 'fulfilled');
  const rawItems = feeds.flatMap(r => r.value.items || []);

  const mapped = rawItems.map((item, idx) => {
    const originalUrl = originalFromBing(item.link);
    if (!originalUrl) return null;

    const source = sourceFromUrl(originalUrl);
    if (!source) return null;

    const title = String(item.title || 'Sem título').trim();
    const summary = String(item.contentSnippet || item.content || item.description || '')
      .replace(/<[^>]+>/g,' ')
      .replace(/\s+/g,' ')
      .trim();

    return {
      id: item.guid || item.id || `editorial-${idx}-${originalUrl}`,
      title,
      source,
      url: originalUrl,
      publishedAt: item.isoDate || item.pubDate || new Date().toISOString(),
      summary,
      tags: classify(`${title} ${summary}`)
    };
  }).filter(Boolean);

  const seen = new Set();
  const unique = mapped.filter(n => {
    const key = normalize(`${n.source}|${n.title}`);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const enriched = await enrichPublishedTimes(unique.slice(0,60),60);
  enriched.sort((a,b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  return enriched;
}

function recentEnough(items, hours=24) {
  const now = Date.now();
  const recent = items.filter(n => now - new Date(n.publishedAt).getTime() <= hours*60*60*1000);
  return recent.length ? recent : items;
}

function headlineWords(text='') {
  return normalize(text)
    .replace(/[^a-z0-9\s]/g,' ')
    .split(/\s+/)
    .filter(w => w.length >= 5 && ![
      'sobre','entre','depois','antes','brasil','brasileiro','brasileira',
      'noticia','noticias','governo','afirma','segundo','contra','pode',
      'para','pela','pelos','pelas','mais','como','esta','esse','essa'
    ].includes(w));
}


const POLITICAL_TERMS = [
  'stf','supremo','moraes','fachin','carmen lucia','toffoli','fux','nunes marques',
  'andre mendonca','flavio dino','zanin','gilmar mendes','lula','planalto',
  'presidencia','governo federal','congresso','senado','camara','deputado',
  'deputados','senador','senadores','eleicao','eleicoes','tse','politica',
  'partido','pt','pl','pgr','procuradoria','bolsonaro','ministerio','ministro',
  'ministra','impeachment','constituicao','emenda','veto','sancao','investigacao'
];

const EXCLUDED_MOMENT_TERMS = [
  'futebol','campeonato','brasileirao','libertadores','copa do brasil','gol ',
  'jogador','tecnico','flamengo','corinthians','palmeiras','vasco','botafogo',
  'sao paulo fc','gremio','internacional','cruzeiro','atletico mineiro',
  'celebridade','famoso','famosa','atriz','ator','cantor','cantora','influencer',
  'reality','big brother','bbb','novela','show','cinema','serie','streaming',
  'casamento','namoro','separacao','fofoca'
];

const STF_PRIORITY_TERMS = [
  'stf','supremo','supremo tribunal federal','moraes','fachin','carmen lucia',
  'toffoli','fux','nunes marques','andre mendonca','flavio dino','zanin','gilmar mendes'
];

function containsAny(text, terms) {
  const value = normalize(text);
  return terms.some(term => value.includes(normalize(term)));
}

function isPoliticalMoment(item) {
  const text = `${item.title} ${item.summary || ''}`;
  if (containsAny(text, EXCLUDED_MOMENT_TERMS)) return false;
  return containsAny(text, POLITICAL_TERMS);
}

function stfPriorityScore(item) {
  const text = `${item.title} ${item.summary || ''}`;
  let score = 0;
  for (const term of STF_PRIORITY_TERMS) {
    if (normalize(text).includes(normalize(term))) score += 20;
  }
  const ageHours = Math.max(0, (Date.now() - new Date(item.publishedAt).getTime()) / 3600000);
  score += Math.max(0, 24 - ageHours);
  return score;
}

function selectTresPoderes(items, max, used) {
  const sorted = [...items].sort((a,b) => stfPriorityScore(b) - stfPriorityScore(a));
  return selectEditorial(sorted, max, used);
}

function momentScore(item, allItems) {
  const ageHours = Math.max(0, (Date.now() - new Date(item.publishedAt).getTime()) / 3600000);
  const recency = Math.max(0, 30 - ageHours);

  const words = new Set(headlineWords(item.title));
  let relatedSources = new Set([item.source]);
  let relatedCount = 1;

  for (const other of allItems) {
    if (other === item) continue;
    const otherWords = new Set(headlineWords(other.title));
    let common = 0;
    for (const w of words) if (otherWords.has(w)) common++;
    if (common >= 2) {
      relatedCount++;
      relatedSources.add(other.source);
    }
  }

  // Repercussão em mais veículos pesa bastante; recência desempata.
  return recency + relatedCount*8 + relatedSources.size*10;
}

function selectMoment(items, max, used) {
  const sorted = [...items].sort((a,b) => momentScore(b,items) - momentScore(a,items));
  const selected = [];
  const sources = new Set();

  for (const n of sorted) {
    const key = normalize(`${n.source}|${n.title}`);
    if (used.has(key)) continue;

    // Para os destaques gerais, prioriza variedade de veículos.
    if (sources.has(n.source) && selected.length < max-1) continue;

    selected.push(n);
    sources.add(n.source);
    used.add(key);
    if (selected.length >= max) break;
  }

  return selected;
}

function selectEditorial(items, max, used) {
  const selected = [];
  for (const n of items) {
    const key = normalize(`${n.source}|${n.title}`);
    if (used.has(key)) continue;
    selected.push(n);
    used.add(key);
    if (selected.length >= max) break;
  }
  return selected;
}

function formatDate(now) {
  const weekday = new Intl.DateTimeFormat('pt-BR',{weekday:'long',timeZone:TZ}).format(now);
  const date = new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'long',year:'numeric',timeZone:TZ}).format(now);
  return `${weekday.charAt(0).toUpperCase()+weekday.slice(1)}, ${date}`;
}

function newsLine(n) {
  return `*${n.source}* - ${n.title}\n${n.url}\n-`;
}

function selectDiverse(items,max,used=new Set()) {
  const selected=[];
  for (const n of items) {
    const key=normalize(`${n.source}|${n.title}`);
    if (used.has(key)) continue;
    selected.push(n);
    used.add(key);
    if (selected.length>=max) break;
  }
  return selected;
}


function saoPauloDateParts(dateValue) {
  const parts = new Intl.DateTimeFormat('en-CA',{
    timeZone:'America/Sao_Paulo',
    year:'numeric',
    month:'2-digit',
    day:'2-digit'
  }).formatToParts(new Date(dateValue));

  const out = {};
  parts.forEach(p=>{
    if (p.type !== 'literal') out[p.type] = p.value;
  });
  return out;
}

function isSameSaoPauloDay(dateValue, reference=new Date()) {
  const a = saoPauloDateParts(dateValue);
  const b = saoPauloDateParts(reference);
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

function stjAfternoonDate(dateValue=new Date()) {
  const p = saoPauloDateParts(dateValue);
  return `${Number(p.day)}.${Number(p.month)}.${p.year}`;
}

function dedupeNews(items) {
  const seenUrls = new Set();
  const seenTitles = new Set();

  return items.filter(item=>{
    const urlKey = String(item.url || '').trim().toLowerCase();
    const titleKey = normalize(item.title || '');

    if ((urlKey && seenUrls.has(urlKey)) || (titleKey && seenTitles.has(titleKey))) {
      return false;
    }

    if (urlKey) seenUrls.add(urlKey);
    if (titleKey) seenTitles.add(titleKey);
    return true;
  });
}

app.get('/api/stj/boletim-tarde', async (req,res)=>{
  const now = new Date();

  // Usa todo o conjunto disponível do STJ, não apenas os 40 itens exibidos no painel.
  const rawItems = await fetchModule('stj', false);
  const enriched = await enrichPublishedTimes(rawItems.slice(0,120), 120);

  const today = dedupeNews(
    enriched
      .filter(n => isSameSaoPauloDay(n.publishedAt, now))
      .sort((a,b) => new Date(b.publishedAt) - new Date(a.publishedAt))
  );

  // Agrupa por veículo. O veículo aparece uma única vez.
  const groups = new Map();

  for (const item of today) {
    const source = item.source || 'Veículo';
    if (!groups.has(source)) groups.set(source, []);
    groups.get(source).push(item);
  }

  // Ordena grupos pelo horário da notícia mais recente de cada veículo.
  const orderedGroups = [...groups.entries()].sort((a,b)=>{
    const aDate = Math.max(...a[1].map(n=>new Date(n.publishedAt).getTime()));
    const bDate = Math.max(...b[1].map(n=>new Date(n.publishedAt).getTime()));
    return bDate-aDate;
  });

  const lines = [
    '*Edição da tarde* 📢',
    `_${stjAfternoonDate(now)}_`
  ];

  if (!orderedGroups.length) {
    lines.push('', 'Nenhuma matéria sobre o STJ ou seus ministros foi localizada hoje.');
  } else {
    for (const [source, items] of orderedGroups) {
      lines.push('', `*${source}*`);

      items.forEach((n, index)=>{
        if (index > 0) lines.push('');
        lines.push(n.title);
        lines.push(n.url);
      });
    }
  }

  res.json({
    text:lines.join('\n'),
    generatedAt:now.toISOString(),
    count:today.length,
    sources:orderedGroups.length
  });
});


// =========================================================
// CONTROLE DE REPETIÇÃO DOS BOLETINS 1, 2 E 3
// =========================================================
const dailyBulletinStore = new Map();

function bulletinDayKey(dateValue=new Date()){
  return new Intl.DateTimeFormat('en-CA',{
    timeZone:'America/Sao_Paulo',
    year:'numeric',
    month:'2-digit',
    day:'2-digit'
  }).format(new Date(dateValue));
}

function canonicalBulletinUrl(value=''){
  try{
    const u=new URL(String(value));
    ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid','output','ref','source']
      .forEach(k=>u.searchParams.delete(k));
    u.hash='';
    return u.toString().replace(/\/$/,'').toLowerCase();
  }catch{
    return String(value||'').trim().replace(/\/$/,'').toLowerCase();
  }
}

function bulletinTitleKey(value=''){
  return normalize(String(value||''))
    .replace(/[^a-z0-9\s]/g,' ')
    .replace(/\s+/g,' ')
    .trim();
}


function bulletinImportantWords(value=''){
  return bulletinTitleKey(value)
    .split(/\s+/)
    .filter(w=>w.length>=5 && ![
      'sobre','entre','depois','antes','brasil','brasileiro','brasileira',
      'noticia','noticias','segundo','contra','pode','para','pela','pelos',
      'pelas','mais','como','esta','esse','essa','ministro','ministra',
      'tribunal','justica','federal','superior'
    ].includes(w));
}

function bulletinFingerprint(item){
  return bulletinImportantWords(item?.title||'').slice(0,8).sort().join('|');
}

function bulletinTitlesTooSimilar(a,b){
  const aw=bulletinImportantWords(a?.title||'');
  const bw=new Set(bulletinImportantWords(b?.title||''));
  if(!aw.length || !bw.size) return false;
  let common=0;
  for(const w of aw) if(bw.has(w)) common++;
  const base=Math.min(aw.length,bw.size);
  return base<=3 ? common===base : common>=4 || (common/base)>=0.7;
}

function bulletinItemKeys(item){
  return {
    url:canonicalBulletinUrl(item?.url||''),
    title:bulletinTitleKey(item?.title||''),
    fingerprint:bulletinFingerprint(item)
  };
}

function getDailyBulletinState(dateValue=new Date()){
  const key=bulletinDayKey(dateValue);
  if(!dailyBulletinStore.has(key)){
    dailyBulletinStore.clear();
    dailyBulletinStore.set(key,{
      editions:new Map(),
      usedUrls:new Set(),
      usedTitles:new Set(),
      usedFingerprints:new Set()
    });
  }
  return dailyBulletinStore.get(key);
}

function bulletinWasUsed(item,state){
  const keys=bulletinItemKeys(item);
  if(
    (keys.url && state.usedUrls.has(keys.url)) ||
    (keys.title && state.usedTitles.has(keys.title)) ||
    (keys.fingerprint && state.usedFingerprints.has(keys.fingerprint))
  ) return true;
  for(const usedTitle of state.usedTitles){
    if(bulletinTitlesTooSimilar({title:item?.title||''},{title:usedTitle})) return true;
  }
  return false;
}

function markBulletinItems(items,state){
  for(const item of items||[]){
    const keys=bulletinItemKeys(item);
    if(keys.url) state.usedUrls.add(keys.url);
    if(keys.title) state.usedTitles.add(keys.title);
    if(keys.fingerprint) state.usedFingerprints.add(keys.fingerprint);
  }
}

function bulletinUnused(items,state){
  return (items||[]).filter(item=>!bulletinWasUsed(item,state));
}


function isTodaySaoPaulo(dateValue,reference=new Date()){
  const fmt=new Intl.DateTimeFormat('en-CA',{
    timeZone:'America/Sao_Paulo',
    year:'numeric',month:'2-digit',day:'2-digit'
  });
  return fmt.format(new Date(dateValue))===fmt.format(new Date(reference));
}

app.get('/api/boletim/:edition',async(req,res)=>{
  const edition=Number(req.params.edition);
  if (![1,2,3].includes(edition)) return res.status(400).json({error:'Edição inválida'});

  const now=new Date();
  const bulletinState=getDailyBulletinState(now);

  if(bulletinState.editions.has(edition)){
    return res.json(bulletinState.editions.get(edition));
  }

  let text=`*BOLETIM - ${edition}ª EDIÇÃO*\n_${formatDate(now)}_\n-`;

  // 1ª edição: estrutura editorial completa.
  if (edition===1) {
    const used=new Set();

    function isFactual(item){
      const text=normalize(`${item.title} ${item.summary||''}`);
      return !/opiniao|opinião|coluna|editorial|analise|análise|artigo|blog|comentario|comentário/.test(text);
    }

    function isCandidateFocused(item){
      const text=normalize(`${item.title} ${item.summary||''}`);
      // Evita manchetes centradas em candidatos/personalidades quando o tema é eleitoral.
      return /candidato|candidata|campanha|comicio|comício|apoio a|voto em|eleitorado de/.test(text);
    }

    function differentTopic(item, selected){
      const words=normalize(item.title)
        .replace(/[^a-z0-9\s]/g,' ')
        .split(/\s+/)
        .filter(w=>w.length>=5 && ![
          'sobre','entre','depois','antes','brasil','brasileiro','brasileira',
          'noticia','noticias','segundo','contra','pode','para','pela','pelos',
          'pelas','mais','como','esta','esse','essa','ministro','ministra'
        ].includes(w));

      for(const prev of selected){
        const prevWords=new Set(
          normalize(prev.title)
            .replace(/[^a-z0-9\s]/g,' ')
            .split(/\s+/)
            .filter(w=>w.length>=5)
        );
        let common=0;
        for(const word of words) if(prevWords.has(word)) common++;
        if(common>=3) return false;
      }
      return true;
    }

    function pickSection(pool, minCount, used, options={}){
      const out=[];
      const max=options.max || Math.max(minCount, minCount+3);

      for(const item of pool){
        if(out.length>=max) break;

        const key=normalize(`${item.source}|${item.title}`);
        if(used.has(key)) continue;
        if(bulletinWasUsed(item,bulletinState)) continue;
        if(options.factualOnly && !isFactual(item)) continue;
        if(options.avoidCandidateFocus && isCandidateFocused(item)) continue;
        if(options.uniqueTopics && !differentTopic(item,out)) continue;

        out.push(item);
        used.add(key);
      }
      return out;
    }

    // ---------- ASSUNTO DO MOMENTO ----------
    const momentoQueries = [
      '"notícias de hoje" política Brasil',
      'STF OR TSE OR CNJ OR eleições Brasil',
      'guerra OR conflito internacional OR ONU',
      'Congresso OR governo federal OR Senado OR Câmara',
      'crise institucional OR segurança nacional OR relações internacionais'
    ];

    function isEconomyTopic(item){
      const text=normalize(`${item.title} ${item.summary||''}`);
      return /economia|mercado financeiro|dolar|ibovespa|bolsa de valores|selic|inflacao|ipca|juros|pib|banco central|b3|tesouro|credito|divida publica|contas publicas|cambio|petroleo|ouro/.test(text);
    }

    const momentoRaw = await fetchEditorialQueries(momentoQueries);
    const momentoPool = momentoRaw
      .filter(item=>isFactual(item) && !isEconomyTopic(item))
      .sort((a,b)=>momentScore(b,momentoRaw)-momentScore(a,momentoRaw));

    const momento = pickSection(
      momentoPool,
      5,
      used,
      {max:5,factualOnly:true,avoidCandidateFocus:true,uniqueTopics:true}
    );

    if(momento.length){
      text+=`\n*Assunto do Momento:*\n${momento.map(newsLine).join('\n')}`;
    }

    // ---------- TRÊS PODERES ----------
    const tresQueries = [
      'STF OR "Supremo Tribunal Federal"',
      '"Alexandre de Moraes" OR "Edson Fachin" OR "Cármen Lúcia" OR "Dias Toffoli"',
      '"Luiz Fux" OR "Nunes Marques" OR "André Mendonça" OR "Flávio Dino" OR "Cristiano Zanin" OR "Gilmar Mendes"',
      'Presidência OR Planalto OR "governo federal" OR Lula',
      'Senado OR Câmara OR Congresso'
    ];

    const tresRaw = await fetchEditorialQueries(tresQueries);

    function tresScore(item){
      const text=normalize(`${item.title} ${item.summary||''}`);
      let score=0;
      if(/\bstf\b|supremo tribunal federal/.test(text)) score+=50;
      if(MINISTERS.some(m=>m.terms.some(term=>text.includes(normalize(term))))) score+=40;
      if(/presidencia|planalto|governo federal|senado|camara|congresso/.test(text)) score+=20;
      score += Math.max(0,24-((Date.now()-new Date(item.publishedAt).getTime())/3600000));
      return score;
    }

    const tresPool=[...tresRaw].sort((a,b)=>tresScore(b)-tresScore(a));
    let tres = pickSection(tresPool,10,used,{max:13,factualOnly:true});

    if(tres.length<10){
      const fallback = (await fetchEditorialQueries([
        'STF ministro OR Supremo',
        'Congresso OR Senado OR Câmara OR governo federal'
      ])).filter(isFactual);
      const extra=pickSection(fallback,10-tres.length,used,{max:10-tres.length,factualOnly:true});
      tres=[...tres,...extra];
    }

    if(tres.length){
      text+=`\n*TRÊS PODERES*\n-\n${tres.map(newsLine).join('\n')}`;
    }

    // ---------- ADVOCACIA E JUDICIÁRIO ----------
    const judQueries = [
      'CNJ OR "Conselho Nacional de Justiça"',
      'STJ OR "Superior Tribunal de Justiça"',
      'TSE OR "Tribunal Superior Eleitoral"',
      '"Justiça Federal" OR Judiciário OR tribunal',
      'advocacia OR magistratura OR PGR OR "Ministério Público"'
    ];

    const judRaw = await fetchEditorialQueries(judQueries);

    function isGossipLike(item){
      const text=normalize(`${item.title} ${item.summary||''}`);
      return /famoso|famosa|celebridade|atriz|ator|cantor|cantora|influencer|bbb|reality|novela/.test(text)
        && !/stj|tse|cnj|tribunal|decisao|decisão|recurso|processo|justica|justiça/.test(text);
    }

    const judPool=judRaw.filter(n=>isFactual(n) && !isGossipLike(n));
    let jud=pickSection(judPool,7,used,{max:10,factualOnly:true});

    if(jud.length<7){
      const fallback=(await fetchEditorialQueries([
        'STJ decisão OR recurso',
        'CNJ Judiciário',
        'TSE julgamento',
        'Justiça Federal tribunal'
      ])).filter(n=>isFactual(n) && !isGossipLike(n));
      const extra=pickSection(fallback,7-jud.length,used,{max:7-jud.length,factualOnly:true});
      jud=[...jud,...extra];
    }

    if(jud.length){
      text+=`\n*ADVOCACIA E JUDICIÁRIO*\n-\n${jud.map(newsLine).join('\n')}`;
    }

    // ---------- ECONOMIA E MERCADO ----------
    const economiaQueries = [
      'site:valor.globo.com economia Brasil dólar',
      'site:valor.globo.com Banco Central inflação juros Selic',
      '"economia brasileira" OR dólar OR Ibovespa OR B3',
      'Banco Central OR inflação OR IPCA OR Selic',
      'PIB OR emprego OR desemprego OR contas públicas OR fiscal',
      'Ministério da Fazenda OR impostos OR dívida pública OR crédito'
    ];

    const ecoRaw = await fetchEditorialQueries(economiaQueries);

    function isBrazilEconomy(item){
      const text=normalize(`${item.title} ${item.summary||''}`);
      return /brasil|dolar|ibovespa|b3|banco central|selic|inflacao|ipca|pib|emprego|desemprego|tesouro|fiscal|fazenda|imposto|credito|petrobras|divida publica|contas publicas/.test(text);
    }

    function ecoScore(item){
      let score=0;
      const text=normalize(`${item.title} ${item.summary||''}`);
      if(item.source==='Valor Econômico' || item.source==='Valor') score+=50;
      if(/dolar|banco central|selic|inflacao|ipca|ibovespa|b3|pib/.test(text)) score+=25;
      if(/brasil|fazenda|tesouro|fiscal|emprego|desemprego|imposto|credito/.test(text)) score+=15;
      score+=Math.max(0,24-((Date.now()-new Date(item.publishedAt).getTime())/3600000));
      return score;
    }

    const ecoPool=ecoRaw
      .filter(n=>isFactual(n) && isBrazilEconomy(n))
      .sort((a,b)=>ecoScore(b)-ecoScore(a));

    let eco=pickSection(ecoPool,5,used,{max:8,factualOnly:true});

    if(eco.length<5){
      const fallback=(await fetchEditorialQueries([
        'site:valor.globo.com dólar OR inflação OR juros OR PIB',
        'economia Brasil dólar Selic Banco Central',
        'Ibovespa OR B3 OR mercado financeiro Brasil'
      ])).filter(n=>isFactual(n) && isBrazilEconomy(n));
      const extra=pickSection(fallback,5-eco.length,used,{max:5-eco.length,factualOnly:true});
      eco=[...eco,...extra];
    }

    if(eco.length){
      text+=`\n*ECONOMIA E MERCADO*\n-\n${eco.map(newsLine).join('\n')}`;
    }

    const editionItems=[...momento,...tres,...jud,...eco];
    markBulletinItems(editionItems,bulletinState);

    const payload={
      edition,
      text,
      generatedAt:now.toISOString(),
      counts:{
        assuntoDoMomento:momento.length,
        tresPoderes:tres.length,
        advocaciaJudiciario:jud.length,
        economiaMercado:eco.length
      },
      targetMinimum:27
    };

    bulletinState.editions.set(edition,payload);
    return res.json(payload);
  }

  // 2ª e 3ª edições: mínimo de 20 matérias relevantes.
  // Prioridade: STF e ministros do STF, Ajufe, TSE, CNJ e STJ.
  const rawJud=await fetchModule('judiciario',false);
  const rawStf=await fetchModule('stf',false);
  const rawStj=await fetchModule('stj',false);

  const combined=[...rawStf,...rawStj,...rawJud];
  const base=[];
  const seenBase=new Set();

  for(const item of combined){
    const key=normalize(`${item.source}|${item.title}`);
    if(!key || seenBase.has(key)) continue;
    seenBase.add(key);
    base.push(item);
  }

  let items=await enrichPublishedTimes(base.slice(0,180),180);
  items.sort((a,b)=>new Date(b.publishedAt)-new Date(a.publishedAt));
  items=items.filter(n=>isTodaySaoPaulo(n.publishedAt,now));
  items=bulletinUnused(items,bulletinState);

  function isPriorityItem(item){
    const text=normalize(`${item.title} ${item.summary||''} ${(item.tags||[]).join(' ')}`);

    const stf=
      /\bstf\b|supremo tribunal federal/.test(text) ||
      MINISTERS.some(m=>m.terms.some(term=>text.includes(normalize(term))));

    const ajufe=/\bajufe\b|associacao dos juizes federais/.test(text);
    const tse=/\btse\b|tribunal superior eleitoral/.test(text);
    const cnj=/\bcnj\b|conselho nacional de justica/.test(text);
    const stj=/\bstj\b|superior tribunal de justica/.test(text);

    return stf || ajufe || tse || cnj || stj;
  }

  function isBroaderJudiciary(item){
    const text=normalize(`${item.title} ${item.summary||''}`);
    return /judiciario|justica federal|tribunal|magistratura|advocacia|pgr|procuradoria|ministerio publico|juiz|juiza|desembargador|desembargadora/.test(text);
  }

  function titleWords(item){
    return normalize(item.title)
      .replace(/[^a-z0-9\s]/g,' ')
      .split(/\s+/)
      .filter(w=>w.length>=5 && ![
        'sobre','entre','depois','antes','brasil','brasileiro','brasileira',
        'noticia','noticias','segundo','contra','pode','para','pela','pelos',
        'pelas','mais','como','esta','esse','essa','ministro','ministra'
      ].includes(w));
  }

  function tooSimilar(item, selected){
    const words=titleWords(item);
    if(!words.length) return false;

    for(const prev of selected){
      const prevWords=new Set(titleWords(prev));
      let common=0;
      for(const word of words) if(prevWords.has(word)) common++;
      if(common>=4) return true;
    }
    return false;
  }

  function appendPool(pool, selected, max=30){
    for(const item of pool){
      if(selected.length>=max) break;

      const key=normalize(`${item.source}|${item.title}`);
      if(selected.some(n=>normalize(`${n.source}|${n.title}`)===key)) continue;
      if(selected.some(n=>canonicalBulletinUrl(n.url)===canonicalBulletinUrl(item.url))) continue;
      if(selected.some(n=>bulletinTitlesTooSimilar(n,item))) continue;
      if(tooSimilar(item,selected)) continue;

      selected.push(item);
    }
  }

  // 2ª edição: prioriza as últimas 12h.
  // 3ª edição: amplia para 18h para funcionar melhor como fechamento.
  const hours=edition===2 ? 12 : 18;
  const windowMs=hours*60*60*1000;

  const priorityRecent=items.filter(n=>
    isPriorityItem(n) &&
    now-new Date(n.publishedAt)<=windowMs
  );

  const priorityOlder=items.filter(n=>
    isPriorityItem(n) &&
    !priorityRecent.includes(n)
  );

  const broaderRecent=items.filter(n=>
    !isPriorityItem(n) &&
    isBroaderJudiciary(n) &&
    now-new Date(n.publishedAt)<=windowMs
  );

  const broaderOlder=items.filter(n=>
    !isPriorityItem(n) &&
    isBroaderJudiciary(n) &&
    !broaderRecent.includes(n)
  );

  const selected=[];

  // Primeiro esgota os temas prioritários.
  appendPool(priorityRecent,selected);
  appendPool(priorityOlder,selected);

  // Só amplia se ainda não tiver 20 matérias.
  if(selected.length<20) appendPool(broaderRecent,selected);
  if(selected.length<20) appendPool(broaderOlder,selected);

  // Último recurso para não deixar o boletim curto quando houver material.
  if(selected.length<20) appendPool(items,selected);

  // Sem a linha "AJUFE, CNJ, STF, MINISTROS DO STF E STJ".
  if(selected.length){
    text+=`\n${selected.map(newsLine).join('\n')}`;
  }

  markBulletinItems(selected,bulletinState);

  const payload={
    edition,
    text,
    generatedAt:now.toISOString(),
    count:selected.length,
    targetMinimum:20,
    targetMaximum:30
  };

  bulletinState.editions.set(edition,payload);
  res.json(payload);
});

app.get('/api/clipping/ministers',async(_,res)=>{
  const items=await fetchModule('stf',false);
  const result=[];
  for (const m of MINISTERS) {
    const ministerItems=items.filter(n=>n.tags.includes(m.name)).slice(0,20);
    const enriched=await enrichPublishedTimes(ministerItems,20);
    enriched.sort((a,b)=>new Date(b.publishedAt)-new Date(a.publishedAt));
    result.push({
      minister:m.name,
      title:`Clipping - ${m.label}`,
      items:enriched
    });
  }
  res.json(result);
});


// ===== NEWSLETTER PROTEGIDA =====
const NEWSLETTER_SESSION_HOURS=8;
const newsletterSessions=new Map();

const NEWSLETTER_CLIENTS={
  lucia:{
    id:'lucia',
    name:'Lúcia Bessa',
    title:'Newsletter - Lúcia Bessa',
    sections:[
      {
        title:'VIOLÊNCIA CONTRA A MULHER',
        queries:[
          '"violência contra a mulher" OR "violência doméstica"',
          '"violência de gênero" OR "agressão contra mulher"',
          '"violência psicológica" mulher OR "violência patrimonial" mulher',
          '"violência sexual" mulher OR stalking mulher'
        ],
        terms:[
          'violencia contra a mulher','violencia domestica','violencia de genero',
          'agressao contra mulher','violencia psicologica','violencia patrimonial',
          'violencia sexual','stalking','perseguicao'
        ]
      },
      {
        title:'FEMINICÍDIO',
        queries:[
          'feminicídio OR "tentativa de feminicídio"',
          '"combate ao feminicídio" OR "prevenção ao feminicídio"',
          'dados feminicídio OR estatísticas feminicídio'
        ],
        terms:[
          'feminicidio','tentativa de feminicidio','combate ao feminicidio',
          'prevencao ao feminicidio'
        ]
      },
      {
        title:'ASSÉDIO E ABUSO',
        queries:[
          '"assédio sexual" mulher OR "assédio moral" mulher',
          '"importunação sexual" mulher OR "abuso sexual" mulher',
          '"crime sexual" mulher OR "violência sexual" mulher'
        ],
        terms:[
          'assedio sexual','assedio moral','importunacao sexual','abuso sexual',
          'crime sexual','violencia sexual'
        ]
      },
      {
        title:'PROTEÇÃO E DENÚNCIA',
        queries:[
          '"Lei Maria da Penha" OR "medida protetiva"',
          '"Ligue 180" OR "Delegacia da Mulher" OR DEAM',
          '"Casa da Mulher Brasileira" OR "rede de proteção" mulher'
        ],
        terms:[
          'lei maria da penha','medida protetiva','medidas protetivas','ligue 180',
          'delegacia da mulher','deam','casa da mulher brasileira','rede de protecao',
          'acolhimento','canal de denuncia'
        ]
      },
      {
        title:'DIREITOS E EMPODERAMENTO',
        queries:[
          '"direitos das mulheres" OR "igualdade de gênero"',
          '"empoderamento feminino" OR "autonomia feminina"',
          '"independência financeira" mulheres OR "empreendedorismo feminino"',
          '"liderança feminina" OR "participação das mulheres"'
        ],
        terms:[
          'direitos das mulheres','igualdade de genero','empoderamento feminino',
          'autonomia feminina','independencia financeira','empreendedorismo feminino',
          'lideranca feminina','participacao das mulheres'
        ]
      },
      {
        title:'PREVENÇÃO, CAMPANHAS E DADOS',
        queries:[
          '"Agosto Lilás" OR campanha violência mulher',
          'pesquisa violência contra mulheres OR dados feminicídio',
          'estatísticas assédio mulheres OR medidas protetivas dados'
        ],
        terms:[
          'agosto lilas','campanha','pesquisa','dados','estatisticas',
          'medidas protetivas','violencia contra mulheres','feminicidio','assedio'
        ]
      }
    ],
    excludeTerms:[
      'bbb','reality','novela','fofoca','celebridade','famoso','famosa',
      'atriz','ator','cantor','cantora','moda','beleza','horoscopo'
    ]
  },

  carlos:{
    id:'carlos',
    name:'Carlos Penna',
    title:'Newsletter - Carlos Penna',
    sections:[
      {
        title:'MOBILIDADE URBANA E TRANSPORTE PÚBLICO',
        queries:[
          '"mobilidade urbana" Brasil',
          '"transporte público" Brasil OR "transporte coletivo"',
          '"integração tarifária" OR bilhetagem transporte',
          'tarifa ônibus OR passe livre OR corredores exclusivos'
        ],
        terms:[
          'mobilidade urbana','transporte publico','transporte coletivo',
          'integracao tarifaria','bilhetagem','tarifa','passe livre',
          'corredor exclusivo','terminal rodoviario'
        ]
      },
      {
        title:'DISTRITO FEDERAL E ENTORNO',
        queries:[
          '"Metrô-DF" OR "metrô de Brasília"',
          '"Semob-DF" OR "Secretaria de Transporte e Mobilidade" DF',
          '"transporte público" Distrito Federal OR ônibus DF',
          'BRT Brasília OR "Rodoviária do Plano Piloto"',
          'mobilidade Entorno DF OR transporte Entorno Brasília'
        ],
        terms:[
          'metro-df','metro de brasilia','semob-df',
          'secretaria de transporte e mobilidade','distrito federal',
          'brasilia','entorno','brt','rodoviaria do plano piloto','onibus df'
        ]
      },
      {
        title:'METRÔ',
        queries:[
          'metrô Brasil expansão estações',
          '"Metrô-DF" expansão OR estação OR manutenção',
          'metrô São Paulo OR metrô Rio OR metrô Belo Horizonte',
          'concessão metrô OR licitação metrô'
        ],
        terms:[
          'metro','metro-df','estacao','expansao','linha de metro',
          'concessao','licitacao','manutencao'
        ]
      },
      {
        title:'TRENS E FERROVIAS DE PASSAGEIROS',
        queries:[
          '"trens de passageiros" Brasil',
          '"ferrovia de passageiros" Brasil OR "trem regional"',
          'VLT Brasil OR trem interestadual',
          'ferrovia Brasília OR trem Brasília Entorno'
        ],
        terms:[
          'trem','trens','ferrovia de passageiros','trem regional',
          'vlt','trem interestadual','ferrovia','passageiros'
        ]
      },
      {
        title:'ÔNIBUS E BRT',
        queries:[
          'ônibus transporte público Brasil',
          'ônibus elétrico Brasil',
          'BRT Brasil OR faixa exclusiva ônibus',
          'renovação de frota ônibus OR concessão ônibus'
        ],
        terms:[
          'onibus','brt','faixa exclusiva','onibus eletrico',
          'renovacao de frota','concessao','frota','transporte publico'
        ]
      },
      {
        title:'INFRAESTRUTURA E PLANEJAMENTO',
        queries:[
          'infraestrutura mobilidade urbana Brasil',
          'obras mobilidade cidades OR corredores transporte',
          'ciclovias planejamento urbano OR terminais transporte'
        ],
        terms:[
          'infraestrutura','planejamento urbano','obras','ciclovia',
          'corredor de transporte','terminal','vias urbanas'
        ]
      },
      {
        title:'SEGURANÇA E ACESSIBILIDADE',
        queries:[
          '"segurança viária" Brasil OR "segurança no trânsito"',
          'acessibilidade transporte público OR mobilidade pessoas com deficiência',
          'política redução mortes trânsito OR segurança transporte'
        ],
        terms:[
          'seguranca viaria','seguranca no transito','acessibilidade',
          'pessoa com deficiencia','reducao de mortes','seguranca transporte'
        ]
      },
      {
        title:'ÓRGÃOS E POLÍTICAS DE MOBILIDADE',
        queries:[
          'ANTT transporte passageiros OR mobilidade',
          '"Ministério dos Transportes" mobilidade',
          '"Ministério das Cidades" mobilidade urbana',
          'GDF Semob mobilidade OR DER-DF transporte'
        ],
        terms:[
          'antt','ministerio dos transportes','ministerio das cidades',
          'gdf','semob','der-df','politica de mobilidade'
        ]
      }
    ],
    excludeTerms:[
      'engarrafamento agora','trânsito agora','acidente isolado','blitz',
      'multa de motorista','fiscalizacao rotineira','radar de velocidade',
      'fofoca','celebridade','famoso','famosa'
    ]
  }
};

function createNewsletterToken(){return crypto.randomBytes(24).toString('hex')}
function cleanupNewsletterSessions(){const now=Date.now();for(const [t,e] of newsletterSessions.entries())if(e<=now)newsletterSessions.delete(t)}
function newsletterAuth(req){cleanupNewsletterSessions();const h=String(req.headers.authorization||'');const t=h.startsWith('Bearer ')?h.slice(7).trim():'';const e=newsletterSessions.get(t);return Boolean(t&&e&&e>Date.now())}
function requireNewsletterAuth(req,res){if(newsletterAuth(req))return true;res.status(401).json({error:'Acesso não autorizado'});return false}
function cleanNewsletterSummary(v=''){v=String(v).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();if(!v)return 'Leia a matéria completa no link abaixo.';return v.length>320?v.slice(0,317).replace(/\s+\S*$/,'')+' (...)':v}
function newsletterDate(d=new Date()){const p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d),o={};p.forEach(x=>{if(x.type!=='literal')o[x.type]=x.value});return `${Number(o.day)}.${Number(o.month)}.${o.year}`}
function newsletterLocalHour(d){return Number(new Intl.DateTimeFormat('en-GB',{timeZone:'America/Sao_Paulo',hour:'2-digit',hour12:false}).format(new Date(d)))}

async function fetchNewsletterSection(section,excludeTerms=[]){
  const rs=await loadSmartQuerySet(section.queries,'newsletter');
  const raw=rs.filter(r=>r.status==='fulfilled').flatMap(r=>r.value.items||[]);
  const mapped=raw.map((item,idx)=>{
    const url=originalFromBing(item.link); if(!url)return null;
    const source=sourceFromUrl(url); if(!source)return null;
    const title=String(item.title||'Sem título').trim();
    const summary=String(item.contentSnippet||item.content||item.description||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    return {id:item.guid||item.id||`newsletter-${idx}-${url}`,title,source,url,publishedAt:item.isoDate||item.pubDate||new Date().toISOString(),summary};
  }).filter(Boolean);

  const seen=new Set();
  const unique=mapped.filter(x=>{
    const k=normalize(`${x.source}|${x.title}`);
    if(!k||seen.has(k))return false;
    seen.add(k);
    return true;
  });

  const confirmed=[];
  const candidates=unique.slice(0,70);

  for(let i=0;i<candidates.length;i+=4){
    const batch=candidates.slice(i,i+4);
    const checked=await Promise.all(batch.map(async item=>{
      return (await candidateMatchesTerms(item,section.terms,excludeTerms)) ? item : null;
    }));
    confirmed.push(...checked.filter(Boolean));
  }

  return confirmed;
}

app.post('/api/newsletter/login',(req,res)=>{
  const configured=process.env.NEWSLETTER_PASSWORD;
  if(!configured)return res.status(503).json({error:'Senha da Newsletter ainda não foi configurada no Render.'});
  if(String(req.body?.password||'')!==configured)return res.status(401).json({error:'Senha incorreta'});
  const token=createNewsletterToken(),expiresAt=Date.now()+NEWSLETTER_SESSION_HOURS*3600000;
  newsletterSessions.set(token,expiresAt);res.json({ok:true,token,expiresAt:new Date(expiresAt).toISOString()});
});

app.get('/api/newsletter/clients',(req,res)=>{
  if(!requireNewsletterAuth(req,res))return;
  res.json(Object.values(NEWSLETTER_CLIENTS).map(c=>({id:c.id,name:c.name,title:c.title,sections:c.sections.map(s=>s.title)})));
});

app.get('/api/newsletter/:client/:period',async(req,res)=>{
  if(!requireNewsletterAuth(req,res))return;
  const client=NEWSLETTER_CLIENTS[req.params.client],period=req.params.period;
  if(!client)return res.status(404).json({error:'Cliente não encontrado'});
  if(!['manha','tarde'].includes(period))return res.status(400).json({error:'Período inválido'});

  const now=new Date(),dayFmt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}),today=dayFmt.format(now);
  const used=new Set(),sections=[];

  for(const section of client.sections){
    let items=await fetchNewsletterSection(section,client.excludeTerms||[]);
    items=await enrichPublishedTimes(items.slice(0,50),50);
    let sameDay=items.filter(i=>dayFmt.format(new Date(i.publishedAt))===today);
    let pool=sameDay.filter(i=>period==='manha'?newsletterLocalHour(i.publishedAt)<13:newsletterLocalHour(i.publishedAt)>=12);
    if(pool.length<3)pool=sameDay;if(!pool.length)pool=items;
    pool.sort((x,y)=>new Date(y.publishedAt)-new Date(x.publishedAt));
    const selected=[];for(const item of pool){if(used.has(item.url))continue;used.add(item.url);selected.push(item);if(selected.length>=6)break}
    if(selected.length)sections.push({title:section.title,items:selected});
  }

  const lines=[`*NEWSLETTER - ${client.name.toUpperCase()}*`,`_${newsletterDate(now)} - ${period==='manha'?'Manhã':'Tarde'}_`];
  if(!sections.length)lines.push('','Nenhuma matéria relevante localizada para esta edição.');
  for(const section of sections){
    lines.push('',`*${section.title}*`);
    const groups=new Map();for(const item of section.items){if(!groups.has(item.source))groups.set(item.source,[]);groups.get(item.source).push(item)}
    for(const [source,items] of groups){lines.push('',`*${source}*`);items.forEach((item,i)=>{if(i)lines.push('');lines.push(item.title,`_${cleanNewsletterSummary(item.summary)}_`,item.url)})}
  }
  res.json({client:client.id,clientName:client.name,period,text:lines.join('\n'),generatedAt:now.toISOString(),sections:sections.length,count:sections.reduce((n,s)=>n+s.items.length,0)});
});
app.get('/health',(_,res)=>res.json({ok:true,version:'3.22.8',now:new Date().toISOString()}));
app.get('*',(_,res)=>res.sendFile(path.join(__dirname,'public','index.html')));

app.listen(PORT,()=>{
  console.log(`Central de Notícias v3.22.8 ativa na porta ${PORT}`);
  ['stf','stj','judiciario','saude'].forEach(m=>fetchModule(m,true));
  setInterval(()=>['stf','stj','judiciario','saude'].forEach(m=>fetchModule(m,true)),CACHE_TTL_MS);
});