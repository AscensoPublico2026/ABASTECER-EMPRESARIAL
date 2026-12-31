import type { Metadata } from 'next'
import CatalogoProductos, { type ParametrosCatalogo } from '@/components/sitio/CatalogoProductos'

export async function generateMetadata({ searchParams }: { searchParams: ParametrosCatalogo }): Promise<Metadata> {
  const busqueda = (searchParams.q ?? '').trim()
  const pagina = Number(searchParams.pagina) || 1
  return {
    title: busqueda ? `Resultados para "${busqueda}"` : 'Productos para empresas en Cali',
    description:
      'Todos los productos de Abastecer Empresarial: aseo, cafetería, papelería, EPP, dotación, tecnología, mobiliario y más. Cotiza por WhatsApp con entrega en Cali y despachos a todo Colombia.',
    alternates: { canonical: pagina > 1 && !busqueda ? `/productos?pagina=${pagina}` : '/productos' },
    robots: busqueda ? { index: false, follow: true } : { index: true, follow: true },
  }
}

export default function PaginaProductos({ searchParams }: { searchParams: ParametrosCatalogo }) {
  return <CatalogoProductos parametros={searchParams} />
}
