import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { crc32, deflateSync } from 'node:zlib';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { site } from '../../site.config';

/** Tamanho recomendado para Open Graph e cards do LinkedIn, WhatsApp e X. */
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/** Cores do tema claro, copiadas de src/styles/tokens.css (o Satori não lê variáveis CSS). */
const colors = {
  bg: '#faf8f3',
  text: '#1c1b19',
  muted: '#4f4b44',
  accent: '#1d4f7d',
  line: '#d6cfc2',
  dot: '#d4cdc0',
};

/** Grade de pontos decorativa (5 colunas × 7 linhas), no mesmo ritmo das capas dos posts. */
const GRADE_PONTOS: readonly (readonly ('p' | 'm' | 'g' | 'd')[])[] = [
  ['m', 'g', 'p', 'g', 'm'],
  ['p', 'g', 'p', 'g', 'd'],
  ['p', 'm', 'g', 'p', 'm'],
  ['g', 'm', 'p', 'm', 'p'],
  ['p', 'p', 'd', 'g', 'p'],
  ['g', 'm', 'g', 'p', 'm'],
  ['d', 'g', 'p', 'm', 'p'],
];

const TAMANHO_PONTO = { p: 6, m: 10, g: 13, d: 14 } as const;

/**
 * Source Sans 3 em woff estático: o Satori não lê woff2 nem fontes variáveis.
 * Os arquivos vêm do mesmo pacote do Fontsource e só são usados no build.
 */
const fontDir = join(process.cwd(), 'src/assets/fonts/source-sans-3');
const fonts = Promise.all(
  ([400, 700] as const).map(async (weight) => ({
    name: 'Source Sans 3',
    weight,
    style: 'normal' as const,
    data: await readFile(join(fontDir, `source-sans-3-latin-${weight}-normal.woff`)),
  })),
);

/** Elemento no formato que o Satori espera, sem precisar de React. */
type Node = { type: string; props: { style: Record<string, unknown>; children: Node | Node[] | string } };
const el = (type: string, style: Record<string, unknown>, children: Node['props']['children']): Node => ({
  type,
  props: { style, children },
});

/** Card social em PNG (RGB, sem canal alfa), no mesmo estilo editorial das capas dos posts. */
export async function renderOgImage(title: string, subtitle?: string): Promise<Buffer> {
  const fontSize = title.length > 48 ? 56 : title.length > 24 ? 68 : 84;
  const grade = el(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      width: 220,
      height: 332,
      marginTop: 8,
    },
    GRADE_PONTOS.map((linha) =>
      el(
        'div',
        { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
        linha.map((tipo) => {
          const diametro = TAMANHO_PONTO[tipo];
          return el(
            'div',
            { display: 'flex', alignItems: 'center', justifyContent: 'center', width: 16, height: 16 },
            el(
              'div',
              {
                display: 'flex',
                width: diametro,
                height: diametro,
                borderRadius: 9999,
                backgroundColor: tipo === 'd' ? colors.accent : colors.dot,
              },
              '',
            ),
          );
        }),
      ),
    ),
  );

  const colunaTexto = [
    el('div', { display: 'flex', width: 72, height: 7, backgroundColor: colors.accent, marginBottom: 32 }, ''),
    el(
      'div',
      {
        display: 'flex',
        fontSize,
        fontWeight: 700,
        lineHeight: 1.08,
        letterSpacing: -1.5,
        color: colors.text,
      },
      title,
    ),
    ...(subtitle
      ? [
          el(
            'div',
            {
              display: 'flex',
              marginTop: 26,
              fontSize: 30,
              fontWeight: 400,
              lineHeight: 1.42,
              color: colors.muted,
            },
            subtitle,
          ),
        ]
      : []),
  ];

  const card = el(
    'div',
    {
      // O Satori soma o padding à largura se não for border-box.
      boxSizing: 'border-box',
      width: OG_WIDTH,
      height: OG_HEIGHT,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '72px 88px 56px',
      backgroundColor: colors.bg,
      fontFamily: 'Source Sans 3',
    },
    [
      el('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }, [
        el('div', { display: 'flex', flexDirection: 'column', width: 740 }, colunaTexto),
        grade,
      ]),
      el(
        'div',
        {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          borderTop: `1px solid ${colors.line}`,
          paddingTop: 24,
          fontSize: 28,
        },
        title === site.author.name
          ? [el('div', { display: 'flex', fontWeight: 400, color: colors.text }, new URL(site.url).host)]
          : [
              el('div', { display: 'flex', fontWeight: 700, color: colors.text }, site.author.name),
              el('div', { display: 'flex', fontWeight: 400, color: colors.muted }, new URL(site.url).host),
            ],
      ),
    ],
  );
  const svg = await satori(card as Parameters<typeof satori>[0], { width: OG_WIDTH, height: OG_HEIGHT, fonts: await fonts });
  const imagem = new Resvg(svg).render();
  return pngSemTransparencia(imagem.pixels, imagem.width, imagem.height);
}

export const OG_SUBTITLE = 'Textos sobre tecnologia, privacidade, redes sociais e o efeito das telas.';

let ogPadraoCache: Promise<Buffer> | undefined;

/** PNG do card social padrão do site, gerado uma única vez por build. */
export function renderOgPadrao(): Promise<Buffer> {
  ogPadraoCache ??= renderOgImage(site.name, OG_SUBTITLE);
  return ogPadraoCache;
}

/** Caminho de /og.png com hash do conteúdo na query string, para invalidar o cache das redes quando o card muda. */
export async function ogPadraoPath(): Promise<string> {
  const hash = createHash('sha256').update(await renderOgPadrao()).digest('hex').slice(0, 8);
  return `/og.png?v=${hash}`;
}

/** Capa do podcast: quadrada, entre 1400 e 3000 px, como pedem o Apple Podcasts e o Spotify. */
export const CAPA_DO_PODCAST = 1400;

/** Capa do podcast em PNG: o nome do autor em destaque, legível mesmo pequena na lista dos apps. */
export async function renderCapaDoPodcast(): Promise<Buffer> {
  const lado = CAPA_DO_PODCAST;
  const capa = el(
    'div',
    {
      boxSizing: 'border-box',
      width: lado,
      height: lado,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '140px 120px 120px',
      backgroundColor: colors.bg,
      borderTop: `40px solid ${colors.accent}`,
      fontFamily: 'Source Sans 3',
    },
    [
      el('div', { display: 'flex', flexDirection: 'column' }, [
        el('div', { display: 'flex', fontSize: 64, fontWeight: 700, color: colors.accent, letterSpacing: 4 }, 'TEXTOS EM ÁUDIO'),
        el('div', { display: 'flex', marginTop: 40, fontSize: 200, fontWeight: 700, lineHeight: 1, color: colors.text }, site.author.name),
      ]),
      el('div', { display: 'flex', fontSize: 72, fontWeight: 700, color: colors.muted }, new URL(site.url).host),
    ],
  );
  const svg = await satori(capa as Parameters<typeof satori>[0], { width: lado, height: lado, fonts: await fonts });
  const imagem = new Resvg(svg).render();
  return pngSemTransparencia(imagem.pixels, imagem.width, imagem.height);
}

/**
 * PNG em RGB, sem o canal de transparência que o resvg sempre grava: o Apple Podcasts pede capa em RGB.
 * A capa não tem nada transparente, então o canal alfa é só descartado.
 */
function pngSemTransparencia(rgba: Buffer, largura: number, altura: number): Buffer {
  const linhas = Buffer.alloc(altura * (1 + largura * 3));
  for (let y = 0; y < altura; y++) {
    const inicio = y * (1 + largura * 3);
    // Cada linha começa com o byte do filtro (0, nenhum).
    for (let x = 0; x < largura; x++) rgba.copy(linhas, inicio + 1 + x * 3, (y * largura + x) * 4, (y * largura + x) * 4 + 3);
  }
  const bloco = (tipo: string, dados: Buffer) => {
    const tamanho = Buffer.alloc(4);
    tamanho.writeUInt32BE(dados.length);
    const corpo = Buffer.concat([Buffer.from(tipo, 'ascii'), dados]);
    const verificacao = Buffer.alloc(4);
    verificacao.writeUInt32BE(crc32(corpo));
    return Buffer.concat([tamanho, corpo, verificacao]);
  };
  const cabecalho = Buffer.alloc(13);
  cabecalho.writeUInt32BE(largura, 0);
  cabecalho.writeUInt32BE(altura, 4);
  // 8 bits por canal, tipo de cor 2 (RGB), compressão, filtro e entrelaçamento padrão.
  cabecalho.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloco('IHDR', cabecalho),
    bloco('IDAT', deflateSync(linhas, { level: 9 })),
    bloco('IEND', Buffer.alloc(0)),
  ]);
}
