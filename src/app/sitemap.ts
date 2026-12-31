import type { MetadataRoute } from 'next'
import { obtenerLineasWeb, obtenerSlugsCatalogo } from '@/lib/queries/sitio'
import { SITIO_URL } from '@/lib/sitio/config'
import { LINEAS } from '@/lib/sitio/portafolio'

export const revalidate = 3600

/** Mapa del sitio para Google. Se arma solo con lo que este publicado. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const ahora = new Date()

  const fijas: MetadataRoute.Sitemap = [
    { url: `${SITIO_URL}/`, lastModified: ahora, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITIO_URL}/soluciones`, lastModified: ahora, changeFrequency: 'monthly', priority: 0.9 },
    ...LINEAS.map((l) => ({
      url: `${SITIO_URL}/soluciones/${l.slug}`,
      lastModified: ahora,
      changeFrequency: 'monthly' as const,
      priority: 0.85,
    })),
    { url: `${SITIO_URL}/sectores`, lastModified: ahora, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITIO_URL}/nosotros`, lastModified: ahora, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITIO_URL}/contacto`, lastModified: ahora, changeFrequency: 'monthly', priority: 0.8 },
  ]

  const [productos, categorias] = await Promise.all([obtenerSlugsCatalogo(), obtenerLineasWeb(true)])

  const deCategorias: MetadataRoute.Sitemap = [
    { url: `${SITIO_URL}/productos`, lastModified: ahora, changeFrequency: 'weekly', priority: 0.9 },
    ...categorias.map((c) => ({
      url: `${SITIO_URL}/productos/${c.slug}`,
      lastModified: ahora,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ]



  const deProductos: MetadataRoute.Sitemap = productos
    .filter((p) => p.slug)
    .map((p) => ({
      url: `${SITIO_URL}/catalogo/${p.slug}`,
      lastModified: ahora,
      changeFrequency: 'monthly',
      priority: 0.6,
    }))

  return [...fijas, ...deCategorias, ...deProductos]
}
