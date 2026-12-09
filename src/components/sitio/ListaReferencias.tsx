import Link from 'next/link'
import { ArrowUpRight, Package } from 'lucide-react'
import { nombreLegible } from '@/lib/sitio/formato'
import type { ReferenciaWeb } from '@/lib/queries/sitio'

/**
 * Listado compacto de referencias reales del ERP. Cada una enlaza a su ficha,
 * lo que ayuda a que Google encuentre y posicione cada producto.
 */
export default function ListaReferencias({ referencias }: { referencias: ReferenciaWeb[] }) {
  return (
    <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {referencias.map((r) => (
        <li key={r.slug}>
          <Link
            href={`/catalogo/${r.slug}`}
            className="group flex h-full items-center gap-3 rounded-2xl border border-[#e3e6ea] bg-white p-3 pr-4 transition hover:border-marca-900"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f3f3f3]">
              {r.imagen_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.imagen_url} alt={nombreLegible(r.nombre)} loading="lazy" className="h-full w-full object-contain p-1" />
              ) : (
                <Package className="h-5 w-5 text-acero-400" />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-semibold leading-snug text-marca-900">
                {nombreLegible(r.nombre)}
              </span>
              {r.marca ? <span className="mt-0.5 block truncate text-[11.5px] text-acero-400">{r.marca}</span> : null}
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-acero-300 transition group-hover:text-[#16823c]" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
