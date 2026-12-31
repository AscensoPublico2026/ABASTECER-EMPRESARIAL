import type { Metadata } from 'next'
import Link from 'next/link'
import { nombreLegible } from '@/lib/sitio/formato'
import { notFound } from 'next/navigation'
import { ChevronRight, ShieldCheck, Truck, ReceiptText, Info, ArrowRight } from 'lucide-react'
import { obtenerContenidoSitio, obtenerProductoWeb, obtenerReferenciasWeb } from '@/lib/queries/sitio'
import type { ProductoWeb } from '@/types/sitio'
import ListaReferencias from '@/components/sitio/ListaReferencias'
import { imagenProducto, lineaDeProducto, type Linea } from '@/lib/sitio/portafolio'
import { TarjetaPortafolio } from '@/components/sitio/portafolio-ui'
import { especificaciones } from '@/lib/sitio/contenido'
import { SITIO_URL, urlWhatsapp } from '@/lib/sitio/config'
import GaleriaProducto from '@/components/sitio/GaleriaProducto'
import { BloqueAgregarCotizacion } from '@/components/sitio/BotonAgregarCotizacion'
import { IconoWhatsapp } from '@/components/sitio/IconosRedes'
import IconoSitio from '@/components/sitio/IconoSitio'

interface Props {
  params: { slug: string }
}

/**
 * Texto de apoyo cuando el producto no tiene descripción en el ERP: así la
 * ficha nunca queda vacía para el cliente ni para Google.
 */
function descripcionAutomatica(producto: ProductoWeb, linea?: Linea): string {
  const nombre = nombreLegible(producto.nombre)
  const marca = producto.marca ? ` marca ${producto.marca}` : ''
  const lineaTxt = linea ? ` Hace parte de nuestra línea de ${linea.nombre.toLowerCase()}: ${linea.resumen.charAt(0).toLowerCase()}${linea.resumen.slice(1)}` : ''
  return `${nombre}${marca} para empresas, con entrega en Cali y despacho a toda Colombia.${lineaTxt} Lo cotizamos según la cantidad que necesites y te enviamos la cotización formal por WhatsApp o correo.`
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const producto = await obtenerProductoWeb(params.slug)
  if (!producto) return { title: 'Producto no encontrado' }

  const linea = lineaDeProducto(producto.nombre, producto.categoria_slug, producto.categoria_nombre)
  const nombre = nombreLegible(producto.nombre)
  const base = producto.descripcion?.trim() || descripcionAutomatica(producto, linea)
  const descripcion = base.length > 158 ? `${base.slice(0, 155).replace(/\s+\S*$/, '')}…` : base

  return {
    title: `${nombre} en Cali`,
    description: descripcion,
    alternates: { canonical: `/catalogo/${producto.slug}` },
    openGraph: {
      title: `${nombre} | Abastecer Empresarial`,
      description: descripcion,
      url: `${SITIO_URL}/catalogo/${producto.slug}`,
      images: producto.imagen_url ? [{ url: producto.imagen_url }] : undefined,
    },
  }
}

export default async function PaginaProducto({ params }: Props) {
  const producto = await obtenerProductoWeb(params.slug)
  if (!producto) notFound()

  const [contenido, todas] = await Promise.all([obtenerContenidoSitio(), obtenerReferenciasWeb()])
  const linea = lineaDeProducto(producto.nombre, producto.categoria_slug, producto.categoria_nombre)
  const destacados = linea ? linea.sublineas.flatMap((s) => s.productos).filter((p) => !p.foto).slice(0, 4) : []
  const hermanos = linea ? todas.filter((r) => r.linea === linea.slug && r.slug !== producto.slug) : []
  const relacionados = [
    ...hermanos.filter((r) => r.categoria_slug === producto.categoria_slug),
    ...hermanos.filter((r) => r.categoria_slug !== producto.categoria_slug),
  ].slice(0, 12)
  const descripcionTexto = producto.descripcion?.trim() || descripcionAutomatica(producto, linea)

  const fotos = [producto.imagen_url, ...producto.imagenes].filter(
    (f): f is string => typeof f === 'string' && f.trim() !== ''
  )
  const especs = especificaciones(producto.ficha)

  const mensajeWhatsapp = `Hola, quiero cotizar este producto de su página web:\n\n${producto.nombre}${
    producto.codigo ? ` (${producto.codigo})` : ''
  }\n${SITIO_URL}/catalogo/${producto.slug}`

  const url = `${SITIO_URL}/catalogo/${producto.slug}`
  const datosEstructurados = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: nombreLegible(producto.nombre),
      sku: producto.codigo || undefined,
      description: descripcionTexto,
      brand: producto.marca ? { '@type': 'Brand', name: producto.marca } : undefined,
      category: linea?.nombre ?? producto.categoria_nombre ?? undefined,
      image: fotos.length > 0 ? fotos : `${SITIO_URL}/og-abastecer.png`,
      url,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITIO_URL },
        { '@type': 'ListItem', position: 2, name: 'Líneas', item: `${SITIO_URL}/soluciones` },
        ...(linea
          ? [{ '@type': 'ListItem', position: 3, name: linea.nombre, item: `${SITIO_URL}/soluciones/${linea.slug}` }]
          : []),
        { '@type': 'ListItem', position: linea ? 4 : 3, name: nombreLegible(producto.nombre), item: url },
      ],
    },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados) }}
      />

      {/* Ruta de navegacion */}
      <div className="border-b border-marca-100 bg-marca-50/50">
        <nav
          aria-label="Ruta de navegación"
          className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-6 py-4 text-xs text-acero-500 scroll-suave"
        >
          <Link href="/" className="shrink-0 transition hover:text-verde-700">
            Inicio
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <Link href="/soluciones" className="shrink-0 transition hover:text-verde-700">
            Líneas
          </Link>
          {linea ? (
            <>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              <Link href={`/soluciones/${linea.slug}`} className="shrink-0 transition hover:text-verde-700">
                {linea.nombre}
              </Link>
            </>
          ) : null}
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate font-semibold text-marca-900">{nombreLegible(producto.nombre)}</span>
        </nav>
      </div>

      <section className="bg-white py-10 lg:py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-2 lg:gap-14">
          {/* Galeria */}
          <div>
            {fotos.length > 0 || !linea ? (
              <GaleriaProducto imagenes={fotos} nombre={producto.nombre} icono={producto.categoria_icono} />
            ) : (
              <div className="relative flex aspect-square w-full flex-col overflow-hidden rounded-[28px] bg-[#f3f3f3]">
                <div className="flex min-h-0 flex-1 items-end justify-center gap-3 px-6 pt-12">
                  {linea.portada.slice(0, 3).map((img, k) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={img}
                      src={imagenProducto(img)}
                      alt=""
                      className={`w-auto max-w-[31%] object-contain drop-shadow-[0_12px_12px_rgba(13,27,42,0.18)] ${k === 0 ? 'max-h-[78%]' : 'max-h-[58%]'}`}
                    />
                  ))}
                </div>
                <div className="m-4 rounded-2xl bg-white px-5 py-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#16823c]">Línea {linea.numero}</p>
                  <p className="mt-1 font-marca text-[15px] font-bold text-marca-900">{linea.nombre}</p>
                  <p className="mt-0.5 text-[12.5px] text-acero-500">Imagen referencial de la línea. Te confirmamos la referencia exacta en la cotización.</p>
                </div>
              </div>
            )}
          </div>

          {/* Informacion */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {linea ? (
                <Link
                  href={`/soluciones/${linea.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-marca-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-marca-700 transition hover:bg-verde-50 hover:text-verde-700"
                >
                  <IconoSitio nombre={producto.categoria_icono} className="h-3.5 w-3.5" />
                  {linea.nombre}
                </Link>
              ) : null}
              {producto.codigo ? (
                <span className="rounded-full border border-marca-100 px-3 py-1.5 font-mono text-[11px] text-acero-500">
                  {producto.codigo}
                </span>
              ) : null}
            </div>

            {producto.marca ? (
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.14em] text-verde-600">
                {producto.marca}
              </p>
            ) : null}

            <h1 className="mt-2 font-marca text-3xl font-extrabold leading-tight tracking-tight text-marca-900 sm:text-4xl">
              {nombreLegible(producto.nombre)}
            </h1>

            <p className="mt-5 whitespace-pre-line text-[15.5px] leading-relaxed text-acero-600">
              {descripcionTexto}
            </p>

            {/* Nota de precio */}
            <div className="mt-7 flex gap-3 rounded-2xl border border-oro-200 bg-oro-50 p-4">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-oro-600" />
              <div>
                <p className="font-marca text-sm font-bold text-marca-900">
                  Precio según cotización
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-acero-600">
                  Los precios se cotizan según cantidad, especificaciones y condiciones de entrega. Escríbenos y te enviamos la cotización formal.
                </p>
              </div>
            </div>

            {/* Acciones */}
            <div className="mt-6 space-y-3">
              <BloqueAgregarCotizacion
                producto={{
                  id: producto.id,
                  slug: producto.slug,
                  codigo: producto.codigo,
                  nombre: producto.nombre,
                  unidad_medida: producto.unidad_medida,
                }}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <a
                  href={urlWhatsapp(contenido, mensajeWhatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-verde-200 bg-verde-50 px-5 py-3.5 text-sm font-bold text-verde-700 transition hover:bg-verde-100"
                >
                  <IconoWhatsapp className="h-4 w-4" />
                  Cotizar por WhatsApp
                </a>
                <Link
                  href="/cotizacion"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-marca-200 px-5 py-3.5 text-sm font-bold text-marca-900 transition hover:bg-marca-50"
                >
                  Ver mi lista
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Sellos */}
            <ul className="mt-8 grid gap-3 border-t border-marca-100 pt-7 sm:grid-cols-3">
              {[
                { icono: ShieldCheck, texto: 'Asesoría en la referencia' },
                { icono: Truck, texto: 'Entregas programadas' },
                { icono: ReceiptText, texto: 'Cotización formal' },
              ].map(({ icono: Icono, texto: etiqueta }) => (
                <li key={etiqueta} className="flex items-center gap-2.5 text-[13px] text-acero-600">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-marca-50 text-verde-600">
                    <Icono className="h-4 w-4" />
                  </span>
                  {etiqueta}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Ficha tecnica */}
      {especs.length > 0 ? (
        <section className="border-t border-marca-100 bg-marca-50/40 py-14">
          <div className="mx-auto max-w-4xl px-6">
            <h2 className="font-marca text-2xl font-extrabold tracking-tight text-marca-900">
              Especificaciones técnicas
            </h2>
            <div className="mt-6 overflow-hidden rounded-2xl border border-marca-100 bg-white">
              <dl className="divide-y divide-marca-50">
                {especs.map((esp) => (
                  <div key={esp.atributo} className="grid gap-1 px-5 py-4 sm:grid-cols-3 sm:gap-4">
                    <dt className="text-[13px] font-bold uppercase tracking-wide text-acero-500">
                      {esp.atributo}
                    </dt>
                    <dd className="text-[15px] text-marca-900 sm:col-span-2">{esp.valor || '—'}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      ) : null}

      {/* Más referencias reales de la misma línea */}
      {linea && relacionados.length > 0 ? (
        <section className="border-t border-marca-100 bg-marca-50/40 py-14">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-marca text-2xl font-extrabold tracking-tight text-marca-900">
                Otras referencias de {linea.corto}
              </h2>
              {hermanos.length > relacionados.length ? (
                <Link
                  href={producto.categoria_slug ? `/productos/${producto.categoria_slug}` : `/soluciones/${linea.slug}#referencias`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-verde-700 transition hover:gap-2.5"
                >
                  Ver más productos
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : null}
            </div>
            <div className="mt-7">
              <ListaReferencias referencias={relacionados} />
            </div>
          </div>
        </section>
      ) : null}

      {/* Productos de la línea (portafolio) */}
      {linea && destacados.length > 0 ? (
        <section className="border-t border-marca-100 bg-white py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-marca text-2xl font-extrabold tracking-tight text-marca-900">
                Más de la línea {linea.nombre}
              </h2>
              <Link
                href={`/soluciones/${linea.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-verde-700 transition hover:gap-2.5"
              >
                Ver toda la línea
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {destacados.map((p) => (
                <TarjetaPortafolio key={p.imagen} producto={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}
