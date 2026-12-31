import Link from 'next/link'
import { ArrowLeft, ArrowRight, PackageSearch } from 'lucide-react'
import { CabeceraPagina } from '@/components/sitio/portafolio-ui'
import { buscarCatalogoWeb, obtenerContenidoSitio, obtenerLineasWeb } from '@/lib/queries/sitio'
import { urlWhatsapp } from '@/lib/sitio/config'
import BuscadorCatalogo from '@/components/sitio/BuscadorCatalogo'
import TarjetaProducto from '@/components/sitio/TarjetaProducto'
import IconoSitio from '@/components/sitio/IconoSitio'
import { IconoWhatsapp } from '@/components/sitio/IconosRedes'
import type { LineaWeb } from '@/types/sitio'

const POR_PAGINA = 24

export interface ParametrosCatalogo {
  q?: string
  pagina?: string
}

/** Categorías con productos publicados, ordenadas */
export async function categoriasConProductos(): Promise<LineaWeb[]> {
  return obtenerLineasWeb(true)
}

/**
 * Pestaña "Productos": todo lo que vende Abastecer, con buscador, categorías
 * y paginación. Cada producto enlaza a su ficha (/catalogo/<slug>).
 */
export default async function CatalogoProductos({
  categoria,
  parametros,
}: {
  categoria?: LineaWeb | null
  parametros: ParametrosCatalogo
}) {
  const busqueda = (parametros.q ?? '').trim()
  const pagina = Math.max(1, Number(parametros.pagina) || 1)
  const rutaBase = categoria ? `/productos/${categoria.slug}` : '/productos'

  const [contenido, categorias, resultado] = await Promise.all([
    obtenerContenidoSitio(),
    categoriasConProductos(),
    buscarCatalogoWeb({ busqueda, linea: categoria?.slug ?? '', pagina, porPagina: POR_PAGINA }),
  ])

  const { productos, total } = resultado
  const totalGeneral = categorias.reduce((n, c) => n + c.total_productos, 0)
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA))

  const url = (cambios: { q?: string; pagina?: number; ruta?: string }) => {
    const params = new URLSearchParams()
    const q = 'q' in cambios ? cambios.q : busqueda
    const p = 'pagina' in cambios ? cambios.pagina : pagina
    if (q) params.set('q', q)
    if (p && p > 1) params.set('pagina', String(p))
    const consulta = params.toString()
    const ruta = cambios.ruta ?? rutaBase
    return consulta ? `${ruta}?${consulta}` : ruta
  }

  // Páginas visibles en la paginación: primera, última y vecinas
  const paginas = Array.from(new Set([1, pagina - 2, pagina - 1, pagina, pagina + 1, pagina + 2, totalPaginas]))
    .filter((n) => n >= 1 && n <= totalPaginas)
    .sort((a, b) => a - b)

  return (
    <>
      <CabeceraPagina
        migas={[
          { nombre: 'Inicio', href: '/' },
          { nombre: 'Productos', href: categoria ? '/productos' : undefined },
          ...(categoria ? [{ nombre: categoria.nombre }] : []),
        ]}
        antetitulo={categoria ? 'Productos' : `${totalGeneral > 0 ? totalGeneral.toLocaleString('es-CO') : 'Todos los'} productos`}
        titulo={categoria ? categoria.nombre : 'Todo lo que tu empresa necesita, en un solo proveedor'}
        texto={
          categoria?.descripcion_web ??
          'Aseo, cafetería, papelería, EPP, dotación, tecnología, mobiliario y mucho más. Busca la referencia, agrégala a tu lista y te enviamos la cotización. Si no la encuentras, escríbenos: la conseguimos.'
        }
      />

      {/* Buscador + categorías */}
      <section className="border-b border-marca-100 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-5 sm:px-6">
          <BuscadorCatalogo valorInicial={busqueda} ruta={rutaBase} />

          {categorias.length > 0 ? (
            <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 scroll-suave" aria-label="Categorías de productos">
              <Link
                href={url({ ruta: '/productos', pagina: 1 })}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
                  !categoria
                    ? 'border-marca-900 bg-marca-900 text-white'
                    : 'border-marca-100 bg-white text-acero-600 hover:border-marca-900 hover:text-marca-900'
                }`}
              >
                Todos
              </Link>
              {categorias.map((c) => {
                const activa = categoria?.slug === c.slug
                return (
                  <Link
                    key={c.id}
                    href={url({ ruta: `/productos/${c.slug}`, pagina: 1 })}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition ${
                      activa
                        ? 'border-[#16823c] bg-[#16823c] text-white'
                        : 'border-marca-100 bg-white text-acero-600 hover:border-marca-900 hover:text-marca-900'
                    }`}
                  >
                    <IconoSitio nombre={c.icono} className="h-3.5 w-3.5" />
                    {c.nombre}
                    <span className={activa ? 'text-white/70' : 'text-acero-400'}>({c.total_productos})</span>
                  </Link>
                )
              })}
            </nav>
          ) : null}
        </div>
      </section>

      {/* Resultados */}
      <section className="bg-[#f6f7f8] py-10 lg:py-12">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-acero-500">
              {total === 0 ? (
                'Sin resultados'
              ) : (
                <>
                  <strong className="font-bold text-marca-900">{total.toLocaleString('es-CO')}</strong>{' '}
                  {total === 1 ? 'producto' : 'productos'}
                  {busqueda ? (
                    <>
                      {' '}para <strong className="font-bold text-marca-900">“{busqueda}”</strong>
                    </>
                  ) : null}
                  {totalPaginas > 1 ? ` · página ${pagina} de ${totalPaginas}` : ''}
                </>
              )}
            </p>
            {busqueda ? (
              <Link href={rutaBase} className="text-xs font-bold text-[#16823c] hover:underline">
                Limpiar búsqueda
              </Link>
            ) : null}
          </div>

          {productos.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-marca-200 bg-white p-10 text-center sm:p-12">
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-marca-50">
                <PackageSearch className="h-8 w-8 text-marca-300" />
              </div>
              <h2 className="font-marca text-xl font-bold text-marca-900">No lo vemos publicado, pero lo conseguimos</h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-acero-500">
                Trabajamos con los principales proveedores del país. Escríbenos qué necesitas y te cotizamos la referencia exacta.
              </p>
              <a
                href={urlWhatsapp(
                  contenido,
                  busqueda
                    ? `Hola, busqué "${busqueda}" en su página web y no lo encontré. ¿Me pueden cotizar esta referencia?`
                    : undefined
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#16823c] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#126b31]"
              >
                <IconoWhatsapp className="h-4 w-4" />
                Pedir por WhatsApp
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {productos.map((producto, i) => (
                <TarjetaProducto key={producto.id} producto={producto} prioritaria={i < 4} />
              ))}
            </div>
          )}

          {/* Paginación */}
          {totalPaginas > 1 ? (
            <nav className="mt-12 flex flex-wrap items-center justify-center gap-2" aria-label="Paginación de productos">
              {pagina > 1 ? (
                <Link
                  href={url({ pagina: pagina - 1 })}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-marca-200 bg-white px-4 py-2.5 text-sm font-bold text-marca-900 transition hover:bg-marca-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">Anterior</span>
                </Link>
              ) : null}
              {paginas.map((n, k) => (
                <span key={n} className="flex items-center gap-2">
                  {k > 0 && n - paginas[k - 1] > 1 ? <span className="text-acero-400">…</span> : null}
                  {n === pagina ? (
                    <span className="rounded-xl bg-marca-900 px-4 py-2.5 text-sm font-bold text-white">{n}</span>
                  ) : (
                    <Link
                      href={url({ pagina: n })}
                      className="rounded-xl border border-marca-200 bg-white px-4 py-2.5 text-sm font-bold text-marca-900 transition hover:bg-marca-50"
                    >
                      {n}
                    </Link>
                  )}
                </span>
              ))}
              {pagina < totalPaginas ? (
                <Link
                  href={url({ pagina: pagina + 1 })}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-marca-200 bg-white px-4 py-2.5 text-sm font-bold text-marca-900 transition hover:bg-marca-50"
                >
                  <span className="hidden sm:inline">Siguiente</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : null}
            </nav>
          ) : null}

          <p className="mx-auto mt-12 max-w-2xl rounded-2xl bg-white px-6 py-5 text-center text-[13px] leading-relaxed text-acero-500">
            Los precios se cotizan según cantidad, especificaciones y condiciones de entrega. Agrega los productos a tu lista y te enviamos la cotización formal.
          </p>
        </div>
      </section>
    </>
  )
}
