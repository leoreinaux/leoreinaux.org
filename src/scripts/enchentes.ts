/**
 * Interatividade do estudo de enchentes: simulador, mapa e filtros do portfólio.
 * Sem JavaScript, a página continua legível: o cenário inicial, os 12 pontos e a carteira inteira já vêm no HTML.
 * Os dados ficam nos atributos do HTML, para o script não repetir o inventário no download.
 */
import type { Bacia, CategoriaPonto, Horizonte, NivelChuva, NivelMare, Obra, OrigemCusto, TipoIntervencao } from '../data/enchentes-recife';
import {
  barrasPorBacia,
  calcularCenario,
  composicaoPorHorizonte,
  formatBRLMi,
  resumoPortfolio,
  type FiltroPortfolio,
} from '../lib/enchentes-calculo';

const raiz = document.querySelector<HTMLElement>('[data-estudo]');
if (raiz) iniciar(raiz);

function iniciar(estudo: HTMLElement) {
  iniciarSimulador(estudo);
  iniciarMapa(estudo);
  iniciarPortfolio(estudo);
}

function iniciarSimulador(estudo: HTMLElement) {
  const form = estudo.querySelector<HTMLFormElement>('#simulador-form');
  if (!form) return;

  const atualizar = () => {
    const chuva = (form.querySelector<HTMLInputElement>('input[name="chuva"]:checked')?.value ?? 'forte') as NivelChuva;
    const mare = (form.querySelector<HTMLInputElement>('input[name="mare"]:checked')?.value ?? 'sizigia') as NivelMare;
    const comPlano = form.querySelector<HTMLInputElement>('#simulador-plano')?.checked ?? false;
    const cenario = calcularCenario(chuva, mare, comPlano);
    const status = estudo.querySelector<HTMLElement>('#cenario-status');
    if (status) {
      status.textContent = cenario.statusLabel;
      status.dataset.tom = cenario.tom;
    }
    setTexto(estudo, '#cenario-combinacao', `${cenario.chuvaTexto} combinada com maré de ${cenario.mareTexto}`);
    setTexto(estudo, '#cenario-drenagem', cenario.drenagemGravidade);
    setTexto(estudo, '#cenario-resumo', cenario.resumo);
    setTexto(estudo, '#cenario-resposta', cenario.camadaResposta);
  };

  form.addEventListener('change', atualizar);
}

function iniciarMapa(estudo: HTMLElement) {
  const botoesCat = [...estudo.querySelectorAll<HTMLButtonElement>('[data-mapa-cat]')];
  const marcadores = [...estudo.querySelectorAll<HTMLButtonElement>('.marcador')];
  const itensLista = [...estudo.querySelectorAll<HTMLButtonElement>('.ponto-lista')];
  let categoria: CategoriaPonto | 'Todos' = 'Todos';
  let selecionado = 'mascarenhas';

  const pontoDe = (id: string) => itensLista.find((item) => item.dataset.ponto === id);

  const mostrar = (id: string) => {
    const visiveis = itensLista.filter((item) => categoria === 'Todos' || item.dataset.cat === categoria);
    const ponto = visiveis.find((item) => item.dataset.ponto === id) ?? visiveis[0] ?? pontoDe(selecionado);
    if (!ponto) return;
    selecionado = ponto.dataset.ponto ?? selecionado;
    for (const botao of [...marcadores, ...itensLista]) {
      botao.setAttribute('aria-pressed', botao.dataset.ponto === selecionado ? 'true' : 'false');
    }
    setTexto(estudo, '#ponto-nome', ponto.dataset.label ?? '');
    setTexto(estudo, '#ponto-bacia', ponto.dataset.bacia ?? '');
    setTexto(estudo, '#ponto-categoria', ponto.dataset.cat ?? '');
    setTexto(estudo, '#ponto-situacao', ponto.dataset.situacao ?? '');
    setTexto(estudo, '#ponto-intervencao', ponto.dataset.intervencao ?? '');
    setTexto(estudo, '#ponto-detalhe', ponto.dataset.detail ?? '');
    if (window.matchMedia('(max-width: 47.99em)').matches) {
      estudo.querySelector('#ponto-detalhe-caixa')?.scrollIntoView({ block: 'nearest' });
    }
  };

  const aplicarCategoria = () => {
    for (const botao of marcadores) {
      botao.hidden = !(categoria === 'Todos' || botao.dataset.cat === categoria);
    }
    for (const item of itensLista) {
      item.closest('li')?.toggleAttribute('hidden', !(categoria === 'Todos' || item.dataset.cat === categoria));
    }
    for (const botao of botoesCat) {
      botao.setAttribute('aria-pressed', botao.dataset.mapaCat === categoria ? 'true' : 'false');
    }
    mostrar(selecionado);
  };

  for (const botao of botoesCat) {
    botao.addEventListener('click', () => {
      categoria = (botao.dataset.mapaCat ?? 'Todos') as CategoriaPonto | 'Todos';
      aplicarCategoria();
    });
  }
  for (const botao of [...marcadores, ...itensLista]) {
    botao.addEventListener('click', () => mostrar(botao.dataset.ponto ?? selecionado));
  }
}

function iniciarPortfolio(estudo: HTMLElement) {
  const form = estudo.querySelector<HTMLFormElement>('#portfolio-form');
  if (!form) return;
  const linhas = [...estudo.querySelectorAll<HTMLTableRowElement>('[data-obra]')];

  const lerFiltro = (): FiltroPortfolio => ({
    bacia: (form.querySelector<HTMLSelectElement>('#filtro-bacia')?.value ?? 'Todas') as FiltroPortfolio['bacia'],
    horizonte: (form.querySelector<HTMLSelectElement>('#filtro-horizonte')?.value ?? 'Todos') as FiltroPortfolio['horizonte'],
    tipo: (form.querySelector<HTMLSelectElement>('#filtro-tipo')?.value ?? 'Todos') as FiltroPortfolio['tipo'],
    origem: form.querySelector<HTMLInputElement>('#filtro-oficiais')?.checked ? 'Oficial publicado' : 'Todas',
  });

  const obrasDasLinhas = (): Obra[] =>
    linhas.map((linha) => ({
      id: linha.dataset.obra ?? '',
      nome: '',
      bacia: (linha.dataset.bacia ?? 'Tejipió') as Bacia,
      horizonte: (linha.dataset.horizonte ?? 'Curto (1–2 anos)') as Horizonte,
      tipo: (linha.dataset.tipo ?? 'Macrodrenagem') as TipoIntervencao,
      custoMi: Number(linha.dataset.custo ?? 0),
      origem: (linha.dataset.origem ?? 'Oficial publicado') as OrigemCusto,
      notaCusto: '',
      impacto: '',
    }));

  const atualizar = () => {
    const filtro = lerFiltro();
    const todas = obrasDasLinhas();
    const obras = todas.filter((o) => {
      if (filtro.bacia !== 'Todas' && o.bacia !== filtro.bacia) return false;
      if (filtro.horizonte !== 'Todos' && o.horizonte !== filtro.horizonte) return false;
      if (filtro.tipo !== 'Todos' && o.tipo !== filtro.tipo) return false;
      if (filtro.origem !== 'Todas' && o.origem !== filtro.origem) return false;
      return true;
    });
    const ids = new Set(obras.map((o) => o.id));
    for (const linha of linhas) linha.hidden = !ids.has(linha.dataset.obra ?? '');
    const vazio = estudo.querySelector<HTMLElement>('#portfolio-vazio');
    if (vazio) vazio.hidden = obras.length > 0;
    const tabela = estudo.querySelector<HTMLElement>('#portfolio-tabela');
    if (tabela) tabela.hidden = obras.length === 0;

    const resumo = resumoPortfolio(obras);
    setTexto(estudo, '#resumo-qtd', `${resumo.qtd} de ${todas.length}`);
    setTexto(estudo, '#resumo-oficial', formatBRLMi(resumo.oficial));
    setTexto(estudo, '#resumo-estimado', formatBRLMi(resumo.estimado));
    setTexto(estudo, '#resumo-total', formatBRLMi(resumo.total));
    desenharBarras(estudo, obras);
    desenharHorizontes(estudo, obras);
    const status = estudo.querySelector('#portfolio-status');
    if (status) status.textContent = `${resumo.qtd} ${resumo.qtd === 1 ? 'frente' : 'frentes'} neste recorte.`;
  };

  form.addEventListener('change', atualizar);
  form.querySelector('#limpar-filtros')?.addEventListener('click', () => {
    form.reset();
    atualizar();
  });
}

function desenharBarras(estudo: HTMLElement, obras: Obra[]) {
  const lista = estudo.querySelector('#grafico-bacias');
  if (!lista) return;
  const barras = barrasPorBacia(obras);
  const max = Math.max(...barras.map((b) => b.value), 1);
  lista.replaceChildren(
    ...barras.map((barra) => {
      const item = document.createElement('li');
      item.innerHTML = `<span class="barra-rotulo">${barra.label}</span>
        <span class="barra-trilho" aria-hidden="true"><span class="barra-preenchimento" style="inline-size:${((barra.value / max) * 100).toFixed(1)}%"></span></span>
        <span class="barra-valor">${barra.display}</span>
        <span class="barra-meta texto-secundario">${barra.meta}</span>`;
      return item;
    }),
  );
}

function desenharHorizontes(estudo: HTMLElement, obras: Obra[]) {
  const lista = estudo.querySelector('#grafico-horizontes');
  if (!lista) return;
  const faixas = composicaoPorHorizonte(obras);
  const max = Math.max(...faixas.map((f) => f.total), 1);
  lista.replaceChildren(
    ...faixas.map((faixa) => {
      const item = document.createElement('li');
      const oficial = ((faixa.oficial / max) * 100).toFixed(1);
      const estimado = ((faixa.estimado / max) * 100).toFixed(1);
      item.innerHTML = `<span class="barra-rotulo">${faixa.label}</span>
        <span class="barra-trilho empilhada" aria-hidden="true">
          <span class="barra-oficial" style="inline-size:${oficial}%"></span>
          <span class="barra-estimada" style="inline-size:${estimado}%"></span>
        </span>
        <span class="barra-valor">${faixa.display}</span>
        <span class="barra-meta texto-secundario">oficial ${formatBRLMi(faixa.oficial)}, estimado ${formatBRLMi(faixa.estimado)}</span>`;
      return item;
    }),
  );
}

function setTexto(estudo: HTMLElement, seletor: string, texto: string) {
  const el = estudo.querySelector(seletor);
  if (el) el.textContent = texto;
}
