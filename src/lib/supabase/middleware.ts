import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config'
import { MODO_SITIO, URL_ERP } from '@/lib/modo-app'
import { esCorreoAutorizado } from '@/lib/auth/acceso'

/**
 * Rutas del SITIO WEB PUBLICO (abastecerempresarial.com).
 * Cualquiera en internet puede verlas sin iniciar sesion.
 * Todo lo demas (el ERP) sigue protegido con login.
 */
const RUTAS_PUBLICAS_EXACTAS = ['/', '/robots.txt', '/sitemap.xml', '/manifest.webmanifest']

const RUTAS_PUBLICAS_PREFIJO = [
  '/catalogo',
  '/productos',
  '/nosotros',
  '/contacto',
  '/cotizacion',
  '/cotizar',
  '/catalogo-pdf',
  '/soluciones',
  '/sectores',
  '/marcas',
  '/lineas',
  '/login',
  '/actualizar-clave',
]

function esRutaPublica(pathname: string): boolean {
  if (RUTAS_PUBLICAS_EXACTAS.includes(pathname)) return true
  return RUTAS_PUBLICAS_PREFIJO.some(
    (ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`)
  )
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({
    request: { headers: request.headers },
  })

  const { pathname } = request.nextUrl

  // ============================================================
  // DESPLIEGUE "SOLO SITIO WEB" (abastecerempresarial.com)
  // Aqui el ERP no existe. Es IMPOSIBLE que mande a /login:
  // no se consulta Supabase ni una sola vez.
  //  - Ruta publica  -> se sirve.
  //  - Ruta del ERP  -> se manda al inicio del sitio.
  // ============================================================
  // Enlaces de "cambiar contrasena": si Supabase los manda a la pagina de
  // inicio (?code=...), se pasan a /actualizar-clave de la plataforma (ERP).
  const enlaceClave = pathname === '/' && request.nextUrl.searchParams.has('code')
  if (MODO_SITIO && (enlaceClave || pathname === '/actualizar-clave')) {
    return NextResponse.redirect(`${URL_ERP}/actualizar-clave${request.nextUrl.search}`)
  }
  if (!MODO_SITIO && enlaceClave) {
    const url = request.nextUrl.clone()
    url.pathname = '/actualizar-clave'
    return NextResponse.redirect(url)
  }

  if (MODO_SITIO) {
    if (esRutaPublica(pathname) && !pathname.startsWith('/login')) {
      return response
    }
    const url = request.nextUrl.clone()
    url.pathname = '/'
    url.search = ''
    return NextResponse.redirect(url)
  }

  // ============================================================
  // EL SITIO WEB PUBLICO SE SIRVE SIN PREGUNTAR NADA.
  // Si la ruta es publica, se devuelve INMEDIATAMENTE sin tocar
  // Supabase, sin revisar cookies, sin nada. Esto evita que un
  // error de conexion a Supabase o una cookie corrupta mande al
  // login a un visitante que solo quiere ver la pagina web.
  // ============================================================
  if (esRutaPublica(pathname)) {
    return response
  }

  // De aqui en adelante son rutas del ERP: necesitan sesion.
  const supabase = createServerClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  if (!user && !pathname.startsWith('/login')) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Solo el correo autorizado puede usar la plataforma (lib/auth/acceso.ts).
  if (user && !esCorreoAutorizado(user.email)) {
    await supabase.auth.signOut()
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.search = '?error=no-autorizado'
    const salida = NextResponse.redirect(url)
    // Borrar las cookies de sesion de Supabase
    request.cookies.getAll().forEach((c) => {
      if (c.name.startsWith('sb-')) salida.cookies.set({ name: c.name, value: '', maxAge: 0, path: '/' })
    })
    return salida
  }

  if (user && pathname.startsWith('/login')) {
    const url = request.nextUrl.clone()
    url.pathname = '/panel'
    return NextResponse.redirect(url)
  }

  return response
}
