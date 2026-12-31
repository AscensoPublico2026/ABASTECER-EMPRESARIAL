import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CatalogoProductos, { categoriasConProductos, type ParametrosCatalogo } from '@/components/sitio/CatalogoProductos'

interface Props {
  params: { categoria: string }
  searchParams: ParametrosCatalogo
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const categoria = (await categoriasConProductos()).find((c) => c.slug === params.categoria)
  if (!categoria) return { title: 'Productos' }
  const busqueda = (searchParams.q ?? '').trim()
  const pagina = Number(searchParams.pagina) || 1
  const base = `/productos/${categoria.slug}`
  return {
    title: `${categoria.nombre} para empresas en Cali`,
    description: `${categoria.descripcion_web ?? categoria.nombre} ${categoria.total_productos} referencias disponibles. Cotiza por WhatsApp con Abastecer Empresarial.`.trim(),
    alternates: { canonical: pagina > 1 && !busqueda ? `${base}?pagina=${pagina}` : base },
    robots: busqueda ? { index: false, follow: true } : { index: true, follow: true },
  }
}

export default async function PaginaCategoriaProductos({ params, searchParams }: Props) {
  const categoria = (await categoriasConProductos()).find((c) => c.slug === params.categoria)
  if (!categoria) notFound()
  return <CatalogoProductos categoria={categoria} parametros={searchParams} />
}
