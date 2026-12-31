import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import AdBanner from "@/components/AdBanner";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import AmazonComparisonVariantsLab from "@/components/AmazonComparisonVariantsLab";
import AmazonTransactionalPilot from "@/components/AmazonTransactionalPilot";
import { getContextualAmazonProducts } from "@/lib/amazon";
import {
  getAllPosts,
  getPostBySlug,
  getCategoryBySlug,
  getRedirectDestination,
  getRelatedPosts,
  getAdjacentPosts,
  getContextualRelatedPosts,
  getFeaturedTurntableGuides,
  getPostUrl,
  getImageUrl,
  generateExcerpt,
  SITE_NAME,
  SITE_URL,
} from "@/lib/data";

const LA_RAZON_POWER_SLUGS = [
  "los-mejores-tocadiscos-de-vinilo-en-amazon-tu-guia-de-compra-definitiva",
  "guia-completa-que-tener-en-cuenta-al-comprar-un-tocadiscos",
  "disco-de-vinilo-vs-disco-de-acetato-cual-es-la-diferencia",
  "como-se-llamaba-antiguamente-al-tocadiscos-descubre-la-historia",
  "descubre-el-tocadiscos-de-vinilo-marshall-calidad-y-estilo-en-uno-solo",
  "audio-technica-at-lp60x-analisis-opinion",
  "audio-technica-at-lp120xusb-analisis-opinion",
  "sony-ps-lx310bt-tocadiscos-bluetooth-analisis",
];

type Params = Promise<{ category: string; slug: string }>;

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({
    category: post.category,
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) {
    return { title: `Artículo no encontrado | ${SITE_NAME}` };
  }

  const description = post.excerpt || generateExcerpt(post.content, 158);
  const absoluteImageUrl = `${SITE_URL}${getImageUrl(post.featuredImageUrl)}`;
  const canonicalUrl = `${SITE_URL}/${post.category}/${post.slug}/`;
  const titleConfig =
    post.title.length > 45 ? { absolute: post.title } : post.title;

  return {
    title: titleConfig,
    description,
    ...(post.noindex
      ? {
          robots: {
            index: false,
            follow: true,
            googleBot: {
              index: false,
              follow: true,
            },
          },
        }
      : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: post.title,
      description,
      url: canonicalUrl,
      type: "article",
      locale: "es_ES",
      siteName: SITE_NAME,
      authors: ["Charlie Lingán"],
      images: [
        {
          url: absoluteImageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [absoluteImageUrl],
    },
  };
}

interface TocItem {
  id: string;
  text: string;
}

function addHeadingIdsAndExtractToc(html: string): {
  enhancedHtml: string;
  toc: TocItem[];
} {
  const toc: TocItem[] = [];
  let index = 0;

  const enhancedHtml = html.replace(
    /<h2([^>]*)>([\s\S]*?)<\/h2>/gi,
    (fullMatch, attrs, inner) => {
      const plainText = inner
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (!plainText) return fullMatch;
      index += 1;
      const id = `seccion-${index}`;
      toc.push({ id, text: plainText });
      if (/id=/i.test(attrs)) {
        return fullMatch;
      }
      return `<h2 id="${id}"${attrs}>${inner}</h2>`;
    }
  );

  return { enhancedHtml, toc };
}

function splitContentAtThirdH2(htmlContent: string): [string, string | null] {
  const h2Matches = [...htmlContent.matchAll(/<h2[^>]*>/gi)];
  if (h2Matches.length < 3) {
    return [htmlContent, null];
  }
  const splitIndex = h2Matches[2].index;
  if (splitIndex === undefined || splitIndex <= 0) {
    return [htmlContent, null];
  }
  return [htmlContent.slice(0, splitIndex), htmlContent.slice(splitIndex)];
}

function extractFaqPairs(
  htmlContent: string
): { question: string; answer: string }[] {
  const faqs: { question: string; answer: string }[] = [];
  const regex =
    /<h[23][^>]*>\s*(?:<[^>]+>)*\s*(¿[^<]+\?)\s*(?:<\/[^>]+>)*\s*<\/h[23]>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(htmlContent)) !== null && faqs.length < 6) {
    const question = match[1]
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const answer = match[2]
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (question.length > 10 && answer.length > 20) {
      faqs.push({ question, answer });
    }
  }
  return faqs;
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { category: categorySlug, slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    const redirectDest = getRedirectDestination(categorySlug, slug);
    if (redirectDest) {
      permanentRedirect(redirectDest);
    }
    const validCat = getCategoryBySlug(categorySlug);
    if (validCat) {
      permanentRedirect(`/${categorySlug}/`);
    }
    notFound();
  }

  if (categorySlug !== post.category) {
    permanentRedirect(`/${post.category}/${post.slug}/`);
  }

  const category = getCategoryBySlug(post.category);
  const relatedPosts = getRelatedPosts(post, 4);
  const adjacentPosts = getAdjacentPosts(post);
  const contextualPosts = getContextualRelatedPosts(post, 3);
  const turntableGuides = getFeaturedTurntableGuides(5).filter(
    (p) => p.id !== post.id
  );
  const powerHubPosts = LA_RAZON_POWER_SLUGS.map((s) => getPostBySlug(s)).filter(
    (p): p is NonNullable<typeof p> => p !== undefined && p.id !== post.id
  );

  const isTurntableArticle =
    post.category === "resenas" || post.category === "curiosidades";
  const isLaRazonPowerPage =
    post.slug ===
    "cuando-dejaron-de-usarse-los-discos-de-vinilo-un-viaje-en-el-tiempo";
  const isAmazonCreatorsPilot =
    post.slug === "audio-technica-at-lp60x-analisis-opinion";
  const amazonContext = getContextualAmazonProducts(
    post.slug,
    post.category,
    post.title
  );

  const { enhancedHtml, toc } = addHeadingIdsAndExtractToc(post.content);
  const [firstHalfContent, secondHalfContent] =
    splitContentAtThirdH2(enhancedHtml);
  const faqPairs = extractFaqPairs(post.content);

  const breadcrumbItems = [
    { label: "Inicio", href: "/" },
    { label: category?.name || post.categoryName, href: `/${post.category}/` },
    { label: post.title },
  ];

  const absoluteImageUrl = `${SITE_URL}${getImageUrl(post.featuredImageUrl)}`;
  const canonicalUrl = `${SITE_URL}/${post.category}/${post.slug}/`;
  const publishedIso = (post.date || "2025-04-25").split(" ")[0];
  const modifiedIso = (post.modified || post.date || publishedIso).split(" ")[0];

  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt || generateExcerpt(post.content, 160),
    image: absoluteImageUrl,
    datePublished: publishedIso,
    dateModified: modifiedIso,
    inLanguage: "es",
    author: {
      "@type": "Person",
      name: "Charlie Lingán",
      url: `${SITE_URL}/hola-hablamos/`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
  };

  const commercialItemListSchema =
    post.category === "resenas"
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: post.title,
          itemListOrder: "https://schema.org/ItemListOrderAscending",
          numberOfItems: amazonContext.products.length,
          itemListElement: amazonContext.products.map((prod, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: prod.title,
            description: prod.subtitle,
          })),
        }
      : null;

  const faqSchema =
    faqPairs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqPairs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(blogPostingSchema),
        }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqSchema),
          }}
        />
      )}
      {commercialItemListSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(commercialItemListSchema),
          }}
        />
      )}

      {/* Dinamica.pe Article Page Layout adapted for Vinilo Retro */}
      <main className="min-h-screen bg-white pt-10 pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="lg:flex lg:gap-12">
            {/* Main Article Column */}
            <article className="min-w-0 flex-1 lg:max-w-3xl">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <Link
                  href={`/${post.category}/`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 transition hover:text-primary"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
                    />
                  </svg>
                  Volver a {category?.name || post.categoryName}
                </Link>
              </div>

              <Breadcrumbs items={breadcrumbItems} />

              {/* Category Pill & Verification Meta */}
              <div className="mt-4 mb-5 flex flex-wrap items-center gap-3">
                <Link
                  href={`/${post.category}/`}
                  className="rounded-full bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary hover:bg-primary hover:text-white transition"
                >
                  {category?.name || post.categoryName}
                </Link>
                <span className="text-sm font-medium text-stone-500">
                  ⏱️ {post.readTime} de lectura
                </span>
                <span className="text-sm text-stone-300">·</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  ✓ Guía Verificada y Actualizada
                </span>
              </div>

              {/* H1 Title */}
              <h1 className="text-3xl font-extrabold leading-tight text-stone-900 sm:text-4xl">
                {post.title}
              </h1>

              {/* Interactive 5-Variant Comparison Lab (ONLY rendered when ?comparativas=1 or ?variantes=1) */}
              {isAmazonCreatorsPilot && <AmazonComparisonVariantsLab />}

              {/* Featured Image — Optimized via next/image with LCP priority */}
              {post.featuredImageUrl && (
                <div className="mt-6 overflow-hidden rounded-2xl border border-stone-100 shadow-md">
                  <Image
                    src={getImageUrl(post.featuredImageUrl)}
                    alt={post.title}
                    width={1200}
                    height={675}
                    priority
                    sizes="(max-width: 768px) 100vw, 768px"
                    className="w-full max-h-[420px] object-cover"
                  />
                </div>
              )}

              {/* Pilot Top-of-Article Transactional Hero Offer Card */}
              {isAmazonCreatorsPilot && (
                <AmazonTransactionalPilot
                  variant="hero"
                  sectionTitle={amazonContext.sectionTitle}
                  sectionSubtitle={amazonContext.sectionSubtitle}
                  products={amazonContext.products}
                />
              )}

              {/* Compact Collapsible Table of Contents (Keeps paragraph 1 above the fold on mobile) */}
              {toc.length >= 2 && (
                <details className="my-6 rounded-2xl border border-stone-200 bg-light-bg/80 p-5 group">
                  <summary className="cursor-pointer list-none flex items-center justify-between text-sm font-extrabold uppercase tracking-wider text-primary-dark">
                    <span className="flex items-center gap-2">
                      <span>💿</span> Índice de esta guía ({toc.length} secciones)
                    </span>
                    <span className="text-xs font-bold text-primary group-open:rotate-180 transition-transform">
                      ▼
                    </span>
                  </summary>
                  <nav aria-label="Tabla de contenidos" className="mt-4">
                    <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                      {toc.map((item, idx) => (
                        <li key={item.id} className="truncate">
                          <a
                            href={`#${item.id}`}
                            className="text-stone-700 hover:text-primary font-medium transition-colors"
                          >
                            <span className="font-bold text-primary mr-1.5">
                              {idx + 1}.
                            </span>
                            {item.text}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                </details>
              )}

              {/* Content Part 1 */}
              <div
                className="article-content mt-8 max-w-none"
                dangerouslySetInnerHTML={{ __html: firstHalfContent }}
              />

              {/* Mid-Article High-CTR Mobile Amazon Affiliate Box */}
              {isAmazonCreatorsPilot ? (
                <AmazonTransactionalPilot
                  variant="inline"
                  sectionTitle={amazonContext.sectionTitle}
                  sectionSubtitle={amazonContext.sectionSubtitle}
                  products={amazonContext.products}
                />
              ) : (
                <AmazonAffiliateBox
                  variant="inline"
                  sectionTitle={amazonContext.sectionTitle}
                  sectionSubtitle={amazonContext.sectionSubtitle}
                  products={amazonContext.products}
                />
              )}

              {/* Contextual Internal Links Box + In-Article AdSense */}
              {secondHalfContent && (
                <>
                  {contextualPosts.length > 0 && (
                    <aside className="my-10 rounded-2xl border-l-4 border-primary bg-light-bg p-6 shadow-xs">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-primary-dark mb-3">
                        🎵 También te puede interesar en{" "}
                        {category?.name || post.categoryName}
                      </p>
                      <ul className="space-y-2.5">
                        {contextualPosts.map((cp) => (
                          <li key={cp.id}>
                            <Link
                              href={getPostUrl(cp)}
                              className="text-sm sm:text-base font-bold text-stone-900 hover:text-primary transition-colors flex items-start gap-2"
                            >
                              <span className="text-primary font-extrabold">
                                →
                              </span>
                              <span>{cp.title}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </aside>
                  )}

                  <AdBanner className="my-8" />

                  <div
                    className="article-content max-w-none"
                    dangerouslySetInnerHTML={{ __html: secondHalfContent }}
                  />
                </>
              )}

              {/* End-of-Article 3-Product Amazon Comparison Showcase */}
              {isAmazonCreatorsPilot ? (
                <AmazonTransactionalPilot
                  variant="comparison"
                  sectionTitle={amazonContext.sectionTitle}
                  sectionSubtitle={amazonContext.sectionSubtitle}
                  products={amazonContext.products}
                />
              ) : (
                <AmazonAffiliateBox
                  variant="showcase"
                  sectionTitle={amazonContext.sectionTitle}
                  sectionSubtitle={amazonContext.sectionSubtitle}
                  products={amazonContext.products}
                />
              )}

              {/* Power Page Hub on the La Razón (DR 83) Backlink Target Page */}
              {isLaRazonPowerPage && (
                <section className="my-12 rounded-2xl border-2 border-amber-400/70 bg-gradient-to-br from-amber-50/80 via-white to-light-bg p-6 sm:p-8 shadow-sm">
                  <span className="inline-block rounded-full bg-amber-200/80 px-3 py-1 text-xs font-extrabold text-primary-dark">
                    ★ Especial Enciclopedia del Vinilo
                  </span>
                  <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-stone-900">
                    Continúa explorando la historia del vinilo y los mejores
                    tocadiscos
                  </h2>
                  <p className="mt-1 text-sm text-stone-600">
                    Selección de nuestras investigaciones históricas por década
                    y guías de compra más consultadas:
                  </p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {powerHubPosts.slice(0, 8).map((tp) => (
                      <Link
                        key={tp.id}
                        href={getPostUrl(tp)}
                        className="rounded-xl border border-stone-200 bg-white p-3.5 text-sm font-bold text-stone-900 hover:border-primary hover:text-primary transition shadow-2xs"
                      >
                        <span className="block text-[10px] font-extrabold uppercase text-primary">
                          {tp.categoryName}
                        </span>
                        {tp.title}
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* Internal Turntable Comparison Hub (Replaces former blocked Amazon clusters) */}
              {isTurntableArticle && (
                <section className="my-12 rounded-2xl border border-stone-200 bg-light-bg p-6 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-primary">
                        🎛️ Guías de Compra y Mantenimiento
                      </span>
                      <h2 className="text-xl font-extrabold text-stone-900">
                        Comparativas Recomendadas de Tocadiscos y Agujas
                      </h2>
                    </div>
                    <Link
                      href="/resenas/"
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      Ver todas las reseñas →
                    </Link>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {turntableGuides.slice(0, 4).map((guide) => (
                      <Link
                        key={guide.id}
                        href={getPostUrl(guide)}
                        className="group flex gap-3.5 rounded-xl border border-stone-200 bg-white p-3.5 transition hover:border-primary hover:shadow-md"
                      >
                        <Image
                          src={getImageUrl(guide.featuredImageUrl)}
                          alt={guide.title}
                          width={160}
                          height={128}
                          sizes="80px"
                          className="h-16 w-20 shrink-0 rounded-lg object-cover bg-stone-100"
                        />
                        <div className="min-w-0">
                          <h3 className="text-xs sm:text-sm font-bold text-stone-900 group-hover:text-primary transition-colors line-clamp-2">
                            {guide.title}
                          </h3>
                          <span className="mt-1 inline-block text-[11px] font-bold text-primary">
                            Ver análisis →
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* End-of-Article AdSense Banner */}
              <AdBanner className="my-10" />

              {/* CTA Banner inside article — Dinamica.pe style adapted for Vinilo Retro */}
              <div className="mt-12 rounded-2xl bg-gradient-to-br from-stone-950 via-[#261810] to-stone-900 p-8 sm:p-10 text-center text-white shadow-lg border border-amber-500/30">
                <span className="inline-block rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">
                  💿 Comunidad Vinilo Retro
                </span>
                <h3 className="mt-3 text-2xl font-extrabold">
                  ¿Buscas el tocadiscos ideal o quieres cuidar tu colección de
                  vinilos?
                </h3>
                <p className="mt-2 text-stone-300 max-w-xl mx-auto text-sm sm:text-base">
                  Explora nuestras comparativas técnicas de tornamesas, guías de
                  cambio de aguja y la enciclopedia musical de los años 50 a los
                  90.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row justify-center gap-4">
                  <Link
                    href="/resenas/"
                    className="inline-block rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-extrabold text-stone-950 transition hover:bg-amber-400"
                  >
                    Ver Reseñas de Tocadiscos
                  </Link>
                  <Link
                    href="/curiosidades/"
                    className="inline-block rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
                  >
                    Guías de Agujas y Cuidado
                  </Link>
                </div>
              </div>

              {/* Author Box (E-E-A-T) */}
              <div className="mt-10 rounded-2xl border border-stone-200 bg-stone-50/70 p-6 flex flex-col sm:flex-row items-center gap-5">
                <Image
                  src="/images/charlie-lingan.jpg"
                  alt="Charlie Lingán"
                  width={80}
                  height={80}
                  sizes="80px"
                  className="h-20 w-20 rounded-2xl object-cover shrink-0 border border-amber-400 shadow-xs"
                />
                <div className="text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <Link
                      href="/hola-hablamos/"
                      className="text-base font-extrabold text-stone-900 hover:text-primary"
                    >
                      Charlie Lingán
                    </Link>
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-primary-dark">
                      Editor & Fundador
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm text-stone-600 leading-relaxed">
                    Emprendedor y apasionado por la historia de la música en
                    vinilo y los equipos de sonido analógico. En{" "}
                    <strong>Vinilo Retro</strong> compartimos guías verificadas
                    para coleccionistas y melómanos.
                  </p>
                </div>
              </div>

              {/* Sequential Previous / Next Navigation inside Category (Crawl Ring) */}
              {(adjacentPosts.prev || adjacentPosts.next) && (
                <nav
                  aria-label="Navegación secuencial de artículos"
                  className="mt-10 grid gap-4 sm:grid-cols-2"
                >
                  {adjacentPosts.prev && (
                    <Link
                      href={getPostUrl(adjacentPosts.prev)}
                      className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 transition hover:border-primary hover:shadow-md"
                    >
                      <span className="text-xs font-extrabold uppercase tracking-wider text-stone-400 group-hover:text-primary">
                        ← Artículo anterior en{" "}
                        {category?.name || post.categoryName}
                      </span>
                      <span className="mt-1.5 text-sm sm:text-base font-bold text-stone-900 group-hover:text-primary line-clamp-2">
                        {adjacentPosts.prev.title}
                      </span>
                    </Link>
                  )}
                  {adjacentPosts.next && (
                    <Link
                      href={getPostUrl(adjacentPosts.next)}
                      className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 text-left sm:text-right transition hover:border-primary hover:shadow-md"
                    >
                      <span className="text-xs font-extrabold uppercase tracking-wider text-stone-400 group-hover:text-primary">
                        Siguiente artículo en{" "}
                        {category?.name || post.categoryName} →
                      </span>
                      <span className="mt-1.5 text-sm sm:text-base font-bold text-stone-900 group-hover:text-primary line-clamp-2">
                        {adjacentPosts.next.title}
                      </span>
                    </Link>
                  )}
                </nav>
              )}

              {/* Bottom Related Posts Grid */}
              {relatedPosts.length > 0 && (
                <section className="mt-14 pt-10 border-t border-stone-200">
                  <h2 className="text-2xl font-extrabold text-stone-900 mb-6">
                    Más artículos sobre {category?.name || post.categoryName}
                  </h2>
                  <div className="grid gap-6 sm:grid-cols-2">
                    {relatedPosts.map((rp) => (
                      <Link
                        key={rp.id}
                        href={getPostUrl(rp)}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:shadow-lg hover:border-primary/40"
                      >
                        <div className="aspect-[16/9] overflow-hidden bg-stone-100">
                          <Image
                            src={getImageUrl(rp.featuredImageUrl)}
                            alt={rp.title}
                            width={640}
                            height={360}
                            sizes="(max-width: 640px) 100vw, 384px"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <span className="text-[11px] font-bold text-primary uppercase">
                              {rp.categoryName}
                            </span>
                            <h3 className="mt-1 text-base font-bold text-stone-900 group-hover:text-primary transition-colors line-clamp-2">
                              {rp.title}
                            </h3>
                          </div>
                          <span className="mt-3 inline-block text-xs font-bold text-primary">
                            Leer guía completa →
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </article>

            {/* Sticky Sidebar — Dinamica.pe style */}
            <aside className="mt-12 lg:mt-0 lg:w-80 lg:flex-shrink-0">
              <div className="sticky top-24 space-y-8">
                {/* Sticky Amazon Affiliate Recommendations */}
                {isAmazonCreatorsPilot ? (
                  <AmazonTransactionalPilot
                    variant="sidebar"
                    sectionTitle={amazonContext.sectionTitle}
                    sectionSubtitle={amazonContext.sectionSubtitle}
                    products={amazonContext.products}
                  />
                ) : (
                  <AmazonAffiliateBox
                    variant="sidebar"
                    sectionTitle={amazonContext.sectionTitle}
                    sectionSubtitle={amazonContext.sectionSubtitle}
                    products={amazonContext.products}
                  />
                )}

                {/* Related Articles Box */}
                {relatedPosts.length > 0 && (
                  <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-6">
                    <h3 className="mb-4 text-base font-extrabold text-stone-900">
                      Artículos Relacionados
                    </h3>
                    <div className="space-y-4">
                      {relatedPosts.map((p) => (
                        <Link
                          key={p.id}
                          href={getPostUrl(p)}
                          className="group flex gap-3 rounded-xl p-2 transition hover:bg-white"
                        >
                          <Image
                            src={getImageUrl(p.featuredImageUrl)}
                            alt={p.title}
                            width={160}
                            height={128}
                            sizes="80px"
                            className="h-16 w-20 flex-shrink-0 rounded-lg object-cover bg-stone-200"
                          />
                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-stone-900 group-hover:text-primary transition line-clamp-2 leading-snug">
                              {p.title}
                            </h4>
                            <span className="mt-1 block text-[11px] text-stone-400">
                              ⏱️ {p.readTime}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Featured Turntable & Top SEO Guides Box */}
                <div className="rounded-2xl border border-stone-200 bg-light-bg/70 p-6">
                  <h3 className="mb-4 text-base font-extrabold text-stone-900">
                    🔥 Guías Más Consultadas
                  </h3>
                  <ul className="space-y-3">
                    {turntableGuides.slice(0, 4).map((fg) => (
                      <li
                        key={fg.id}
                        className="border-b border-stone-200/70 pb-2.5 last:border-0 last:pb-0"
                      >
                        <Link
                          href={getPostUrl(fg)}
                          className="text-xs font-bold text-stone-800 hover:text-primary transition-colors line-clamp-2"
                        >
                          → {fg.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Sidebar Sticky AdSense Unit */}
                <AdBanner format="vertical" className="min-h-[250px]" />
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
