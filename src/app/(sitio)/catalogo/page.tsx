import { permanentRedirect } from 'next/navigation'
import { lineaDeCategoria } from '@/lib/sitio/portafolio'

/**
 * El listado del catálogo de referencias ya no se muestra en el sitio: los
 * visitantes navegan por las 12 líneas del portafolio. Las fichas de cada
 * producto (/catalogo/[slug]) siguen publicadas para que Google las encuentre.
 * Esta ruta redirige a la línea correspondiente o al índice de líneas.
 */
export default function PaginaCatalogo({ searchParams }: { searchParams: { linea?: string; q?: string } }) {
  const linea = lineaDeCategoria(searchParams.linea)
  permanentRedirect(linea ? `/soluciones/${linea.slug}` : '/soluciones')
}
