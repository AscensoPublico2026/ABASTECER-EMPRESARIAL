import { redirect } from 'next/navigation'

/**
 * El listado de productos ahora vive en la pestaña /productos. Esta ruta
 * vieja redirige allá (conservando la búsqueda o la categoría). Las fichas
 * de cada producto siguen en /catalogo/[slug].
 */
export default function PaginaCatalogo({ searchParams }: { searchParams: { linea?: string; q?: string } }) {
  const ruta = searchParams.linea ? `/productos/${encodeURIComponent(searchParams.linea)}` : '/productos'
  redirect(searchParams.q ? `${ruta}?q=${encodeURIComponent(searchParams.q)}` : ruta)
}
