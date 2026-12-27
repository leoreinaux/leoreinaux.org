/**
 * Contas do estudo que também rodam no navegador.
 * Sem o inventário completo, para o script da página ficar pequeno.
 */
import type { Bacia, Horizonte, NivelChuva, NivelMare, Obra, TomCenario } from '../data/enchentes-recife';

const CHUVA_TEXTO: Record<NivelChuva, string> = {
  moderada: '35 mm em 24h',
  forte: '80 mm em 24h',
  extrema: '150 mm em 24h',
};

const MARE_TEXTO: Record<NivelMare, string> = {
  baixa: '0,50 m (baixa-mar média)',
  media: '1,28 m (nível médio)',
  preamar: '2,08 m (preamar média)',
  sizigia: '2,59 m (maior preamar 2026)',
};

export function formatBRLMi(v: number): string {
  if (v >= 1000) {
    return 'R$ ' + (v / 1000).toFixed(2).replace('.', ',') + ' bi';
  }
  return 'R$ ' + v.toFixed(1).replace('.', ',') + ' mi';
}

export interface FiltroPortfolio {
  bacia: Bacia | 'Todas';
  horizonte: Horizonte | 'Todos';
  tipo: Obra['tipo'] | 'Todos';
  origem: Obra['origem'] | 'Todas';
}

export function resumoPortfolio(obras: readonly Obra[]) {
  let oficial = 0;
  let estimado = 0;
  for (const o of obras) {
    if (o.origem === 'Oficial publicado') oficial += o.custoMi;
    else estimado += o.custoMi;
  }
  return { qtd: obras.length, oficial, estimado, total: oficial + estimado };
}

export function barrasPorBacia(obras: readonly Obra[]) {
  const bacias: Bacia[] = ['Tejipió', 'Capibaribe', 'Litorânea', 'Beberibe', 'Jiquiá'];
  return bacias
    .map((b) => {
      const doGrupo = obras.filter((o) => o.bacia === b);
      const soma = doGrupo.reduce((acc, o) => acc + o.custoMi, 0);
      return {
        label: b,
        value: soma,
        display: formatBRLMi(soma),
        meta: doGrupo.length + (doGrupo.length === 1 ? ' frente' : ' frentes'),
      };
    })
    .filter((b) => b.value > 0)
    .sort((a, b) => b.value - a.value);
}

export function composicaoPorHorizonte(obras: readonly Obra[]) {
  const horizontes: Horizonte[] = ['Curto (1–2 anos)', 'Médio (3–5 anos)', 'Longo (6–10 anos)'];
  return horizontes.map((h) => {
    const oficial = obras
      .filter((o) => o.horizonte === h && o.origem === 'Oficial publicado')
      .reduce((acc, o) => acc + o.custoMi, 0);
    const estimado = obras
      .filter((o) => o.horizonte === h && o.origem === 'Ordem de grandeza estimada')
      .reduce((acc, o) => acc + o.custoMi, 0);
    return { label: h, oficial, estimado, total: oficial + estimado, display: formatBRLMi(oficial + estimado) };
  });
}

export interface Cenario {
  risco: number;
  statusLabel: string;
  tom: TomCenario;
  drenagemGravidade: string;
  resumo: string;
  camadaResposta: string;
  mareTexto: string;
  chuvaTexto: string;
}

/** Indicador ilustrativo: soma chuva e maré e, com o plano, reduz dois pontos. Não é modelo hidráulico. */
export function calcularCenario(chuva: NivelChuva, mare: NivelMare, comPlano: boolean): Cenario {
  const chuvaScore = chuva === 'moderada' ? 1 : chuva === 'forte' ? 2 : 3;
  const mareScore = mare === 'baixa' ? 0 : mare === 'media' ? 1 : mare === 'preamar' ? 2 : 3;
  const reducaoPlano = comPlano ? 2 : 0;
  const risco = Math.max(0, chuvaScore + mareScore - reducaoPlano);

  let statusLabel = 'Escoamento livre';
  let tom: TomCenario = 'ok';
  let drenagemGravidade = 'Alta (acima de 85% da capacidade)';
  let resumo =
    'A rede de canais e galerias consegue escoar a chuva por gravidade até a Bacia do Pina sem barramento relevante.';
  let camadaResposta = 'Manutenção preventiva de canais e bocas de lobo.';

  if (risco >= 5) {
    statusLabel = 'Colapso generalizado de drenagem';
    tom = 'critico';
    drenagemGravidade = 'Crítica (abaixo de 25%; refluxo ativo em galerias baixas)';
    resumo =
      'Chuva forte ou extrema combinada com preamar alta bloqueia o escoamento por gravidade nas planícies do Tejipió, Jiquiá, Agamenon e Setúbal.';
    camadaResposta =
      'Só a combinação de parques alagáveis, reservatórios subterrâneos, válvulas anti-retorno e bombeamento de pico reduz a lâmina d\'água.';
  } else if (risco >= 3) {
    statusLabel = 'Barramento severo em pontos baixos';
    tom = 'critico';
    drenagemGravidade = 'Reduzida (30% a 55% nas cotas mais baixas)';
    resumo =
      'Alagamentos significativos em corredores viários baixos como Av. Mascarenhas de Moraes, Av. Recife, Abdias de Carvalho e Av. Agamenon Magalhães.';
    camadaResposta = 'Reservatórios de detenção e válvulas anti-retorno absorvem parte do pico até a maré baixar.';
  } else if (risco >= 2) {
    statusLabel = 'Retenção parcial e pontos isolados';
    tom = 'alerta';
    drenagemGravidade = 'Moderada (60% a 80%)';
    resumo =
      'Acúmulos localizados em depressões viárias e canais assoreados, com escoamento mais lento durante o pico da preamar.';
    camadaResposta = 'Limpeza contínua dos canais, jardins filtrantes e praças de água controlam a maior parte dos transtornos.';
  }

  return {
    risco,
    statusLabel,
    tom,
    drenagemGravidade,
    resumo,
    camadaResposta,
    mareTexto: MARE_TEXTO[mare],
    chuvaTexto: CHUVA_TEXTO[chuva],
  };
}
