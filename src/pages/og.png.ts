import type { APIRoute } from 'astro';
import { renderOgPadrao } from '../lib/og';

/** Card social padrão, usado pelas páginas que não são posts. */
export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await renderOgPadrao()), { headers: { 'Content-Type': 'image/png' } });
