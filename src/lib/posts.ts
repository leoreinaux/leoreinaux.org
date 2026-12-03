import { getCollection, type CollectionEntry } from 'astro:content';

/** Coleções de textos publicados no site; cada uma tem a própria URL (/posts/<slug>, /tutoriais/<slug>). */
export type Colecao = 'posts' | 'tutoriais';

/** Um texto de qualquer coleção: post ou tutorial. */
export type Post = CollectionEntry<Colecao>;

const maisNovoPrimeiro = (a: Post, b: Post) => b.data.pubDate.getTime() - a.data.pubDate.getTime();

/**
 * Textos visíveis de uma coleção, do mais novo para o mais antigo.
 * Rascunhos (draft: true) aparecem em `astro dev` e ficam fora do build de produção.
 * INCLUIR_RASCUNHOS=1 os inclui no build, só para o workflow de qualidade testar a página de post.
 */
async function publicados<C extends Colecao>(colecao: C): Promise<CollectionEntry<C>[]> {
  const incluirRascunhos = !import.meta.env.PROD || process.env.INCLUIR_RASCUNHOS === '1';
  const textos: CollectionEntry<C>[] = await getCollection(colecao, ({ data }: Post) => incluirRascunhos || data.draft !== true);
  return textos.sort(maisNovoPrimeiro);
}

/** Posts publicados (a lista "Textos" da home e a newsletter). */
export const getPublishedPosts = () => publicados('posts');

/** Tutoriais publicados (a página /tutoriais). */
export const getPublishedTutoriais = () => publicados('tutoriais');

/** Posts e tutoriais juntos, do mais novo para o mais antigo: feed RSS, llms-full.txt. */
export async function getPublishedTextos(): Promise<Post[]> {
  const [posts, tutoriais] = await Promise.all([getPublishedPosts(), getPublishedTutoriais()]);
  return [...posts, ...tutoriais].sort(maisNovoPrimeiro);
}

export function postUrl(post: Post): string {
  return `/${post.collection}/${post.id}`;
}

/** Quantos temas em comum dois textos têm. */
function temasEmComum(a: Post, b: Post): number {
  const temas = new Set(a.data.tags ?? []);
  return (b.data.tags ?? []).filter((tag) => temas.has(tag)).length;
}

/**
 * Outros textos para linkar no fim da página. Primeiro os que compartilham temas;
 * se nenhum compartilha, os mais novos, para a página não ficar sem link interno.
 */
export function textosRelacionados(atual: Post, todos: Post[], limite = 3): Post[] {
  const outros = todos.filter((texto) => texto.collection !== atual.collection || texto.id !== atual.id);
  const comTema = outros.filter((texto) => temasEmComum(atual, texto) > 0);
  const lista = (comTema.length > 0 ? comTema : outros).slice();
  lista.sort(
    (a, b) => temasEmComum(atual, b) - temasEmComum(atual, a) || b.data.pubDate.getTime() - a.data.pubDate.getTime(),
  );
  return lista.slice(0, limite);
}

export function formatDate(date: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}

/** Palavras por minuto de uma leitura atenta em português, na tela. */
const PALAVRAS_POR_MINUTO = 200;

/** Número de palavras do texto do post, sem contar os endereços dos links nem a marcação do Markdown. */
export function contarPalavras(post: Post): number {
  const texto = (post.body ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/https?:\/\/\S+/g, ' ');
  return texto.match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

/** Tempo de leitura estimado, em minutos inteiros (no mínimo 1). */
export function tempoDeLeitura(post: Post): number {
  return Math.max(1, Math.ceil(contarPalavras(post) / PALAVRAS_POR_MINUTO));
}
