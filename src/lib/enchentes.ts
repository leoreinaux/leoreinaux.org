/**
 * Lógica do estudo de enchentes: formatação, simulador conceitual, filtros do portfólio e projeção do mapa.
 * Sem dependência do Astro, para rodar também nos testes (`npm test`).
 */
import {
  BARRAGENS_CAPIBARIBE,
  FONTES,
  PONTOS_MAPA,
  PORTFOLIO,
  type CategoriaPonto,
  type Obra,
  type PontoMapa,
} from '../data/enchentes-recife.ts';
import { MALHA_RECIFE, MALHA_VIZINHOS, type Anel } from '../data/recife-malha.ts';
import {
  barrasPorBacia,
  calcularCenario,
  composicaoPorHorizonte,
  formatBRLMi,
  resumoPortfolio,
  type Cenario,
  type FiltroPortfolio,
} from './enchentes-calculo.ts';

export {
  barrasPorBacia,
  calcularCenario,
  composicaoPorHorizonte,
  formatBRLMi,
  resumoPortfolio,
  type Cenario,
  type FiltroPortfolio,
};

export function capacidadeBarragens(): number {
  return BARRAGENS_CAPIBARIBE.reduce((acc, b) => acc + b.value, 0);
}

export function totalOficialPortfolio(obras: readonly Obra[] = PORTFOLIO): number {
  return obras.filter((o) => o.origem === 'Oficial publicado').reduce((acc, o) => acc + o.custoMi, 0);
}

export function filtrarPortfolio(filtro: FiltroPortfolio, obras: readonly Obra[] = PORTFOLIO): Obra[] {
  return obras.filter((o) => {
    if (filtro.bacia !== 'Todas' && o.bacia !== filtro.bacia) return false;
    if (filtro.horizonte !== 'Todos' && o.horizonte !== filtro.horizonte) return false;
    if (filtro.tipo !== 'Todos' && o.tipo !== filtro.tipo) return false;
    if (filtro.origem !== 'Todas' && o.origem !== filtro.origem) return false;
    return true;
  });
}

export function filtrarPontos(categoria: CategoriaPonto | 'Todos', pontos: readonly PontoMapa[] = PONTOS_MAPA): PontoMapa[] {
  return categoria === 'Todos' ? [...pontos] : pontos.filter((p) => p.category === categoria);
}

export interface CaixaMapa {
  minLng: number;
  maxLng: number;
  minLat: number;
  maxLat: number;
}

export interface MapaProjetado {
  largura: number;
  altura: number;
  recife: string;
  vizinhos: { nome: string; d: string }[];
  pontos: { id: string; x: number; y: number }[];
}

export function caixaDoMapa(aneis: readonly Anel[] = [MALHA_RECIFE], folga = 0.018): CaixaMapa {
  let minLng = Infinity;
  let maxLng = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const anel of aneis) {
    for (const [lng, lat] of anel) {
      minLng = Math.min(minLng, lng);
      maxLng = Math.max(maxLng, lng);
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
    }
  }
  return { minLng: minLng - folga, maxLng: maxLng + folga, minLat: minLat - folga, maxLat: maxLat + folga };
}

/** Projeção equiretangular local, com correção do cosseno da latitude média. */
export function projetarMapa(largura = 640, altura = 720): MapaProjetado {
  const caixa = caixaDoMapa();
  const meioLat = ((caixa.minLat + caixa.maxLat) / 2) * (Math.PI / 180);
  const kx = Math.cos(meioLat);
  const spanX = (caixa.maxLng - caixa.minLng) * kx;
  const spanY = caixa.maxLat - caixa.minLat;
  const escala = Math.min(largura / spanX, altura / spanY);
  const usadoX = spanX * escala;
  const usadoY = spanY * escala;
  const ox = (largura - usadoX) / 2;
  const oy = (altura - usadoY) / 2;

  const xy = (lng: number, lat: number) => ({
    x: ox + (lng - caixa.minLng) * kx * escala,
    y: oy + (caixa.maxLat - lat) * escala,
  });

  const caminho = (anel: Anel) =>
    anel
      .map(([lng, lat], i) => {
        const p = xy(lng, lat);
        return `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      })
      .join(' ') + ' Z';

  return {
    largura,
    altura,
    recife: caminho(MALHA_RECIFE),
    vizinhos: MALHA_VIZINHOS.map((v) => ({ nome: v.nome, d: caminho(v.anel) })),
    pontos: PONTOS_MAPA.map((p) => {
      const pos = xy(p.lng, p.lat);
      return { id: p.id, x: pos.x, y: pos.y };
    }),
  };
}

export function pontoPorId(id: string): PontoMapa | undefined {
  return PONTOS_MAPA.find((p) => p.id === id);
}

/** Confere o recorte mínimo do estudo, para o teste falhar se algum dado verificado sumir. */
export function inventarioDoEstudo() {
  return {
    obras: PORTFOLIO.length,
    oficiais: PORTFOLIO.filter((o) => o.origem === 'Oficial publicado').length,
    pontos: PONTOS_MAPA.length,
    fontes: FONTES.length,
    capacidadeBarragens: Number(capacidadeBarragens().toFixed(1)),
    totalOficial: Number(totalOficialPortfolio().toFixed(1)),
  };
}
