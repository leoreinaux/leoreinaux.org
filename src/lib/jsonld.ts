import { getImage } from 'astro:assets';
import { site } from '../../site.config';
import { authorPhoto, imageUrl } from './images';
import { contarPalavras, postUrl, tempoDeLeitura, type Post } from './posts';
import { audioDoPost } from './audio';
import { miniaturaDoVideo, transcricaoDoPost } from './video';

/**
 * Dados estruturados (schema.org) em JSON-LD.
 * Os nós têm @id fixo para que posts e páginas apontem para o mesmo autor e o mesmo site.
 */

const abs = (path: string) => new URL(path, site.url).href;
const ids = {
  person: abs('/sobre#autor'),
  website: abs('/#site'),
};
/** Data no formato AAAA-MM-DD, como no frontmatter. */
const isoDate = (date: Date) => date.toISOString().slice(0, 10);

export type JsonLdNode = Record<string, unknown>;

export async function personNode(): Promise<JsonLdNode> {
  const photo = authorPhoto();
  return {
    '@type': 'Person',
    '@id': ids.person,
    name: site.author.name,
    jobTitle: site.author.jobTitle,
    description: site.author.bio,
    ...(site.author.worksFor
      ? { worksFor: { '@type': 'Organization', name: site.author.worksFor.name, url: site.author.worksFor.url } }
      : {}),
    url: abs('/sobre'),
    sameAs: site.social.map(({ url }) => url),
    ...(photo ? { image: await imageUrl(photo.src) } : {}),
  };
}

export function websiteNode(): JsonLdNode {
  return {
    '@type': 'WebSite',
    '@id': ids.website,
    name: site.name,
    url: abs('/'),
    description: site.description,
    inLanguage: site.lang,
    author: { '@id': ids.person },
    publisher: { '@id': ids.person },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${abs('/busca')}?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * Página que reúne uma coleção. Em /tutoriais, a lista visível vira ItemList.
 * Em /newsletter a página não enumera os textos, então não há ItemList: o markup acompanha o que está na tela.
 */
export async function collectionPageNodes(pagina: {
  path: string;
  name: string;
  description: string;
  itens?: { name: string; url: string }[];
}): Promise<JsonLdNode[]> {
  const itens = pagina.itens ?? [];
  return [
    {
      '@type': 'CollectionPage',
      '@id': abs(`${pagina.path}#colecao`),
      url: abs(pagina.path),
      name: pagina.name,
      description: pagina.description,
      inLanguage: site.lang,
      isPartOf: { '@id': ids.website },
      author: { '@id': ids.person },
      ...(itens.length > 0
        ? {
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: itens.length,
              itemListElement: itens.map((item, indice) => ({
                '@type': 'ListItem',
                position: indice + 1,
                name: item.name,
                url: abs(item.url),
              })),
            },
          }
        : {}),
    },
    await personNode(),
    websiteNode(),
  ];
}

/** Página Sobre: um ProfilePage cuja entidade principal é o autor. */
export async function profilePageNodes(): Promise<JsonLdNode[]> {
  return [
    { '@type': 'ProfilePage', url: abs('/sobre'), inLanguage: site.lang, mainEntity: { '@id': ids.person }, isPartOf: { '@id': ids.website } },
    await personNode(),
    websiteNode(),
  ];
}

/** Vídeo do post: o mesmo do player, com a transcrição em texto, que buscadores e IAs conseguem ler. */
async function videoNode(post: Post, url: string): Promise<JsonLdNode | undefined> {
  const { video, title, summary, cover } = post.data;
  if (!video) return undefined;
  const remota = await miniaturaDoVideo(video.youtubeId);
  // Sem a miniatura do YouTube, a capa do post faz o papel: o Google exige uma miniatura.
  const miniatura = remota
    ? abs((await getImage({ src: remota, inferSize: true, width: 1280, format: 'webp' })).src)
    : await imageUrl(cover.src, 'jpeg', 1280);
  const transcricao = transcricaoDoPost(post);
  return {
    '@type': 'VideoObject',
    '@id': `${url}#video`,
    name: title,
    description: summary,
    thumbnailUrl: miniatura,
    uploadDate: isoDate(video.uploadDate),
    duration: video.duration,
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtubeId}`,
    url: `https://www.youtube.com/watch?v=${video.youtubeId}`,
    inLanguage: site.lang,
    ...(transcricao ? { transcript: transcricao.texto } : {}),
  };
}

/** Versão em áudio do post: o próprio texto é a transcrição. */
function audioNode(post: Post, url: string): JsonLdNode | undefined {
  const audio = audioDoPost(post);
  if (!audio) return undefined;
  return {
    '@type': 'AudioObject',
    '@id': `${url}#audio`,
    name: post.data.title,
    description: audio.gravacao ? `Leitura de "${post.data.title}" pelo autor.` : `Leitura de "${post.data.title}" com voz sintética.`,
    contentUrl: abs(audio.url),
    encodingFormat: 'audio/mpeg',
    duration: audio.duracao,
    contentSize: `${audio.bytes}`,
    inLanguage: site.lang,
    license: site.contentLicense.url,
  };
}

export async function postNodes(post: Post, ogImage: string): Promise<JsonLdNode[]> {
  const { title, summary, pubDate, updatedDate, cover, tags } = post.data;
  const url = abs(postUrl(post));
  const video = await videoNode(post, url);
  const audio = audioNode(post, url);
  return [
    {
      '@type': 'BlogPosting',
      '@id': `${url}#post`,
      headline: title,
      description: summary,
      url,
      mainEntityOfPage: url,
      datePublished: isoDate(pubDate),
      dateModified: isoDate(updatedDate ?? pubDate),
      inLanguage: site.lang,
      image: [await imageUrl(cover.src), ogImage],
      author: { '@id': ids.person },
      publisher: { '@id': ids.person },
      isPartOf: { '@id': ids.website },
      license: site.contentLicense.url,
      wordCount: contarPalavras(post),
      timeRequired: `PT${tempoDeLeitura(post)}M`,
      ...(tags && tags.length > 0 ? { keywords: tags } : {}),
      ...(video ? { video: { '@id': video['@id'] } } : {}),
      ...(audio ? { audio: { '@id': audio['@id'] } } : {}),
    },
    ...(video ? [video] : []),
    ...(audio ? [audio] : []),
    {
      // Os posts são listados na home (Início › post); os tutoriais, em /tutoriais (Início › Tutoriais › tutorial).
      '@type': 'BreadcrumbList',
      itemListElement: [
        { name: 'Início', item: abs('/') },
        ...(post.collection === 'tutoriais' ? [{ name: 'Tutoriais', item: abs('/tutoriais') }] : []),
        { name: title, item: url },
      ].map((item, i) => ({ '@type': 'ListItem', position: i + 1, ...item })),
    },
    await personNode(),
    websiteNode(),
  ];
}

/** Serializa para um <script type="application/ld+json">, sem deixar o texto fechar a tag. */
export function serializeJsonLd(nodes: JsonLdNode[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c');
}
