/**
 * Worker da Cloudflare. Roda em todo pedido (run_worker_first no wrangler.jsonc) por dois motivos:
 *
 * 1. www.leoreinaux.org responde 301 para o apex (site.url), com o mesmo caminho já canônico, e não
 *    entrega o HTML. O arquivo public/_redirects não filtra por domínio, então o redirect do host
 *    só cabe aqui. Sem isso, o custom domain do www serviria o site inteiro de novo.
 * 2. Os static assets ignoram o cabeçalho Range e sempre devolvem o MP3 inteiro (200). O Safari, o
 *    iPhone e o Apple Podcasts precisam da resposta 206. Só /_astro/*.mp3 passa por esse tratamento:
 *    o Worker busca o arquivo nos assets e devolve o trecho, sem guardar o arquivo inteiro na memória.
 *    O tamanho total, que a resposta dos assets não informa, vem de /audios.json (src/pages/audios.json.ts).
 *
 * Qualquer outro pedido do apex volta direto dos static assets (public/_redirects e html_handling).
 */

import { site } from '../site.config';

/** Stream de tamanho conhecido do runtime dos Workers: faz a resposta sair com Content-Length, e não em pedaços. */
declare class FixedLengthStream extends TransformStream<Uint8Array, Uint8Array> {
  constructor(tamanho: number);
}

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

/** Tamanho de cada MP3, gerado no build (src/pages/audios.json.ts); lido uma vez por instância do Worker. */
let tamanhos: Promise<Record<string, number>> | undefined;

async function tamanhoDe(url: URL, env: Env): Promise<number | undefined> {
  tamanhos ??= env.ASSETS.fetch(new Request(new URL('/audios.json', url))).then((resposta) =>
    resposta.ok ? (resposta.json() as Promise<Record<string, number>>) : {},
  );
  const lista = await tamanhos;
  if (!(url.pathname in lista)) tamanhos = undefined;
  return lista[url.pathname];
}

/** Um único intervalo de bytes: "bytes=0-99", "bytes=100-" ou "bytes=-500". Vários intervalos não são atendidos. */
function intervalo(cabecalho: string, total: number): { inicio: number; fim: number } | 'invalido' | undefined {
  const partes = cabecalho.match(/^bytes=(\d*)-(\d*)$/);
  if (!partes) return undefined;
  const [, a = '', b = ''] = partes;
  if (!a && !b) return undefined;
  let inicio: number;
  let fim: number;
  if (!a) {
    // Os últimos N bytes.
    inicio = Math.max(total - Number(b), 0);
    fim = total - 1;
  } else {
    inicio = Number(a);
    fim = b ? Math.min(Number(b), total - 1) : total - 1;
  }
  return inicio > fim || inicio >= total ? 'invalido' : { inicio, fim };
}

/** Repassa só os bytes de inicio a fim (inclusive) do corpo, à medida que eles chegam. */
function fatiar(corpo: ReadableStream<Uint8Array>, inicio: number, fim: number): ReadableStream<Uint8Array> {
  let posicao = 0;
  return corpo.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(pedaco, saida) {
        const de = Math.max(inicio - posicao, 0);
        const ate = Math.min(fim + 1 - posicao, pedaco.length);
        if (de < ate) saida.enqueue(pedaco.subarray(de, ate));
        posicao += pedaco.length;
        if (posicao > fim) saida.terminate();
      },
    }),
  ).pipeThrough(new FixedLengthStream(fim - inicio + 1));
}

const apex = new URL(site.url);
const hostWww = `www.${apex.hostname}`;

/**
 * Os mesmos cabeçalhos de public/_headers. A resposta 301 nasce aqui, então o arquivo de
 * cabeçalhos dos assets não se aplica; o HSTS precisa sair neste redirect (o domínio está
 * na lista de pré-carregamento, com includeSubDomains).
 */
const CABECALHOS_DE_SEGURANCA: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

/** Barra final (exceto a raiz) e /sitemap.xml, o mesmo que public/_redirects faz no apex. */
function caminhoCanonico(pathname: string): string {
  let caminho = pathname.length > 1 ? pathname.replace(/\/+$/, '') || '/' : pathname;
  if (caminho === '/sitemap.xml') caminho = '/sitemap-index.xml';
  return caminho;
}

/**
 * Nome do host sem porta. Em produção, o cabeçalho Host é o domínio do pedido
 * (www.leoreinaux.org ou o apex). O `wrangler dev` reescreve todo host para o
 * primeiro custom domain, então o 301 do www não aparece no servidor local.
 */
function hostNome(request: Request, url: URL): string {
  const bruto = request.headers.get('host') || url.host;
  return bruto.replace(/:\d+$/, '').replace(/\.$/, '').toLowerCase();
}

/**
 * 301 para o endereço canônico, ou undefined se o pedido já está nele.
 * No www, o destino é sempre https no apex. No apex (e no wrangler dev), só o caminho muda
 * e o host do pedido é mantido, para o teste local não pular para o site publicado.
 */
function urlCanonica(request: Request): string | undefined {
  const url = new URL(request.url);
  const ehWww = hostNome(request, url) === hostWww;
  const caminho = caminhoCanonico(url.pathname);
  if (!ehWww && caminho === url.pathname) return undefined;
  const destino = new URL(caminho + url.search, ehWww ? apex : url);
  if (!ehWww) destino.host = url.host;
  return destino.href;
}

function redirecionar(destino: string): Response {
  const cabecalhos = new Headers(CABECALHOS_DE_SEGURANCA);
  cabecalhos.set('Location', destino);
  return new Response(null, { status: 301, headers: cabecalhos });
}

/** O glob /_astro/*.mp3 do run_worker_first antigo: um arquivo, sem pasta no meio e sem barra no fim. */
function ehMp3(pathname: string): boolean {
  return /^\/_astro\/[^/]+\.mp3$/.test(pathname);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const destino = urlCanonica(request);
    if (destino) return redirecionar(destino);
    if (!ehMp3(url.pathname)) return env.ASSETS.fetch(request);

    const resposta = await env.ASSETS.fetch(request);
    const cabecalhos = new Headers(resposta.headers);
    cabecalhos.set('Accept-Ranges', 'bytes');

    const pedido = request.headers.get('Range');
    // A resposta dos static assets não traz o Content-Length; o tamanho vem da lista do build.
    const total = Number(resposta.headers.get('Content-Length')) || (await tamanhoDe(new URL(request.url), env)) || 0;
    if (resposta.status !== 200 || total <= 0) {
      return new Response(resposta.body, { status: resposta.status, statusText: resposta.statusText, headers: cabecalhos });
    }
    // Arquivo inteiro (ou HEAD): o mesmo conteúdo, agora com o tamanho declarado.
    const inteiro = () => {
      cabecalhos.set('Content-Length', String(total));
      return new Response(resposta.body?.pipeThrough(new FixedLengthStream(total)) ?? null, { status: 200, headers: cabecalhos });
    };
    if (!pedido || !resposta.body) return inteiro();

    const trecho = intervalo(pedido, total);
    if (trecho === 'invalido') {
      await resposta.body.cancel();
      cabecalhos.set('Content-Range', `bytes */${total}`);
      cabecalhos.delete('Content-Length');
      return new Response(null, { status: 416, headers: cabecalhos });
    }
    if (!trecho) return inteiro();

    cabecalhos.set('Content-Range', `bytes ${trecho.inicio}-${trecho.fim}/${total}`);
    cabecalhos.set('Content-Length', String(trecho.fim - trecho.inicio + 1));
    return new Response(fatiar(resposta.body, trecho.inicio, trecho.fim), { status: 206, headers: cabecalhos });
  },
};
