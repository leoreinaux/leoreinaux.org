/**
 * Dados verificados do estudo "Enchentes no Recife".
 * Números, obras, coordenadas e fontes vêm do levantamento aprovado; não acrescente valores novos aqui.
 */

export type Bacia = 'Tejipió' | 'Capibaribe' | 'Beberibe' | 'Jiquiá' | 'Litorânea';
export type Horizonte = 'Curto (1–2 anos)' | 'Médio (3–5 anos)' | 'Longo (6–10 anos)';
export type TipoIntervencao = 'Macrodrenagem' | 'Infraestrutura verde' | 'Controle de maré' | 'Manutenção e gestão';
export type OrigemCusto = 'Oficial publicado' | 'Ordem de grandeza estimada';
export type CategoriaPonto = 'Ponto crítico' | 'Obra oficial em curso' | 'Proposta do plano';
export type NivelChuva = 'moderada' | 'forte' | 'extrema';
export type NivelMare = 'baixa' | 'media' | 'preamar' | 'sizigia';
export type TomCenario = 'ok' | 'alerta' | 'critico';

export interface Obra {
  id: string;
  nome: string;
  bacia: Bacia;
  horizonte: Horizonte;
  tipo: TipoIntervencao;
  custoMi: number;
  origem: OrigemCusto;
  notaCusto: string;
  impacto: string;
}

export interface PontoMapa {
  id: string;
  lat: number;
  lng: number;
  label: string;
  detail: string;
  category: CategoriaPonto;
  bacia: Bacia;
  situacao: string;
  intervencao: string;
}

export interface Fonte {
  title: string;
  site: string;
  date: string;
  href: string;
}

export const BACIAS: Bacia[] = ['Tejipió', 'Capibaribe', 'Beberibe', 'Jiquiá', 'Litorânea'];
export const HORIZONTES: Horizonte[] = ['Curto (1–2 anos)', 'Médio (3–5 anos)', 'Longo (6–10 anos)'];
export const TIPOS: TipoIntervencao[] = ['Macrodrenagem', 'Infraestrutura verde', 'Controle de maré', 'Manutenção e gestão'];
export const CATEGORIAS_PONTO: CategoriaPonto[] = ['Ponto crítico', 'Obra oficial em curso', 'Proposta do plano'];

export const BARRAGENS_CAPIBARIBE = [
  { label: 'Carpina (controle de cheias)', value: 270.0, display: '270,0 mi m³', meta: 'Montante' },
  { label: 'Jucazinho (abastecimento e amortecimento)', value: 240.8, display: '240,8 mi m³', meta: 'PERH-PE' },
  { label: 'Tapacurá (abastecimento e cheias)', value: 94.2, display: '94,2 mi m³', meta: 'S. Lourenço' },
  { label: 'Goitá (controle de cheias)', value: 35.4, display: '35,4 mi m³', meta: 'Glória de Goitá' },
] as const;

export const NIVEIS_MARE_2026 = [
  { label: 'Menor baixa-mar', value: 0.04, display: '0,04 m' },
  { label: 'Baixa-mar média', value: 0.5, display: '0,50 m' },
  { label: 'Nível médio', value: 1.28, display: '1,28 m' },
  { label: 'Preamar média', value: 2.08, display: '2,08 m' },
  { label: 'Maior preamar', value: 2.59, display: '2,59 m' },
] as const;

export const PORTFOLIO: Obra[] = [
  {
    id: 'imbiribeira-5res',
    nome: '5 reservatórios sob pavimento na Imbiribeira + válvulas flex no Canal da Malária',
    bacia: 'Tejipió',
    horizonte: 'Curto (1–2 anos)',
    tipo: 'Controle de maré',
    custoMi: 14.3,
    origem: 'Oficial publicado',
    notaCusto: 'R$ 14,3 mi (ProMorar/PCR, jan/2026; 2.124,85 m³)',
    impacto: 'Reduz acúmulo na Av. Mascarenhas de Moraes e barra refluxo de maré.',
  },
  {
    id: 'imbiribeira-64m',
    nome: 'Reservatório de grande porte na Imbiribeira (6,4 milhões de litros)',
    bacia: 'Tejipió',
    horizonte: 'Curto (1–2 anos)',
    tipo: 'Macrodrenagem',
    custoMi: 37.0,
    origem: 'Oficial publicado',
    notaCusto: 'R$ 37,0 mi (licitação PCR/ProMorar, 2026; 6.400 m³)',
    impacto: 'Amortece picos de chuva na planície baixa da Imbiribeira.',
  },
  {
    id: 'pac-mauriceia-sanbra',
    nome: 'Canais da Mauricéia e da Sanbra (canalização e bacias de detenção)',
    bacia: 'Tejipió',
    horizonte: 'Curto (1–2 anos)',
    tipo: 'Macrodrenagem',
    custoMi: 60.0,
    origem: 'Oficial publicado',
    notaCusto: 'R$ 60,0 mi (Novo PAC / Ministério das Cidades, jun/2026)',
    impacto: 'Beneficia mais de 19 mil famílias em Jardim São Paulo e Ribeira.',
  },
  {
    id: 'dragagem-permanente',
    nome: 'Programa permanente de dragagem, desobstrução e telemetria nos 99 canais',
    bacia: 'Capibaribe',
    horizonte: 'Curto (1–2 anos)',
    tipo: 'Manutenção e gestão',
    custoMi: 120.0,
    origem: 'Ordem de grandeza estimada',
    notaCusto: 'R$ 120 mi em 2 anos (estimativa operacional multi-bacia)',
    impacto: 'Recupera seção hidráulica antes do inverno e monitora nível em tempo real.',
  },
  {
    id: 'valvulas-anti-retorno',
    nome: 'Rede de válvulas anti-retorno (flap/flex) em saídas de galerias costeiras',
    bacia: 'Litorânea',
    horizonte: 'Curto (1–2 anos)',
    tipo: 'Controle de maré',
    custoMi: 45.0,
    origem: 'Ordem de grandeza estimada',
    notaCusto: 'R$ 45 mi (estimativa conceitual para Boa Viagem, Pina e Brasília Teimosa)',
    impacto: 'Evita alagamento sem chuva em marés de sizígia acima de 2,3 m.',
  },
  {
    id: 'promorar-tejipio',
    nome: 'Macrodrenagem estruturadora da Bacia do Tejipió e urbanização de margens',
    bacia: 'Tejipió',
    horizonte: 'Médio (3–5 anos)',
    tipo: 'Macrodrenagem',
    custoMi: 900.0,
    origem: 'Oficial publicado',
    notaCusto: 'Parcela de macrodrenagem dentro do contrato ProMorar/BID de R$ 2,0 bi',
    impacto: 'Requalifica calha do Tejipió, amplia parques alagáveis e reduz risco no Ipsep e Av. Recife.',
  },
  {
    id: 'parques-alagaveis-capibaribe',
    nome: 'Expansão do Parque Capibaribe e jardins filtrantes em áreas alagáveis',
    bacia: 'Capibaribe',
    horizonte: 'Médio (3–5 anos)',
    tipo: 'Infraestrutura verde',
    custoMi: 260.0,
    origem: 'Ordem de grandeza estimada',
    notaCusto: 'R$ 260 mi (estimativa baseada em trechos urbanizados e fitorremediação)',
    impacto: 'Cria áreas esponja de retenção e filtragem ao longo da planície central.',
  },
  {
    id: 'bacia-beberibe-arruda',
    nome: 'Alargamento de calha e bacias de detenção no Canal do Arruda e Rio Beberibe',
    bacia: 'Beberibe',
    horizonte: 'Médio (3–5 anos)',
    tipo: 'Macrodrenagem',
    custoMi: 320.0,
    origem: 'Ordem de grandeza estimada',
    notaCusto: 'R$ 320 mi (estimativa conceitual de obra + reassentamento de margens)',
    impacto: 'Reduz extravasamento em Vasco da Gama, Arruda, Campo Grande e Peixinhos.',
  },
  {
    id: 'pracas-agua-jiquia',
    nome: 'Praças de água e microbacias de retenção (modelo Roterdã/Copenhague) no Jiquiá',
    bacia: 'Jiquiá',
    horizonte: 'Médio (3–5 anos)',
    tipo: 'Infraestrutura verde',
    custoMi: 150.0,
    origem: 'Ordem de grandeza estimada',
    notaCusto: 'R$ 150 mi (estimativa para 12 a 15 praças multifuncionais e ruas-canal)',
    impacto: 'Retém escoamento antes de atingir a Av. Abdias de Carvalho e Afogados.',
  },
  {
    id: 'bombeamento-derby-setubal',
    nome: 'Estações de bombeamento com comportas para maré alta (Agamenon e Setúbal)',
    bacia: 'Litorânea',
    horizonte: 'Longo (6–10 anos)',
    tipo: 'Controle de maré',
    custoMi: 480.0,
    origem: 'Ordem de grandeza estimada',
    notaCusto: 'R$ 480 mi (estimativa conceitual de estações elevatórias + geradores)',
    impacto: 'Garante drenagem forçada quando chuva extrema coincide com preamar de sizígia.',
  },
  {
    id: 'room-for-river-capibaribe',
    nome: 'Corredor de amortecimento e recuo de margens no baixo Capibaribe e Jiquiá',
    bacia: 'Capibaribe',
    horizonte: 'Longo (6–10 anos)',
    tipo: 'Infraestrutura verde',
    custoMi: 650.0,
    origem: 'Ordem de grandeza estimada',
    notaCusto: 'R$ 650 mi (estimativa conceitual inspirada no Room for the River)',
    impacto: 'Amplia volume de amortecimento urbano a jusante de Tapacurá e Carpina.',
  },
  {
    id: 'requalificacao-ibura-jordao',
    nome: 'Macrodrenagem integrada dos morros do Ibura ao Canal do Jordão e Av. Dois Rios',
    bacia: 'Tejipió',
    horizonte: 'Longo (6–10 anos)',
    tipo: 'Macrodrenagem',
    custoMi: 410.0,
    origem: 'Ordem de grandeza estimada',
    notaCusto: 'R$ 410 mi (estimativa conceitual de galerias, escadarias drenantes e bacias)',
    impacto: 'Freia a velocidade da água que desce dos morros para a planície sul.',
  },
];

export const PONTOS_MAPA: PontoMapa[] = [
  {
    id: 'mascarenhas',
    lat: -8.1172,
    lng: -34.9128,
    label: 'Av. Mascarenhas de Moraes (Imbiribeira)',
    detail: 'Ponto crítico histórico; recebe 5 reservatórios sob pavimento + válvulas flex.',
    category: 'Obra oficial em curso',
    bacia: 'Tejipió',
    situacao: 'Obras do ProMorar em andamento (jan/2026) e novo reservatório de 6,4 mi L licitado.',
    intervencao: 'Reservatórios subterrâneos + válvulas anti-retorno no Canal da Malária.',
  },
  {
    id: 'mauriceia-sanbra',
    lat: -8.0885,
    lng: -34.9412,
    label: 'Canais Mauricéia e Sanbra (Jardim São Paulo)',
    detail: 'Alagamentos recorrentes; mais de R$ 60 mi autorizados pelo Novo PAC (jun/2026).',
    category: 'Obra oficial em curso',
    bacia: 'Tejipió',
    situacao: 'Autorização federal assinada em junho de 2026; 19 mil famílias beneficiadas.',
    intervencao: 'Canalização, bacias de detenção e urbanização de margens.',
  },
  {
    id: 'av-recife',
    lat: -8.1066,
    lng: -34.9296,
    label: 'Av. Recife / Ipsep',
    detail: 'Eixo estrutural na planície do Rio Tejipió, sujeito a refluxo de maré.',
    category: 'Ponto crítico',
    bacia: 'Tejipió',
    situacao: 'Ponto recorrente em boletins da CTTU durante chuvas intensas.',
    intervencao: 'Macrodrenagem do Tejipió e parques alagáveis do ProMorar/BID.',
  },
  {
    id: 'dois-rios',
    lat: -8.1281,
    lng: -34.9435,
    label: 'Av. Dois Rios / Ibura',
    detail: 'Recebe escoamento rápido dos morros sobre planície baixa.',
    category: 'Ponto crítico',
    bacia: 'Tejipió',
    situacao: "Registro frequente de lâmina d'água em alertas da CTTU.",
    intervencao: 'Escadarias drenantes nos morros e bacias de retenção no sopé.',
  },
  {
    id: 'abdias-forte',
    lat: -8.0674,
    lng: -34.9248,
    label: 'Av. Abdias de Carvalho x Av. do Forte',
    detail: 'Gargalo clássico entre as bacias do Capibaribe e do Jiquiá.',
    category: 'Ponto crítico',
    bacia: 'Jiquiá',
    situacao: 'Um dos cruzamentos mais citados nos alertas viários em dias de chuva.',
    intervencao: 'Praças de água a montante e ampliação de galerias rumo ao Rio Jiquiá.',
  },
  {
    id: 'agamenon',
    lat: -8.0488,
    lng: -34.8969,
    label: 'Av. Agamenon Magalhães (Canal Derby–Tacaruna)',
    detail: 'Canal central sob influência direta da maré do estuário.',
    category: 'Proposta do plano',
    bacia: 'Capibaribe',
    situacao: 'Transbordamento quando chuva intensa coincide com preamar acima de 2,1 m.',
    intervencao: 'Comportas de maré, bombeamento de pico e retenção nos bairros lindeiros.',
  },
  {
    id: 'parque-gracas',
    lat: -8.0472,
    lng: -34.9068,
    label: 'Parque das Graças (Parque Capibaribe)',
    detail: 'Trecho executado da parceria UFPE/INCITI e Prefeitura nas margens do Capibaribe.',
    category: 'Obra oficial em curso',
    bacia: 'Capibaribe',
    situacao: 'Referência local de recuperação ambiental de margens e áreas permeáveis.',
    intervencao: 'Expansão do corredor verde de 30 km ao longo do rio.',
  },
  {
    id: 'parque-caiara',
    lat: -8.0405,
    lng: -34.9334,
    label: 'Parque do Caiara (Jardins Filtrantes)',
    detail: 'Projeto CITinova (MCTI/CETENE/PCR) com fitorremediação e infiltração.',
    category: 'Obra oficial em curso',
    bacia: 'Capibaribe',
    situacao: 'Em operação como solução baseada na natureza para água pluvial e riachos.',
    intervencao: 'Replicação modular em canais tributários do Capibaribe e Jiquiá.',
  },
  {
    id: 'canal-arruda',
    lat: -8.0235,
    lng: -34.8992,
    label: 'Canal do Arruda / Vasco da Gama',
    detail: 'Eixo crítico da Bacia do Beberibe, com alto aporte de sedimentos.',
    category: 'Proposta do plano',
    bacia: 'Beberibe',
    situacao: 'Passa por limpezas periódicas da Emlurb, mas mantém seção restrita.',
    intervencao: 'Alargamento de calha, bacias de detenção e manutenção contínua.',
  },
  {
    id: 'setubal',
    lat: -8.1368,
    lng: -34.9042,
    label: 'Canal de Setúbal / Boa Viagem',
    detail: 'Planície litorânea muito baixa, vulnerável a alagamentos por maré e chuva.',
    category: 'Proposta do plano',
    bacia: 'Litorânea',
    situacao: 'Drenagem por gravidade perde eficiência rapidamente na preamar de sizígia.',
    intervencao: 'Válvulas anti-retorno nas saídas e bombeamento auxiliar para picos.',
  },
  {
    id: 'dois-irmaos',
    lat: -8.0176,
    lng: -34.9462,
    label: 'Dois Irmãos / BR-101 Norte',
    detail: 'Acúmulo na transição entre tabuleiros altos e a planície do Capibaribe.',
    category: 'Ponto crítico',
    bacia: 'Capibaribe',
    situacao: 'Alagamentos recorrentes bloqueiam a ligação viária metropolitana.',
    intervencao: 'Bacias de amortecimento a montante e revisão das travessias sob a BR-101.',
  },
  {
    id: 'bacia-pina',
    lat: -8.0815,
    lng: -34.8832,
    label: 'Bacia do Pina (foz conjunta)',
    detail: 'Exutório comum do Capibaribe, Tejipió, Jiquiá e Jordão sob controle da maré.',
    category: 'Proposta do plano',
    bacia: 'Litorânea',
    situacao: 'Define o nível de base hidráulico que regula o escoamento da Zona Sul e Centro.',
    intervencao: 'Monitoramento telemétrico integrado de maré e vazão em tempo real.',
  },
];

export const REFERENCIAS_INTERNACIONAIS = [
  [
    'Room for the River (Holanda)',
    '2006–2019',
    '€ 2,3 bi (oficial, 34 locais)',
    'Trocar a elevação contínua de diques por recuo de margens, canais de desvio e áreas alagáveis.',
    'Aplicável ao médio e baixo Capibaribe e à calha do Tejipió via parques alagáveis.',
  ],
  [
    'Cloudburst Management Plan (Copenhague)',
    '2012–2032',
    'DKK 11 bi / ~€ 1,5 bi (preços 2015, ~300 projetos)',
    'Combinar drenagem subterrânea com ruas-canal e parques de superfície gerou economia líquida frente a obras só de tubulação.',
    'Diretriz central para Imbiribeira, Jiquiá e Boa Viagem, onde tubulação isolada não vence a maré.',
  ],
  [
    'Praça de Água Benthemplein (Roterdã)',
    'Inaugurada em 2013',
    '1.700 m³ de retenção em praça urbana',
    'Quadras esportivas e anfiteatro no tempo seco que viram reservatórios visíveis durante chuvas fortes.',
    'Modelo replicável em praças públicas da Zona Norte, Oeste e Sul com custo moderado e uso comunitário.',
  ],
] as const;

export const FONTES: Fonte[] = [
  {
    title: 'Plano Diretor de Drenagem do Recife (PDDR) e Minuta do PMDR',
    site: 'Conselho da Cidade / Prefeitura do Recife',
    date: '2020–2023',
    href: 'https://conselhodacidade.recife.pe.gov.br/sites/default/files/2023-10/Minuta%20decreto%20PMDR%20%282%29.pdf',
  },
  {
    title: 'ProMorar Recife — Visita do BID e obras de macrodrenagem',
    site: 'ProMorar Recife',
    date: 'Nov 2025',
    href: 'https://promorar.recife.pe.gov.br/representante-do-bid-visita-obras-do-promorar-recife/',
  },
  {
    title: 'Cinco reservatórios sob pavimento na Imbiribeira e válvulas flex',
    site: 'ProMorar Recife',
    date: 'Jan 2026',
    href: 'https://promorar.recife.pe.gov.br/recife-inicia-construcao-de-mais-cinco-reservatorios-sob-pavimento-na-imbiribeira/',
  },
  {
    title: 'Autorização de obras nos canais da Mauricéia e Sanbra (Novo PAC)',
    site: 'Ministério das Cidades',
    date: 'Jun 2026',
    href: 'https://www.gov.br/cidades/pt-br/assuntos/noticias-1/noticia-mcid-n-2243',
  },
  {
    title: 'Plano Estadual de Recursos Hídricos (PERH-PE) — Barragens do Capibaribe',
    site: 'APAC',
    date: '2025',
    href: 'https://www.apac.pe.gov.br/images/media/1569522441_PERHPE_volume2.pdf',
  },
  {
    title: 'Níveis de maré 2026 (Marinha/DHN) e médias pluviométricas INMET — Porto do Recife',
    site: 'SeaChios / DHN / INMET',
    date: '2026',
    href: 'https://www.seachiosbrazil.com/pt/coverage/recife',
  },
  {
    title: 'Jardins Filtrantes do CITinova no Parque do Caiara',
    site: 'CETENE / MCTI',
    date: 'Fev 2025',
    href: 'https://www.gov.br/cetene/pt-br/assuntos/noticias/jardins-filtrantes-a-revolucao-verde-do-citinova-na-despoluicao-do-capibaribe-1',
  },
  {
    title: 'Parque das Graças — Projeto Parque Capibaribe (UFPE e Prefeitura)',
    site: 'UFPE',
    date: '2021',
    href: 'https://www.ufpe.br/cac/destaques/-/asset_publisher/5oMn4ZTTDJpm/content/parque-das-gracas-tem-projeto-em-parceria-entre-prefeitura-do-recife-e-ufpe/40615',
  },
  {
    title: 'Room for the River Programme (2006–2019)',
    site: 'Rijkswaterstaat (Holanda)',
    date: '2023',
    href: 'https://www.rijkswaterstaat.nl/en/projects/iconic-structures/room-for-the-river',
  },
  {
    title: 'The economics of managing heavy rains and stormwater in Copenhagen',
    site: 'Climate-ADAPT / European Environment Agency',
    date: '2022',
    href: 'https://climate-adapt.eea.europa.eu/en/metadata/case-studies/the-economics-of-managing-heavy-rains-and-stormwater-in-copenhagen-2013-the-cloudburst-management-plan',
  },
  {
    title: 'Benthemplein Water Square — Rotterdam',
    site: 'Dutch Water Sector',
    date: '2013',
    href: 'https://www.dutchwatersector.com/news/new-innovative-water-square-combines-leisure-and-storm-water-storage-in-rotterdam-the',
  },
];

export const TABELA_BACIAS = [
  [
    'Tejipió',
    'Av. Mascarenhas de Moraes, Av. Recife, Ipsep, Jardim São Paulo, Av. Dois Rios',
    'Muito alta',
    'Foco principal do ProMorar/BID e do Novo PAC (canais Mauricéia e Sanbra).',
  ],
  [
    'Capibaribe',
    'Av. Agamenon Magalhães, Dois Irmãos/BR-101, margens centrais',
    'Alta no baixo curso',
    'Barragens a montante + Parque Capibaribe (UFPE/PCR) e Jardins Filtrantes.',
  ],
  [
    'Beberibe',
    'Canal do Arruda, Vasco da Gama, Campo Grande, Peixinhos',
    'Alta na foz',
    'Limpeza periódica pela Emlurb; demanda ampliação estrutural de calha.',
  ],
  [
    'Jiquiá',
    'Av. Abdias de Carvalho x Av. do Forte, Afogados, Bongi',
    'Alta no estuário',
    'Sem programa dedicado equivalente ao Tejipió; alta impermeabilização.',
  ],
  [
    'Litorânea',
    'Canal de Setúbal, Boa Viagem, Pina, Brasília Teimosa',
    'Direta',
    'Planície muito baixa; exige controle de refluxo e drenagem forçada em picos.',
  ],
] as const;

export const CHUVAS: { id: NivelChuva; label: string; texto: string }[] = [
  { id: 'moderada', label: 'Chuva 35 mm/24h', texto: '35 mm em 24h' },
  { id: 'forte', label: 'Chuva 80 mm/24h', texto: '80 mm em 24h' },
  { id: 'extrema', label: 'Chuva 150 mm/24h', texto: '150 mm em 24h' },
];

export const MARES: { id: NivelMare; label: string; texto: string }[] = [
  { id: 'baixa', label: 'Baixa-mar 0,50 m', texto: '0,50 m (baixa-mar média)' },
  { id: 'media', label: 'Média 1,28 m', texto: '1,28 m (nível médio)' },
  { id: 'preamar', label: 'Preamar 2,08 m', texto: '2,08 m (preamar média)' },
  { id: 'sizigia', label: 'Sizígia 2,59 m', texto: '2,59 m (maior preamar 2026)' },
];
