"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  AmazonProductRecommendation,
  AmazonStoreRegion,
  CATALOG,
  buildAmazonUrl,
} from "@/lib/amazon";

const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

interface LiveAmazonItem {
  asin: string;
  title?: string | null;
  detail_page_url?: string | null;
  image_large_url?: string | null;
  image_medium_url?: string | null;
  price_amount?: number | null;
  price_currency?: string | null;
  price_display?: string | null;
  savings_amount?: number | null;
  savings_percentage?: number | null;
  list_price_display?: string | null;
  availability_type?: string | null;
  availability_message?: string | null;
  fetched_at?: string | null;
}

const LAB_ASINS = [
  "B07N3XJ66N",
  "B07N3RFXRL",
  "B07PBLD4QN",
  "B07N3S4X3P",
  "B00NQL8Z16",
  "B0719C132V",
];

function isCleanCutoutImage(src: string): boolean {
  return (
    src.includes("media-amazon.com") ||
    src.includes("ssl-images-amazon.com") ||
    src.includes("Tocadiscos-de-vinilo-") ||
    src.includes("Crosley-CR8017B")
  );
}

function buildDemoItems(): Record<string, LiveAmazonItem> {
  const nowIso = new Date().toISOString();
  return {
    B07N3XJ66N: {
      asin: "B07N3XJ66N",
      title: "Audio-Technica AT-LP60X",
      detail_page_url: `https://www.amazon.es/dp/B07N3XJ66N?tag=${AMAZON_TAG_ES}`,
      image_large_url:
        "/images/Tocadiscos-de-vinilo-automatico-con-transmision-de-correa.jpg",
      image_medium_url:
        "/images/Tocadiscos-de-vinilo-automatico-con-transmision-de-correa.jpg",
      price_amount: 149.0,
      price_currency: "EUR",
      price_display: "149,00 €",
      savings_amount: 30.0,
      savings_percentage: 17,
      list_price_display: "179,00 €",
      availability_type: "IN_STOCK",
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B07N3RFXRL: {
      asin: "B07N3RFXRL",
      title: "Audio-Technica AT-LP60XBT",
      detail_page_url: `https://www.amazon.es/dp/B07N3RFXRL?tag=${AMAZON_TAG_ES}`,
      image_large_url:
        "/images/Tocadiscos-de-vinilo-automatico-con-transmision-de-correa.jpg",
      image_medium_url:
        "/images/Tocadiscos-de-vinilo-automatico-con-transmision-de-correa.jpg",
      price_amount: 199.0,
      price_currency: "EUR",
      price_display: "199,00 €",
      savings_amount: 30.0,
      savings_percentage: 13,
      list_price_display: "229,00 €",
      availability_type: "IN_STOCK",
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B07PBLD4QN: {
      asin: "B07PBLD4QN",
      title: "Sony PS-LX310BT",
      detail_page_url: `https://www.amazon.es/dp/B07PBLD4QN?tag=${AMAZON_TAG_ES}`,
      image_large_url:
        "/images/sony-ps-lx310bt-tocadiscos-bluetooth-analisis.webp",
      image_medium_url:
        "/images/sony-ps-lx310bt-tocadiscos-bluetooth-analisis.webp",
      price_amount: 239.0,
      price_currency: "EUR",
      price_display: "239,00 €",
      savings_amount: 20.0,
      savings_percentage: 8,
      list_price_display: "259,00 €",
      availability_type: "IN_STOCK",
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B07N3S4X3P: {
      asin: "B07N3S4X3P",
      title: "Audio-Technica AT-LP120XUSB",
      detail_page_url: `https://www.amazon.es/dp/B07N3S4X3P?tag=${AMAZON_TAG_ES}`,
      image_large_url:
        "/images/audio-technica-at-lp120xusb-analisis-opinion.webp",
      image_medium_url:
        "/images/audio-technica-at-lp120xusb-analisis-opinion.webp",
      price_amount: 299.0,
      price_currency: "EUR",
      price_display: "299,00 €",
      savings_amount: 50.0,
      savings_percentage: 14,
      list_price_display: "349,00 €",
      availability_type: "IN_STOCK",
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B00NQL8Z16: {
      asin: "B00NQL8Z16",
      title: "Victrola 6-en-1 Nostalgic",
      detail_page_url: `https://www.amazon.es/dp/B00NQL8Z16?tag=${AMAZON_TAG_ES}`,
      image_large_url:
        "/images/Tocadiscos-de-vinilo-de-3-velocidades-con-altavoces-cafe-oscuro.jpg",
      image_medium_url:
        "/images/Tocadiscos-de-vinilo-de-3-velocidades-con-altavoces-cafe-oscuro.jpg",
      price_amount: 159.99,
      price_currency: "EUR",
      price_display: "159,99 €",
      savings_amount: 20.0,
      savings_percentage: 11,
      list_price_display: "179,99 €",
      availability_type: "IN_STOCK",
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B0719C132V: {
      asin: "B0719C132V",
      title: "Edifier R1280DB",
      detail_page_url: `https://www.amazon.es/dp/B0719C132V?tag=${AMAZON_TAG_ES}`,
      image_large_url:
        "/images/edifier-r1280db-mejores-altavoces-para-tocadiscos.webp",
      image_medium_url:
        "/images/edifier-r1280db-mejores-altavoces-para-tocadiscos.webp",
      price_amount: 129.99,
      price_currency: "EUR",
      price_display: "129,99 €",
      savings_amount: 20.0,
      savings_percentage: 13,
      list_price_display: "149,99 €",
      availability_type: "IN_STOCK",
      availability_message: "En stock",
      fetched_at: nowIso,
    },
  };
}

function formatEur(amount: number): string {
  try {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} €`;
  }
}

function formatUpdated(iso?: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function AmazonComparisonVariantsLab() {
  const [visible, setVisible] = useState(false);
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [simulateApiOn, setSimulateApiOn] = useState(true);
  const [liveItems, setLiveItems] = useState<Record<string, LiveAmazonItem>>(
    {}
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shouldShow =
      params.get("comparativas") === "1" || params.get("variantes") === "1";
    setVisible(shouldShow);
    if (!shouldShow) return;

    fetch(AMAZON_PRODUCTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        country: "ES",
        partner_tag: AMAZON_TAG_ES,
        asins: LAB_ASINS,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items && Object.keys(data.items).length > 0) {
          setLiveItems(data.items as Record<string, LiveAmazonItem>);
        }
      })
      .catch(() => {});
  }, []);

  const demoItems = useMemo(() => buildDemoItems(), []);

  if (!visible) return null;

  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const activeTag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;

  const getItem = (prod: AmazonProductRecommendation) => {
    const asin = prod.asinES || "";
    const live =
      region === "ES" && asin
        ? simulateApiOn
          ? demoItems[asin] || null
          : liveItems[asin] || null
        : null;
    const imgSrc =
      (region === "ES" && (live?.image_large_url || live?.image_medium_url)) ||
      prod.fallbackImage ||
      "/images/Tocadiscos-de-vinilo-automatico-con-transmision-de-correa.jpg";
    const url =
      (region === "ES" && live?.detail_page_url) || buildAmazonUrl(prod, region);
    const hasPrice = Boolean(live?.price_display);
    return { live, imgSrc, url, hasPrice, isCutout: isCleanCutoutImage(imgSrc) };
  };

  // Products for Variant 1 (Ranking Table)
  const rankingRows: Array<{
    rank: number;
    product: AmazonProductRecommendation;
    shortName: string;
    idealFor: string;
    keySpec: string;
  }> = [
    {
      rank: 1,
      product: CATALOG.AT_LP60X,
      shortName: "Audio-Technica AT-LP60X",
      idealFor: "Principiantes Hi-Fi (Mejor Calidad/Precio)",
      keySpec: "Correa · Automático · RCA + Phono",
    },
    {
      rank: 2,
      product: CATALOG.AT_LP60XBT,
      shortName: "Audio-Technica AT-LP60XBT",
      idealFor: "Escuchar sin cables en bocinas BT",
      keySpec: "Bluetooth 5.0 aptX · Automático",
    },
    {
      rank: 3,
      product: CATALOG.SONY_PSLX310BT,
      shortName: "Sony PS-LX310BT",
      idealFor: "Diseño minimalista + control ganancia",
      keySpec: "Bluetooth 1 botón · USB · 3 ganancias",
    },
    {
      rank: 4,
      product: CATALOG.AT_LP120XUSB,
      shortName: "Audio-Technica AT-LP120XUSB",
      idealFor: "Coleccionistas / Nivel Profesional",
      keySpec: "Tracción Directa · Aguja Elíptica · USB",
    },
    {
      rank: 5,
      product: CATALOG.VICTROLA_EMPIRE_6IN1,
      shortName: "Victrola 6-en-1 Nostalgic",
      idealFor: "Decoración retro todo-en-uno en madera",
      keySpec: "Vinilo + CD + Cassette + Radio + BT",
    },
  ];

  // Products for Variant 2 (Head-to-Head A vs B)
  const vsA = {
    prod: CATALOG.AT_LP60X,
    shortName: "Audio-Technica AT-LP60X",
    ...getItem(CATALOG.AT_LP60X),
  };
  const vsB = {
    prod: CATALOG.SONY_PSLX310BT,
    shortName: "Sony PS-LX310BT",
    ...getItem(CATALOG.SONY_PSLX310BT),
  };
  const vsRows = [
    {
      criterion: "Precio actual",
      valA: vsA.hasPrice ? `${vsA.live?.price_display} (Ahorras ~90 €)` : "Gama económica (~150 €)",
      valB: vsB.hasPrice ? vsB.live?.price_display || "Consultar" : "Gama media (~240 €)",
      winner: "A" as const,
    },
    {
      criterion: "Funcionamiento",
      valA: "100% Automático (Start/Stop)",
      valB: "100% Automático en 1 paso",
      winner: "TIE" as const,
    },
    {
      criterion: "Bluetooth integrado",
      valA: "No (solo cable RCA)",
      valB: "Sí (emparejamiento en 1 botón)",
      winner: "B" as const,
    },
    {
      criterion: "Control de ganancia",
      valA: "Estándar (Phono / Line)",
      valB: "3 niveles (Bajo / Medio / Alto)",
      winner: "B" as const,
    },
    {
      criterion: "Aguja de diamante",
      valA: "ATN3600L (muy fácil de conseguir)",
      valB: "Diamante cónica compatible",
      winner: "A" as const,
    },
    {
      criterion: "Veredicto rápido",
      valA: "Mejor si conectas a altavoces por cable y buscas el mejor precio.",
      valB: "Mejor si usarás auriculares o barra de sonido Bluetooth.",
      winner: "TIE" as const,
    },
  ];

  // Products for Variant 3 (Top 3 Editorial Podium with Pros/Cons)
  const podiumCards = [
    {
      tier: "🥇 Mejor Calidad/Precio",
      product: CATALOG.AT_LP60X,
      shortName: "Audio-Technica AT-LP60X",
      featured: true,
      pros: [
        "100% automático: cero riesgo de rayar vinilos",
        "Aguja de diamante ATN3600L con repuestos baratos",
        "Previo Phono integrado listo para altavoces activos",
      ],
      con: "No incluye Bluetooth (para eso existe el AT-LP60XBT)",
    },
    {
      tier: "📶 Mejor Inalámbrico",
      product: CATALOG.AT_LP60XBT,
      shortName: "Audio-Technica AT-LP60XBT",
      featured: false,
      pros: [
        "Bluetooth 5.0 aptX sin retardo ni cables por el salón",
        "Mantiene salida RCA analógica para conectar por cable",
        "Misma calidad sonora y durabilidad del LP60X",
      ],
      con: "Cuesta ~50 € más que la versión estándar con cable",
    },
    {
      tier: "🎛️ Mejor Nivel Pro",
      product: CATALOG.AT_LP120XUSB,
      shortName: "Audio-Technica AT-LP120XUSB",
      featured: false,
      pros: [
        "Motor de tracción directa con par alto y Pitch control",
        "Contrapeso regulable, Anti-Skating y cápsula elíptica",
        "Salida USB para digitalizar tus vinilos en PC/Mac",
      ],
      con: "Es totalmente manual y ocupa más espacio en el mueble",
    },
  ];

  // Products for Variant 4 (Cross Tech Matrix)
  const matrixModels = [
    {
      product: CATALOG.AT_LP60X,
      shortName: "AT-LP60X",
      drive: "Correa",
      rpm: "33 / 45",
      bt: false,
      usb: false,
      counterweight: false,
      stylus: "Diamante cónica",
    },
    {
      product: CATALOG.AT_LP60XBT,
      shortName: "AT-LP60XBT",
      drive: "Correa",
      rpm: "33 / 45",
      bt: true,
      usb: false,
      counterweight: false,
      stylus: "Diamante cónica",
    },
    {
      product: CATALOG.SONY_PSLX310BT,
      shortName: "Sony PS-LX310BT",
      drive: "Correa",
      rpm: "33 / 45",
      bt: true,
      usb: true,
      counterweight: false,
      stylus: "Diamante cónica",
    },
    {
      product: CATALOG.AT_LP120XUSB,
      shortName: "AT-LP120XUSB",
      drive: "Tracción Directa",
      rpm: "33 / 45 / 78",
      bt: false,
      usb: true,
      counterweight: true,
      stylus: "Diamante elíptica",
    },
  ];

  // Products for Variant 5 (Combo Pack)
  const comboA = getItem(CATALOG.AT_LP60X);
  const comboB = getItem(CATALOG.EDIFIER_R1280DB);
  const comboTotal =
    comboA.live?.price_amount && comboB.live?.price_amount
      ? formatEur(comboA.live.price_amount + comboB.live.price_amount)
      : null;
  const updatedStr = formatUpdated(
    comboA.live?.fetched_at || vsA.live?.fetched_at
  );

  return (
    <div className="my-6 space-y-10">
      {/* Control Banner */}
      <div className="rounded-3xl border-2 border-amber-400 bg-gradient-to-br from-stone-950 via-[#251811] to-stone-900 p-5 sm:p-6 text-white shadow-xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-stone-950">
              🧪 Laboratorio de Cuadros Comparativos · Solo visible en ?comparativas=1
            </span>
            <h2 className="mt-2.5 text-xl sm:text-2xl font-extrabold text-white">
              Las 5 Variantes de Cuadros Comparativos con Fotos y Precios
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-stone-300">
              Revisa las 5 opciones abajo y dime qué número(s) prefieres para aplicarlos en los artículos transaccionales de ViniloRetro.com.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSimulateApiOn((v) => !v)}
              className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                simulateApiOn
                  ? "bg-emerald-500 text-stone-950 hover:bg-emerald-400"
                  : "bg-white/15 text-white hover:bg-white/25"
              }`}
            >
              {simulateApiOn
                ? "✓ Precios API Simulados (Post-48h)"
                : "👁️ Modo Real Hoy (Sin precios fijos)"}
            </button>

            <div className="inline-flex items-center rounded-xl bg-white/10 p-1 text-xs border border-white/15">
              <button
                type="button"
                onClick={() => setRegion("ES")}
                className={`rounded-lg px-2.5 py-1.5 font-bold cursor-pointer transition ${
                  region === "ES"
                    ? "bg-amber-400 text-stone-950"
                    : "text-stone-300 hover:text-white"
                }`}
              >
                🇪🇸 Amazon.es
              </button>
              <button
                type="button"
                onClick={() => setRegion("US")}
                className={`rounded-lg px-2.5 py-1.5 font-bold cursor-pointer transition ${
                  region === "US"
                    ? "bg-amber-400 text-stone-950"
                    : "text-stone-300 hover:text-white"
                }`}
              >
                🇺🇸 Amazon.com
              </button>
            </div>
          </div>
        </div>

        {/* Quick jump pills */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4 text-xs">
          {[
            { id: "variante-1", label: "1. Tabla Ranking (5 Modelos)" },
            { id: "variante-2", label: "2. Duelo A vs. B" },
            { id: "variante-3", label: "3. Podio Top 3 + Pros/Contras" },
            { id: "variante-4", label: "4. Matriz Técnica Cruzada" },
            { id: "variante-5", label: "5. Pack / Combo Hi-Fi" },
          ].map((v) => (
            <a
              key={v.id}
              href={`#${v.id}`}
              className="rounded-full bg-white/10 border border-white/15 px-3 py-1 font-bold text-amber-200 hover:bg-amber-400 hover:text-stone-950 transition"
            >
              {v.label}
            </a>
          ))}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* VARIANTE 1: TABLA RANKING HORIZONTAL (5 MODELOS)                     */}
      {/* ==================================================================== */}
      <section
        id="variante-1"
        className="scroll-mt-24 rounded-3xl border-2 border-stone-200 bg-white p-5 sm:p-7 shadow-md"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-amber-500 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-stone-950">
              Variante 1 · Tabla Ranking Horizontal
            </span>
            <h3 className="mt-2 text-xl font-extrabold text-stone-900">
              🏆 Comparativa Rápida: Los 5 Tocadiscos Más Vendidos en {storeName}
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Ideal para guías tipo &ldquo;Los 5 o 7 mejores tocadiscos calidad-precio&rdquo; — máximo CTR arriba del artículo.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-stone-200 bg-stone-50 text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                <th className="py-3 pl-3 pr-2">Producto</th>
                <th className="py-3 px-3">Ideal para</th>
                <th className="py-3 px-3">Clave Técnica</th>
                <th className="py-3 px-3 text-right">Precio Hoy</th>
                <th className="py-3 pl-3 pr-3 text-center">Oferta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {rankingRows.map((row) => {
                const { live, imgSrc, url, hasPrice, isCutout } = getItem(
                  row.product
                );
                const isTop = row.rank === 1;
                return (
                  <tr
                    key={row.product.id}
                    className={`transition hover:bg-amber-50/40 ${
                      isTop ? "bg-amber-50/60" : ""
                    }`}
                  >
                    <td className="py-3.5 pl-3 pr-2">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                            isTop
                              ? "bg-amber-500 text-stone-950"
                              : "bg-stone-200 text-stone-700"
                          }`}
                        >
                          {row.rank}
                        </span>
                        <a
                          href={url}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-white p-1"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imgSrc}
                            alt={row.shortName}
                            loading="lazy"
                            className={`h-full w-full rounded-lg ${
                              isCutout ? "object-contain" : "object-cover"
                            }`}
                          />
                        </a>
                        <div className="min-w-0">
                          <span className="inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-900">
                            {row.product.badge}
                          </span>
                          <a
                            href={url}
                            target="_blank"
                            rel="nofollow sponsored noopener noreferrer"
                            className="mt-0.5 block font-extrabold text-stone-900 hover:text-amber-700 leading-snug"
                          >
                            {row.shortName}
                          </a>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-xs font-medium text-stone-700 max-w-[180px]">
                      {row.idealFor}
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="inline-block rounded-lg bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-700">
                        {row.keySpec}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      {hasPrice ? (
                        <div>
                          <div className="text-base font-black text-stone-950">
                            {live?.price_display}
                          </div>
                          <div className="flex items-center justify-end gap-1.5 mt-0.5">
                            {live?.list_price_display && (
                              <span className="text-[11px] text-stone-400 line-through">
                                {live.list_price_display}
                              </span>
                            )}
                            {live?.savings_percentage &&
                              live.savings_percentage > 0 && (
                                <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                  -{live.savings_percentage}%
                                </span>
                              )}
                          </div>
                          <span className="block text-[10px] font-bold text-emerald-700 mt-0.5">
                            ✓ En stock
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs font-bold text-emerald-800">
                          Ver precio hoy
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 pl-3 pr-3 text-center">
                      <a
                        href={url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className={`inline-flex items-center justify-center gap-1 rounded-xl px-3.5 py-2.5 text-xs font-extrabold whitespace-nowrap transition shadow-2xs ${
                          isTop
                            ? "bg-amber-500 text-stone-950 hover:bg-amber-400"
                            : "bg-stone-900 text-white hover:bg-stone-800"
                        }`}
                      >
                        <span>Ver oferta</span>
                        <span>→</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[10px] text-stone-400 text-right">
          {updatedStr
            ? `Precios consultados el ${updatedStr} en ${storeName} (${activeTag}).`
            : `Enlaces oficiales de afiliado ${storeName} (${activeTag}).`}
        </p>
      </section>

      {/* ==================================================================== */}
      {/* VARIANTE 2: DUELO CARA A CARA "A VS. B"                              */}
      {/* ==================================================================== */}
      <section
        id="variante-2"
        className="scroll-mt-24 rounded-3xl border-2 border-amber-300 bg-gradient-to-b from-[#fffdf8] to-white p-5 sm:p-7 shadow-md"
      >
        <div className="mb-5">
          <span className="inline-block rounded-full bg-stone-900 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
            Variante 2 · Duelo Cara a Cara &ldquo;A vs. B&rdquo;
          </span>
          <h3 className="mt-2 text-xl font-extrabold text-stone-900">
            ⚔️ Audio-Technica AT-LP60X vs. Sony PS-LX310BT
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Ideal para artículos de comparativa directa entre 2 modelos (ej. &ldquo;Modelo A vs Modelo B&rdquo;).
          </p>
        </div>

        {/* Top Dual Headers with VS badge */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          {[
            { side: vsA, tag: "🏆 Ganador Calidad/Precio", accent: true },
            { side: vsB, tag: "✨ Ganador Bluetooth", accent: false },
          ].map(({ side, tag, accent }) => (
            <div
              key={side.prod.id}
              className={`rounded-2xl border-2 p-4 flex flex-col justify-between ${
                accent
                  ? "border-amber-400 bg-amber-50/40"
                  : "border-stone-200 bg-stone-50/50"
              }`}
            >
              <div>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                    accent
                      ? "bg-amber-500 text-stone-950"
                      : "bg-stone-800 text-white"
                  }`}
                >
                  {tag}
                </span>
                <div className="mt-3 h-36 w-full overflow-hidden rounded-xl border border-stone-200 bg-white p-2 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={side.imgSrc}
                    alt={side.shortName}
                    loading="lazy"
                    className={`h-full w-full rounded-lg ${
                      side.isCutout ? "object-contain" : "object-cover"
                    }`}
                  />
                </div>
                <h4 className="mt-3 text-base font-extrabold text-stone-900">
                  {side.shortName}
                </h4>
              </div>

              <div className="mt-3 pt-3 border-t border-stone-200/70">
                {side.hasPrice ? (
                  <div className="flex items-baseline justify-between gap-2 mb-2.5">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-stone-950">
                        {side.live?.price_display}
                      </span>
                      {side.live?.list_price_display && (
                        <span className="text-xs text-stone-400 line-through">
                          {side.live.list_price_display}
                        </span>
                      )}
                    </div>
                    {side.live?.savings_percentage && (
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                        -{side.live.savings_percentage}%
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="mb-2.5 text-xs font-bold text-emerald-800">
                    ✓ Disponible en {storeName}
                  </p>
                )}
                <a
                  href={side.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                    accent
                      ? "bg-amber-500 text-stone-950 hover:bg-amber-400"
                      : "bg-stone-900 text-white hover:bg-stone-800"
                  }`}
                >
                  <span>Ver en {storeName}</span>
                  <span>→</span>
                </a>
              </div>
            </div>
          ))}

          <div className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full bg-stone-950 text-amber-400 font-black text-sm border-2 border-amber-400 shadow-lg z-10">
            VS
          </div>
        </div>

        {/* Point-by-point rows */}
        <div className="overflow-hidden rounded-2xl border border-stone-200 divide-y divide-stone-200 text-xs">
          {vsRows.map((r) => (
            <div
              key={r.criterion}
              className="grid grid-cols-1 sm:grid-cols-12 items-center bg-white"
            >
              <div className="sm:col-span-3 bg-stone-50 px-3.5 py-2.5 font-extrabold text-stone-700">
                {r.criterion}
              </div>
              <div
                className={`sm:col-span-4 px-3.5 py-2.5 ${
                  r.winner === "A"
                    ? "bg-emerald-50/70 font-bold text-emerald-950"
                    : "text-stone-700"
                }`}
              >
                {r.winner === "A" && (
                  <span className="mr-1 font-black text-emerald-600">✓</span>
                )}
                {r.valA}
              </div>
              <div
                className={`sm:col-span-5 px-3.5 py-2.5 border-t sm:border-t-0 sm:border-l border-stone-100 ${
                  r.winner === "B"
                    ? "bg-emerald-50/70 font-bold text-emerald-950"
                    : "text-stone-700"
                }`}
              >
                {r.winner === "B" && (
                  <span className="mr-1 font-black text-emerald-600">✓</span>
                )}
                {r.valB}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ==================================================================== */}
      {/* VARIANTE 3: PODIO "TOP 3 POR PERFIL" CON PROS Y CONTRAS              */}
      {/* ==================================================================== */}
      <section
        id="variante-3"
        className="scroll-mt-24 rounded-3xl border-2 border-stone-200 bg-stone-50 p-5 sm:p-7 shadow-md"
      >
        <div className="mb-5">
          <span className="inline-block rounded-full bg-emerald-600 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-white">
            Variante 3 · Podio Top 3 con Pros y Contras
          </span>
          <h3 className="mt-2 text-xl font-extrabold text-stone-900">
            🥇 ¿Cuál Elegir Según Tu Perfil? (Pros y Contras Honestos)
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Estilo Wirecutter / Xataka Selección: incluir 1 contra honesto dispara la confianza y la tasa de clic.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {podiumCards.map((card) => {
            const { live, imgSrc, url, hasPrice, isCutout } = getItem(
              card.product
            );
            return (
              <div
                key={card.product.id}
                className={`flex flex-col justify-between rounded-2xl bg-white p-5 transition ${
                  card.featured
                    ? "border-2 border-amber-500 shadow-lg ring-4 ring-amber-400/15"
                    : "border border-stone-200 shadow-xs"
                }`}
              >
                <div>
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-[11px] font-extrabold ${
                      card.featured
                        ? "bg-amber-500 text-stone-950"
                        : "bg-stone-100 text-stone-800"
                    }`}
                  >
                    {card.tier}
                  </span>

                  <div className="mt-3.5 h-36 w-full overflow-hidden rounded-xl border border-stone-100 bg-white p-2 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgSrc}
                      alt={card.shortName}
                      loading="lazy"
                      className={`h-full w-full rounded-lg ${
                        isCutout ? "object-contain" : "object-cover"
                      }`}
                    />
                  </div>

                  <h4 className="mt-3 text-base font-extrabold text-stone-900 leading-snug">
                    {card.shortName}
                  </h4>

                  <div className="mt-2.5 flex items-baseline justify-between gap-2 rounded-xl bg-stone-50 px-3 py-2 border border-stone-100">
                    {hasPrice ? (
                      <>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-xl font-black text-stone-950">
                            {live?.price_display}
                          </span>
                          {live?.list_price_display && (
                            <span className="text-xs text-stone-400 line-through">
                              {live.list_price_display}
                            </span>
                          )}
                        </div>
                        {live?.savings_percentage && (
                          <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                            -{live.savings_percentage}%
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-xs font-bold text-emerald-800">
                        ✓ Disponible hoy en {storeName}
                      </span>
                    )}
                  </div>

                  {/* Pros */}
                  <div className="mt-3.5">
                    <p className="text-[10px] font-black uppercase tracking-wider text-emerald-700 mb-1.5">
                      Lo mejor
                    </p>
                    <ul className="space-y-1.5 text-xs text-stone-700">
                      {card.pros.map((p) => (
                        <li key={p} className="flex items-start gap-1.5">
                          <span className="font-black text-emerald-600">✓</span>
                          <span className="leading-snug">{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Honest Con */}
                  <div className="mt-3 rounded-xl bg-rose-50/70 border border-rose-100 px-3 py-2 text-xs text-rose-900">
                    <span className="font-black text-rose-600 mr-1">✕</span>
                    <strong>A tener en cuenta:</strong> {card.con}
                  </div>
                </div>

                <a
                  href={url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className={`mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-xs font-extrabold transition ${
                    card.featured
                      ? "bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 hover:from-amber-400 hover:to-amber-500"
                      : "bg-stone-900 text-white hover:bg-stone-800"
                  }`}
                >
                  <span>Ver precio en {storeName}</span>
                  <span>→</span>
                </a>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==================================================================== */}
      {/* VARIANTE 4: MATRIZ TÉCNICA CRUZADA (4 MODELOS × 7 ESPECIFICACIONES)  */}
      {/* ==================================================================== */}
      <section
        id="variante-4"
        className="scroll-mt-24 rounded-3xl border-2 border-stone-200 bg-white p-5 sm:p-7 shadow-md"
      >
        <div className="mb-5">
          <span className="inline-block rounded-full bg-indigo-600 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-white">
            Variante 4 · Matriz Técnica Cruzada
          </span>
          <h3 className="mt-2 text-xl font-extrabold text-stone-900">
            📊 Comparativa Técnica Completa (4 Modelos Cara a Cara)
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Ideal para compradores técnicos que comparan especificaciones exactas (Bluetooth, USB, contrapeso, tracción).
          </p>
        </div>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[680px] border-collapse text-center text-xs">
            <thead>
              <tr className="border-b-2 border-stone-200">
                <th className="py-3 px-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-stone-500 w-40">
                  Especificación
                </th>
                {matrixModels.map((m, idx) => {
                  const { imgSrc, url, isCutout } = getItem(m.product);
                  return (
                    <th
                      key={m.product.id}
                      className={`py-3 px-2.5 align-top ${
                        idx === 0 ? "bg-amber-50/70 rounded-t-2xl" : ""
                      }`}
                    >
                      <a
                        href={url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="mx-auto block h-20 w-24 overflow-hidden rounded-xl border border-stone-200 bg-white p-1"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgSrc}
                          alt={m.shortName}
                          loading="lazy"
                          className={`h-full w-full rounded-lg ${
                            isCutout ? "object-contain" : "object-cover"
                          }`}
                        />
                      </a>
                      <span className="mt-2 block text-xs font-extrabold text-stone-900">
                        {m.shortName}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {/* Price Row */}
              <tr className="bg-stone-50/70">
                <td className="py-3 px-3 text-left font-extrabold text-stone-700">
                  Precio en {storeName}
                </td>
                {matrixModels.map((m, idx) => {
                  const { live, hasPrice } = getItem(m.product);
                  return (
                    <td
                      key={m.product.id}
                      className={`py-3 px-2.5 ${
                        idx === 0 ? "bg-amber-50/70" : ""
                      }`}
                    >
                      {hasPrice ? (
                        <div>
                          <span className="text-sm font-black text-stone-950">
                            {live?.price_display}
                          </span>
                          {live?.savings_percentage && (
                            <span className="ml-1 rounded bg-emerald-600 px-1 py-0.5 text-[9px] font-extrabold text-white">
                              -{live.savings_percentage}%
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="font-bold text-emerald-700">
                          Consultar hoy
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="py-2.5 px-3 text-left font-bold text-stone-600">
                  Tipo de tracción
                </td>
                {matrixModels.map((m, idx) => (
                  <td
                    key={m.product.id}
                    className={`py-2.5 px-2.5 font-semibold text-stone-800 ${
                      idx === 0 ? "bg-amber-50/40" : ""
                    }`}
                  >
                    {m.drive}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-2.5 px-3 text-left font-bold text-stone-600">
                  Velocidades RPM
                </td>
                {matrixModels.map((m, idx) => (
                  <td
                    key={m.product.id}
                    className={`py-2.5 px-2.5 font-semibold text-stone-800 ${
                      idx === 0 ? "bg-amber-50/40" : ""
                    }`}
                  >
                    {m.rpm}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-2.5 px-3 text-left font-bold text-stone-600">
                  Bluetooth integrado
                </td>
                {matrixModels.map((m, idx) => (
                  <td
                    key={m.product.id}
                    className={`py-2.5 px-2.5 ${
                      idx === 0 ? "bg-amber-50/40" : ""
                    }`}
                  >
                    {m.bt ? (
                      <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 font-extrabold text-emerald-800">
                        ✓ Sí
                      </span>
                    ) : (
                      <span className="text-stone-400 font-semibold">— No</span>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-2.5 px-3 text-left font-bold text-stone-600">
                  Salida USB (Digitalizar)
                </td>
                {matrixModels.map((m, idx) => (
                  <td
                    key={m.product.id}
                    className={`py-2.5 px-2.5 ${
                      idx === 0 ? "bg-amber-50/40" : ""
                    }`}
                  >
                    {m.usb ? (
                      <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 font-extrabold text-emerald-800">
                        ✓ Sí
                      </span>
                    ) : (
                      <span className="text-stone-400 font-semibold">— No</span>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-2.5 px-3 text-left font-bold text-stone-600">
                  Contrapeso regulable
                </td>
                {matrixModels.map((m, idx) => (
                  <td
                    key={m.product.id}
                    className={`py-2.5 px-2.5 ${
                      idx === 0 ? "bg-amber-50/40" : ""
                    }`}
                  >
                    {m.counterweight ? (
                      <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 font-extrabold text-emerald-800">
                        ✓ Sí
                      </span>
                    ) : (
                      <span className="text-stone-500 font-medium">
                        Precalibrado
                      </span>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-2.5 px-3 text-left font-bold text-stone-600">
                  Aguja de fábrica
                </td>
                {matrixModels.map((m, idx) => (
                  <td
                    key={m.product.id}
                    className={`py-2.5 px-2.5 font-semibold text-stone-800 ${
                      idx === 0 ? "bg-amber-50/40" : ""
                    }`}
                  >
                    {m.stylus}
                  </td>
                ))}
              </tr>

              {/* CTA Row */}
              <tr>
                <td className="py-3.5 px-3 text-left font-extrabold text-stone-700">
                  Comprar
                </td>
                {matrixModels.map((m, idx) => {
                  const { url } = getItem(m.product);
                  return (
                    <td
                      key={m.product.id}
                      className={`py-3.5 px-2 ${
                        idx === 0 ? "bg-amber-50/70 rounded-b-2xl" : ""
                      }`}
                    >
                      <a
                        href={url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className={`inline-flex w-full items-center justify-center gap-1 rounded-xl px-3 py-2 text-[11px] font-extrabold transition ${
                          idx === 0
                            ? "bg-amber-500 text-stone-950 hover:bg-amber-400"
                            : "bg-stone-900 text-white hover:bg-stone-800"
                        }`}
                      >
                        <span>Ver en Amazon</span>
                        <span>→</span>
                      </a>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* VARIANTE 5: PACK / COMBO "EQUIPO COMPLETO LISTO PARA SONAR"          */}
      {/* ==================================================================== */}
      <section
        id="variante-5"
        className="scroll-mt-24 rounded-3xl border-2 border-amber-400 bg-gradient-to-br from-[#fffdf7] via-[#fdf5e4] to-[#f7e8c8] p-5 sm:p-7 shadow-md"
      >
        <div className="mb-5">
          <span className="inline-block rounded-full bg-amber-600 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-white">
            Variante 5 · Combo &ldquo;Compra Inteligente&rdquo; (2 Comisiones)
          </span>
          <h3 className="mt-2 text-xl font-extrabold text-stone-900">
            🎛️ Pack Recomendado: Tocadiscos + Altavoces Compatibles sin Amplificador
          </h3>
          <p className="text-xs text-stone-600 mt-0.5">
            El AT-LP60X no trae altavoces integrados: mostrar el pack completo duplica el ticket medio en Amazon.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
          {/* Item A */}
          <div className="md:col-span-4 rounded-2xl border border-amber-300/80 bg-white p-4 shadow-xs">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
              1. Tocadiscos Hi-Fi
            </span>
            <div className="mt-2 h-32 w-full rounded-xl bg-white border border-stone-100 p-2 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={comboA.imgSrc}
                alt="Audio-Technica AT-LP60X"
                loading="lazy"
                className={`h-full w-full rounded-lg ${
                  comboA.isCutout ? "object-contain" : "object-cover"
                }`}
              />
            </div>
            <h4 className="mt-2.5 text-sm font-extrabold text-stone-900">
              Audio-Technica AT-LP60X
            </h4>
            <p className="mt-1 text-base font-black text-stone-950">
              {comboA.hasPrice ? comboA.live?.price_display : "Ver precio hoy"}
            </p>
            <a
              href={comboA.url}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="mt-2.5 flex w-full items-center justify-center rounded-xl bg-amber-500 px-3 py-2 text-xs font-extrabold text-stone-950 hover:bg-amber-400 transition"
            >
              Ver tocadiscos →
            </a>
          </div>

          {/* Plus Sign */}
          <div className="md:col-span-1 flex justify-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-900 text-amber-400 text-xl font-black shadow-md">
              +
            </span>
          </div>

          {/* Item B */}
          <div className="md:col-span-4 rounded-2xl border border-amber-300/80 bg-white p-4 shadow-xs">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
              2. Altavoces Activos (42W)
            </span>
            <div className="mt-2 h-32 w-full rounded-xl bg-white border border-stone-100 overflow-hidden flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={comboB.imgSrc}
                alt="Edifier R1280DB"
                loading="lazy"
                className={`h-full w-full ${
                  comboB.isCutout ? "object-contain p-2" : "object-cover"
                }`}
              />
            </div>
            <h4 className="mt-2.5 text-sm font-extrabold text-stone-900">
              Edifier R1280DB (Madera)
            </h4>
            <p className="mt-1 text-base font-black text-stone-950">
              {comboB.hasPrice ? comboB.live?.price_display : "Ver precio hoy"}
            </p>
            <a
              href={comboB.url}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="mt-2.5 flex w-full items-center justify-center rounded-xl bg-stone-900 px-3 py-2 text-xs font-extrabold text-white hover:bg-stone-800 transition"
            >
              Ver altavoces →
            </a>
          </div>

          {/* Total Summary */}
          <div className="md:col-span-2 rounded-2xl bg-stone-950 p-4 text-center text-white shadow-md">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
              = Setup Completo
            </span>
            <p className="mt-1.5 text-xl font-black text-white">
              {comboTotal || "2 en 1"}
            </p>
            <p className="mt-1 text-[10px] text-stone-300 leading-snug">
              Conectas el cable RCA incluido y listo. Sin amplificador aparte.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
