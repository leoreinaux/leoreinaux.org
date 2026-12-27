import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { FONTES, PONTOS_MAPA, PORTFOLIO } from '../data/enchentes-recife.ts';
import {
  barrasPorBacia,
  calcularCenario,
  composicaoPorHorizonte,
  filtrarPontos,
  filtrarPortfolio,
  formatBRLMi,
  inventarioDoEstudo,
  projetarMapa,
  resumoPortfolio,
  totalOficialPortfolio,
} from './enchentes.ts';

describe('estudo de enchentes', () => {
  it('preserva o inventário verificado', () => {
    assert.deepEqual(inventarioDoEstudo(), {
      obras: 12,
      oficiais: 4,
      pontos: 12,
      fontes: 11,
      capacidadeBarragens: 640.4,
      totalOficial: 1011.3,
    });
    assert.equal(FONTES.length, 11);
    assert.equal(PONTOS_MAPA.length, 12);
    assert.equal(PORTFOLIO.filter((o) => o.origem === 'Oficial publicado').length, 4);
  });

  it('formata custos em milhões e bilhões', () => {
    assert.equal(formatBRLMi(14.3), 'R$ 14,3 mi');
    assert.equal(formatBRLMi(totalOficialPortfolio()), 'R$ 1,01 bi');
  });

  it('separa custo oficial e ordem de grandeza no recorte filtrado', () => {
    const soTejipio = filtrarPortfolio({
      bacia: 'Tejipió',
      horizonte: 'Todos',
      tipo: 'Todos',
      origem: 'Todas',
    });
    const resumo = resumoPortfolio(soTejipio);
    assert.equal(resumo.qtd, 5);
    assert.equal(Number(resumo.oficial.toFixed(1)), 1011.3);
    assert.equal(Number(resumo.estimado.toFixed(1)), 410.0);

    const soOficial = filtrarPortfolio({
      bacia: 'Todas',
      horizonte: 'Todos',
      tipo: 'Todos',
      origem: 'Oficial publicado',
    });
    assert.equal(soOficial.length, 4);
    assert.ok(soOficial.every((o) => o.origem === 'Oficial publicado'));
  });

  it('recalcula os gráficos a partir do recorte filtrado', () => {
    const curto = filtrarPortfolio({
      bacia: 'Todas',
      horizonte: 'Curto (1–2 anos)',
      tipo: 'Todos',
      origem: 'Todas',
    });
    const barras = barrasPorBacia(curto);
    assert.ok(barras.every((b) => curto.some((o) => o.bacia === b.label)));
    const horizontes = composicaoPorHorizonte(curto);
    assert.equal(horizontes.find((h) => h.label === 'Curto (1–2 anos)')?.total, resumoPortfolio(curto).total);
    assert.equal(horizontes.find((h) => h.label === 'Médio (3–5 anos)')?.total, 0);
  });

  it('trata o simulador como indicador conceitual, com redução quando o plano entra', () => {
    const livre = calcularCenario('moderada', 'baixa', false);
    assert.equal(livre.statusLabel, 'Escoamento livre');
    assert.equal(livre.tom, 'ok');

    const critico = calcularCenario('extrema', 'sizigia', false);
    assert.equal(critico.risco, 6);
    assert.equal(critico.statusLabel, 'Colapso generalizado de drenagem');

    const comPlano = calcularCenario('extrema', 'sizigia', true);
    assert.equal(comPlano.risco, 4);
    assert.equal(comPlano.statusLabel, 'Barramento severo em pontos baixos');
    assert.match(critico.chuvaTexto, /150 mm/);
    assert.match(critico.mareTexto, /2,59 m/);
  });

  it('filtra os pontos do mapa e projeta todos dentro da área desenhada', () => {
    assert.equal(filtrarPontos('Ponto crítico').length, 4);
    assert.equal(filtrarPontos('Obra oficial em curso').length, 4);
    assert.equal(filtrarPontos('Proposta do plano').length, 4);

    const mapa = projetarMapa();
    assert.equal(mapa.pontos.length, 12);
    for (const p of mapa.pontos) {
      assert.ok(p.x >= 0 && p.x <= mapa.largura, p.id);
      assert.ok(p.y >= 0 && p.y <= mapa.altura, p.id);
    }
    assert.match(mapa.recife, /^M/);
  });
});
