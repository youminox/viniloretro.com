import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { SITE_NAME, SITE_URL } from "@/lib/data";

const PAGE_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: `Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de viniloretro.com`,
  description: `Página oficial de titularidad, dirección editorial y contacto directo de viniloretro.com, propiedad de CARLOS EDEN LINGAN BORJA (Charlie Lingan).`,
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: PAGE_URL,
    siteName: SITE_NAME,
    title: `Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de viniloretro.com`,
    description: `Conoce a CARLOS EDEN LINGAN BORJA (Charlie Lingan), propietario y director editorial de viniloretro.com: tocadiscos, cápsulas fonográficas, altavoces activos y cultura del vinilo.`,
  },
};

export default function CarlosEdenLinganBorjaPage() {
  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${PAGE_URL}#profilepage`,
    url: PAGE_URL,
    name: "Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de viniloretro.com",
    inLanguage: "es",
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
    mainEntity: {
      "@type": "Person",
      "@id": `${PAGE_URL}#person`,
      name: "Carlos Eden Lingan Borja",
      alternateName: "Charlie Lingan",
      jobTitle: "Fundador, Propietario Legal y Director Editorial",
      email: "info@charlielingan.com",
      url: "https://charlielingan.com",
      sameAs: ["https://charlielingan.com"],
      knowsAbout: [
        "Tocadiscos de vinilo y tornamesas Hi-Fi",
        "Cápsulas fonográficas y agujas de repuesto",
        "Altavoces activos para audio analógico",
        "Cuidado y conservación de colecciones de discos de vinilo",
        "Emprendimiento digital y desarrollo de marcas",
      ],
    },
  };

  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />

      <main className="min-h-screen bg-[#fdfaf5] pb-20">
        {/* Variante 1: Cabecera Editorial Analógica */}
        <section className="hero border-b border-stone-800 py-14 sm:py-16">
          <div className="hero-aurora" aria-hidden="true" />
          <div className="hero-grid" aria-hidden="true" />
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="mb-6 text-xs text-amber-200/90">
              <Link href="/" className="hover:text-white transition-colors">
                Inicio
              </Link>
              <span className="mx-2 text-stone-500">/</span>
              <span className="text-amber-300 font-semibold">
                Carlos Eden Lingan Borja
              </span>
            </div>

            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <img
                src="/images/charlie-lingan.jpg"
                alt="CARLOS EDEN LINGAN BORJA (Charlie Lingan), propietario de viniloretro.com"
                className="h-28 w-28 sm:h-32 sm:w-32 rounded-2xl object-cover border-2 border-amber-400/80 shadow-lg shrink-0"
              />
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
                  Titularidad Verificada · viniloretro.com
                </span>
                <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  CARLOS EDEN LINGAN BORJA{" "}
                  <span className="text-gradient block sm:inline">
                    (Charlie Lingan)
                  </span>
                </h1>
                <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-stone-300">
                  Fundador, propietario legal y responsable editorial de{" "}
                  <strong className="text-white">viniloretro.com</strong>,
                  publicación en español dedicada a tocadiscos, cápsulas
                  fonográficas, altavoces activos y la conservación de discos de
                  vinilo.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Variante 1: Columna Editorial Estructurada */}
        <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8 space-y-8">
          <Breadcrumbs
            items={[
              { label: "Inicio", href: "/" },
              { label: "Propietario: Carlos Eden Lingan Borja" },
            ]}
          />

          {/* 1. Identidad legal y cumplimiento E-E-A-T */}
          <section className="rounded-3xl border border-stone-200 bg-white p-7 sm:p-9 shadow-sm">
            <span className="eyebrow">Transparencia y Responsabilidad</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#78350f]">
              Titularidad legal y dirección editorial detrás de viniloretro.com
            </h2>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-stone-700">
              <p>
                <strong>viniloretro.com</strong> ({SITE_NAME}) es un medio
                digital independiente cuya propiedad y dirección corresponden a{" "}
                <strong className="text-stone-900">
                  CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
                </strong>
                . Como fundador, titular legal y director editorial, asume de
                forma directa la supervisión de nuestras reseñas técnicas,
                guías de compra y criterios de publicación.
              </p>
              <p>
                Esta identificación pública responde a nuestro compromiso de
                honestidad con los lectores y al cumplimiento estricto de las
                políticas de <strong>Google AdSense</strong>, del{" "}
                <strong>Acuerdo Operativo de Amazon Afiliados</strong> y de las
                directrices <strong>E-E-A-T</strong> (Experiencia, Pericia,
                Autoridad y Confianza) de Google. Cualquier visitante puede
                verificar quién respalda la información de este portal y revisar
                nuestras políticas de transparencia en todo momento.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2.5 border-t border-stone-100 pt-4 text-xs">
              <Link
                href="/aviso-legal/"
                className="rounded-full border border-stone-200 bg-[#fdfaf5] px-3.5 py-1.5 font-semibold text-stone-700 hover:border-amber-500 hover:text-[#78350f] transition-colors"
              >
                Aviso Legal
              </Link>
              <Link
                href="/politica-privacidad/"
                className="rounded-full border border-stone-200 bg-[#fdfaf5] px-3.5 py-1.5 font-semibold text-stone-700 hover:border-amber-500 hover:text-[#78350f] transition-colors"
              >
                Política de Privacidad
              </Link>
              <Link
                href="/politica-de-cookies/"
                className="rounded-full border border-stone-200 bg-[#fdfaf5] px-3.5 py-1.5 font-semibold text-stone-700 hover:border-amber-500 hover:text-[#78350f] transition-colors"
              >
                Política de Cookies
              </Link>
            </div>
          </section>

          {/* 2. Propósito real adaptado al nicho de viniloretro.com */}
          <section className="rounded-3xl border border-stone-200 bg-white p-7 sm:p-9 shadow-sm">
            <span className="eyebrow">Enfoque Analógico y Utilidad Real</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#78350f]">
              Por qué viniloretro.com analiza tocadiscos, cápsulas fonográficas y
              altavoces activos con criterio práctico
            </h2>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-stone-700">
              <p>
                Entrar al mundo del vinilo o renovar un equipo doméstico suele
                generar dudas concretas que rara vez se aclaran en una ficha de
                tienda: si conviene tracción por correa o tracción directa, qué
                fuerza de apoyo evita dañar los surcos de un LP original, cuándo
                sustituir una aguja desgastada o qué altavoces activos se
                emparejan mejor con un preamplificador phono integrado.
              </p>
              <p>
                <strong>viniloretro.com</strong> nació precisamente para ayudar
                a melómanos, principiantes y coleccionistas a tomar decisiones
                informadas sin gastar de más ni caer en equipos mal calibrados.
                Combinamos comparativas honestas de tornamesas, consejos de
                limpieza y almacenamiento de discos de vinilo y recorridos
                documentados por la historia musical de los años 50 a los 90
                para ofrecer respuestas claras que ahorran tiempo y protegen
                cada colección.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-amber-200/80 bg-[#fdfaf5] p-4">
                <p className="font-display text-sm font-bold text-[#78350f]">
                  Tocadiscos y Tornamesas
                </p>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">
                  Evaluación de estabilidad de giro, contrapeso ajustable,
                  preamplificador integrado y relación calidad-precio.
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200/80 bg-[#fdfaf5] p-4">
                <p className="font-display text-sm font-bold text-[#78350f]">
                  Cápsulas y Altavoces Activos
                </p>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">
                  Compatibilidad de agujas MM, conectividad RCA/Bluetooth y
                  configuraciones estéreo limpias para el hogar.
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200/80 bg-[#fdfaf5] p-4">
                <p className="font-display text-sm font-bold text-[#78350f]">
                  Cuidado de Colecciones
                </p>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">
                  Limpieza antiestática, fundas interiores adecuadas y pautas
                  para conservar vinilos clásicos sin deformaciones.
                </p>
              </div>
            </div>
          </section>

          {/* 3. Tarjeta visual de trayectoria empresarial (SIN enlaces externos a las 3 marcas) */}
          <section className="rounded-3xl border border-stone-800 bg-stone-950 p-7 sm:p-9 text-stone-200 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                Credenciales Profesionales
              </span>
              <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-0.5 text-[11px] font-bold text-amber-300">
                Emprendedor Digital y Constructor de Marcas
              </span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-white">
              Trayectoria empresarial que respalda a Vinilo Retro: You Minox,
              Venzzio y Proflimsa
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-stone-300">
              Detrás de cada proyecto publicado por Carlos Eden Lingan Borja hay
              una trayectoria sostenida como emprendedor digital y constructor
              de marcas consolidadas en distintos rubros. Su experiencia de
              gestión y desarrollo de negocios abarca iniciativas empresariales
              como <strong className="text-white">You Minox</strong>,{" "}
              <strong className="text-white">Venzzio</strong> y{" "}
              <strong className="text-white">Proflimsa</strong>, proyectos que
              reflejan disciplina operativa, visión comercial y compromiso real
              con la calidad ofrecida al cliente final.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-stone-800 bg-stone-900/90 p-5">
                <p className="font-display text-lg font-extrabold text-amber-400">
                  You Minox
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
                  Desarrollo de activos digitales, medios editoriales
                  especializados y tecnología orientada al usuario.
                </p>
              </div>
              <div className="rounded-2xl border border-stone-800 bg-stone-900/90 p-5">
                <p className="font-display text-lg font-extrabold text-amber-400">
                  Venzzio
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
                  Construcción de marca comercial con enfoque en confianza,
                  posicionamiento y crecimiento sostenible.
                </p>
              </div>
              <div className="rounded-2xl border border-stone-800 bg-stone-900/90 p-5">
                <p className="font-display text-lg font-extrabold text-amber-400">
                  Proflimsa
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-400">
                  Experiencia empresarial en gestión de servicios y estándares
                  operativos de respuesta real.
                </p>
              </div>
            </div>
          </section>

          {/* 4. Referencia contextual con el ÚNICO enlace externo dofollow */}
          <section className="rounded-3xl border border-amber-300/80 bg-gradient-to-br from-amber-50 to-[#fdfaf5] p-7 sm:p-8 shadow-sm">
            <span className="eyebrow">Perfil Oficial del Fundador</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#78350f]">
              Conoce el ecosistema digital y la firma personal detrás de
              viniloretro.com
            </h2>
            <p className="mt-3 text-base leading-relaxed text-stone-700">
              Si deseas ampliar información sobre la trayectoria profesional,
              las publicaciones activas y los distintos proyectos digitales que
              impulsa el fundador de viniloretro.com, puedes visitar el espacio
              oficial de{" "}
              <a
                href="https://charlielingan.com"
                className="font-bold text-[#b45309] underline decoration-amber-600/70 underline-offset-4 hover:text-[#78350f]"
              >
                Charlie Lingan
              </a>{" "}
              y conocer de primera mano su trabajo editorial y empresarial.
            </p>
          </section>

          {/* 5. Contacto directo oficial */}
          <section className="rounded-3xl border border-stone-200 bg-white p-7 sm:p-9 shadow-sm">
            <span className="eyebrow">Comunicación Directa</span>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-[#78350f]">
              Consultas sobre tocadiscos, correcciones editoriales y contacto
              directo en viniloretro.com
            </h2>
            <p className="mt-4 text-base leading-relaxed text-stone-700">
              ¿Tienes alguna consulta sobre la compatibilidad de una cápsula o
              aguja, deseas proponer un análisis de tocadiscos, reportar una
              corrección en nuestras guías o plantear una colaboración comercial
              en <strong>viniloretro.com</strong>? Puedes escribir directamente
              a Carlos Eden Lingan Borja a través del correo oficial:
            </p>
            <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-[#fdfaf5] p-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Correo Oficial del Propietario
                </p>
                <a
                  href="mailto:info@charlielingan.com"
                  className="mt-1 inline-block font-display text-xl font-extrabold text-[#b45309] underline decoration-amber-500 underline-offset-4 hover:text-[#78350f]"
                >
                  info@charlielingan.com
                </a>
              </div>
              <a
                href="mailto:info@charlielingan.com"
                className="btn btn-buy text-sm self-start sm:self-center"
              >
                Escribir correo directo
              </a>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
