import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const COLECOES = ['posts', 'tutoriais'] as const;
const DATA = /^\d{4}-\d{2}-\d{2}$/;

/** Lê `chave: AAAA-MM-DD` (com ou sem aspas) no frontmatter, sem depender do astro:content. */
function dataDoFrontmatter(frontmatter: string, chave: string): string | undefined {
  const valor = frontmatter.match(new RegExp(`^${chave}:\\s*['"]?(\\d{4}-\\d{2}-\\d{2})['"]?\\s*$`, 'm'))?.[1];
  return valor && DATA.test(valor) ? valor : undefined;
}

/**
 * Data de modificação de cada post e tutorial para o `lastmod` do sitemap:
 * `updatedDate`, ou `pubDate` quando o texto não foi atualizado. A versão `.md` fica no mapa
 * com a mesma data, para o caso de a URL entrar no sitemap.
 * Meia-noite em UTC, como o JSON-LD, para a data do frontmatter não mudar de dia no fuso do build.
 */
export async function lastmodDosTextos(siteUrl: string): Promise<Map<string, Date>> {
  const mapa = new Map<string, Date>();
  for (const colecao of COLECOES) {
    const base = join(process.cwd(), 'src/content', colecao);
    const pastas = await readdir(base, { withFileTypes: true });
    for (const pasta of pastas) {
      if (!pasta.isDirectory()) continue;
      let markdown: string;
      try {
        markdown = await readFile(join(base, pasta.name, 'index.md'), 'utf8');
      } catch {
        continue;
      }
      const frontmatter = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
      if (!frontmatter) continue;
      const iso = dataDoFrontmatter(frontmatter, 'updatedDate') ?? dataDoFrontmatter(frontmatter, 'pubDate');
      if (!iso) continue;
      const data = new Date(`${iso}T00:00:00.000Z`);
      const caminho = `/${colecao}/${pasta.name}`;
      mapa.set(new URL(caminho, siteUrl).href, data);
      mapa.set(new URL(`${caminho}.md`, siteUrl).href, data);
    }
  }
  return mapa;
}
