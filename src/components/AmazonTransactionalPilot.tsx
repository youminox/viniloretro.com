"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  AmazonProductRecommendation,
  AmazonStoreRegion,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";

const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const SYNC_EVENT = "vr-amazon-pilot-sync";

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
  merchant_name?: string | null;
  fetched_at?: string | null;
}

interface AmazonProductsApiResponse {
  ok: boolean;
  country: "ES" | "US";
  live: boolean;
  cached?: boolean;
  reason?: string;
  items: Record<string, LiveAmazonItem>;
}

interface AmazonTransactionalPilotProps {
  variant: "hero" | "inline" | "comparison" | "sidebar";
  sectionTitle: string;
  sectionSubtitle: string;
  products: [
    AmazonProductRecommendation,
    AmazonProductRecommendation,
    AmazonProductRecommendation,
  ];
}

// Module-level deduplication cache so hero, inline, comparison & sidebar share 1 HTTP request
const inflightRequests = new Map<string, Promise<AmazonProductsApiResponse>>();

function fetchAmazonProductsES(
  asins: string[],
  partnerTag: string
): Promise<AmazonProductsApiResponse> {
  const cleanAsins = Array.from(new Set(asins.filter(Boolean))).sort();
  const cacheKey = `ES:${partnerTag}:${cleanAsins.join(",")}`;
  const existing = inflightRequests.get(cacheKey);
  if (existing) return existing;

  const promise = fetch(AMAZON_PRODUCTS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      country: "ES",
      partner_tag: partnerTag,
      asins: cleanAsins,
    }),
  })
    .then(async (res) => {
      if (!res.ok) {
        return {
          ok: false,
          country: "ES" as const,
          live: false,
          reason: `http_${res.status}`,
          items: {},
        };
      }
      return (await res.json()) as AmazonProductsApiResponse;
    })
    .catch(() => ({
      ok: false,
      country: "ES" as const,
      live: false,
      reason: "network_error",
      items: {},
    }));

  inflightRequests.set(cacheKey, promise);
  return promise;
}

// Demo preview dataset shown ONLY when ?preview_api=1 is explicitly present in the URL
function buildPreviewDemoItems(): Record<string, LiveAmazonItem> {
  const nowIso = new Date().toISOString();
  return {
    B07N3XJ66N: {
      asin: "B07N3XJ66N",
      title: "Audio-Technica AT-LP60X — Tocadiscos Automático de Correa Hi-Fi",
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
      availability_message: "En stock · Envío rápido Amazon",
      merchant_name: "Amazon.es",
      fetched_at: nowIso,
    },
    B07N3RFXRL: {
      asin: "B07N3RFXRL",
      title: "Audio-Technica AT-LP60XBT — Tocadiscos Automático Bluetooth aptX",
      detail_page_url: `https://www.amazon.es/dp/B07N3RFXRL?tag=${AMAZON_TAG_ES}`,
      image_large_url:
        "/images/audio-technica-at-lp60x-vs-sony-ps-lx310bt-comparativa.webp",
      image_medium_url:
        "/images/audio-technica-at-lp60x-vs-sony-ps-lx310bt-comparativa.webp",
      price_amount: 199.0,
      price_currency: "EUR",
      price_display: "199,00 €",
      savings_amount: 30.0,
      savings_percentage: 13,
      list_price_display: "229,00 €",
      availability_type: "IN_STOCK",
      availability_message: "En stock · Envío rápido Amazon",
      merchant_name: "Amazon.es",
      fetched_at: nowIso,
    },
    B0719C132V: {
      asin: "B0719C132V",
      title: "Edifier R1280DB — Altavoces Activos 42W RMS Madera + Bluetooth",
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
      availability_message: "En stock · Envío rápido Amazon",
      merchant_name: "Amazon.es",
      fetched_at: nowIso,
    },
  };
}

function isProductCutout(src: string): boolean {
  return (
    src.includes("media-amazon.com") ||
    src.includes("ssl-images-amazon.com") ||
    src.includes("Tocadiscos-de-vinilo-") ||
    src.includes("Crosley-CR8017B")
  );
}

function formatUpdatedTimestamp(iso?: string | null): string {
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

export default function AmazonTransactionalPilot({
  variant,
  sectionTitle,
  sectionSubtitle,
  products,
}: AmazonTransactionalPilotProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [liveItems, setLiveItems] = useState<Record<string, LiveAmazonItem>>(
    {}
  );
  const [previewParamActive, setPreviewParamActive] = useState(false);
  const [simulateApiOn, setSimulateApiOn] = useState(false);

  const asinsES = useMemo(
    () =>
      products
        .map((p) => p.asinES)
        .filter((a): a is string => Boolean(a && a.length === 10)),
    [products]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hasPreview = params.get("preview_api") === "1";
    setPreviewParamActive(hasPreview);
    setSimulateApiOn(hasPreview);
    setRegion(hasPreview ? "ES" : detectUserAmazonRegion());

    if (asinsES.length > 0) {
      fetchAmazonProductsES(asinsES, AMAZON_TAG_ES).then((res) => {
        if (res?.items && Object.keys(res.items).length > 0) {
          setLiveItems(res.items);
        }
      });
    }

    const onSync = (e: Event) => {
      const detail = (e as CustomEvent<{
        region?: AmazonStoreRegion;
        simulateApiOn?: boolean;
      }>).detail;
      if (detail?.region) setRegion(detail.region);
      if (typeof detail?.simulateApiOn === "boolean") {
        setSimulateApiOn(detail.simulateApiOn);
      }
    };
    window.addEventListener(SYNC_EVENT, onSync);
    return () => window.removeEventListener(SYNC_EVENT, onSync);
  }, [asinsES]);

  const updateRegion = (next: AmazonStoreRegion) => {
    setRegion(next);
    window.dispatchEvent(
      new CustomEvent(SYNC_EVENT, { detail: { region: next } })
    );
  };

  const toggleSimulation = () => {
    const next = !simulateApiOn;
    setSimulateApiOn(next);
    if (next && region !== "ES") {
      setRegion("ES");
      window.dispatchEvent(
        new CustomEvent(SYNC_EVENT, {
          detail: { simulateApiOn: next, region: "ES" },
        })
      );
      return;
    }
    window.dispatchEvent(
      new CustomEvent(SYNC_EVENT, { detail: { simulateApiOn: next } })
    );
  };

  const demoItems = useMemo(
    () => (simulateApiOn ? buildPreviewDemoItems() : {}),
    [simulateApiOn]
  );

  const getProductLive = (
    product: AmazonProductRecommendation
  ): LiveAmazonItem | null => {
    if (region !== "ES" || !product.asinES) return null;
    if (simulateApiOn && demoItems[product.asinES]) {
      return demoItems[product.asinES];
    }
    return liveItems[product.asinES] || null;
  };

  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const activeTag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;
  const primaryProduct = products[0];

  // --------------------------------------------------------------------------
  // 1. HERO VARIANT (Top-of-article quick verdict & live offer showcase)
  // --------------------------------------------------------------------------
  if (variant === "hero") {
    const live = getProductLive(primaryProduct);
    const hasPrice = Boolean(live?.price_display);
    const url =
      (region === "ES" && live?.detail_page_url) ||
      buildAmazonUrl(primaryProduct, region);
    const imageSrc =
      (region === "ES" && (live?.image_large_url || live?.image_medium_url)) ||
      primaryProduct.fallbackImage ||
      "/images/audio-technica-at-lp60x-analisis-opinion.webp";
    const updatedStr = formatUpdatedTimestamp(live?.fetched_at);

    return (
      <section
        aria-label="Ficha rápida de compra en Amazon"
        className="my-7 overflow-hidden rounded-3xl border-2 border-amber-400/90 bg-gradient-to-br from-[#fffdf9] via-[#fdf7ea] to-[#f6ebd5] shadow-lg"
      >
        {previewParamActive && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-900 px-4 py-2.5 text-xs text-amber-200 border-b border-amber-400/30">
            <span className="font-semibold">
              {simulateApiOn
                ? "👁️ Modo Vista Previa (?preview_api=1) — Simulación de cómo se ven precios, descuentos y stock cuando Amazon active el catálogo (post-48h)."
                : "👁️ Modo Real Hoy — Conectado a Supabase (respaldo híbrido activo mientras Amazon finaliza las 48h)."}
            </span>
            <button
              type="button"
              onClick={toggleSimulation}
              className="rounded-lg bg-amber-400 px-3 py-1 text-[11px] font-extrabold text-stone-950 transition hover:bg-amber-300 cursor-pointer"
            >
              {simulateApiOn
                ? "Ver Estado Real Hoy"
                : "Simular API Activa (Post-48h)"}
            </button>
          </div>
        )}

        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-stone-950 shadow-2xs">
                {primaryProduct.badge}
              </span>
              {hasPrice && live?.savings_percentage && live.savings_percentage > 0 && (
                <span className="inline-flex items-center rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-extrabold text-white">
                  Ahorras {live.savings_percentage}%
                </span>
              )}
            </div>

            <div className="inline-flex items-center gap-1 rounded-full bg-white/95 border border-stone-200 px-2.5 py-1 text-xs font-bold text-stone-600 shadow-2xs">
              <span className="text-[11px] text-stone-500 mr-0.5">Tienda:</span>
              <button
                type="button"
                onClick={() => updateRegion("ES")}
                className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
                  region === "ES"
                    ? "bg-amber-500 text-stone-950 font-extrabold"
                    : "hover:text-stone-900"
                }`}
              >
                🇪🇸 Amazon.es
              </button>
              <button
                type="button"
                onClick={() => updateRegion("US")}
                className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
                  region === "US"
                    ? "bg-amber-500 text-stone-950 font-extrabold"
                    : "hover:text-stone-900"
                }`}
              >
                🇺🇸 Amazon.com
              </button>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-12 sm:items-center">
            {/* Visual Product Frame */}
            <div className="sm:col-span-5">
              <a
                href={url}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="group relative block overflow-hidden rounded-2xl border border-amber-200/80 bg-white p-2 shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageSrc}
                  alt={primaryProduct.title}
                  loading="eager"
                  decoding="async"
                  className={`aspect-[4/3] w-full rounded-xl transition duration-500 group-hover:scale-105 ${
                    isProductCutout(imageSrc)
                      ? "object-contain bg-white p-2"
                      : "object-cover"
                  }`}
                />
                <span className="absolute bottom-3 left-3 rounded-lg bg-stone-950/85 px-2.5 py-1 text-[10px] font-bold text-amber-300 backdrop-blur-xs">
                  ASIN: {region === "ES" ? primaryProduct.asinES : primaryProduct.asinUS}
                </span>
              </a>
            </div>

            {/* Details + Live Price + CTA */}
            <div className="sm:col-span-7 flex flex-col justify-between">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
                  Ficha Transaccional · Mejor Opción Calidad-Precio
                </p>
                <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-stone-900 leading-tight">
                  {primaryProduct.title}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-stone-700 leading-relaxed">
                  {primaryProduct.subtitle}
                </p>

                {primaryProduct.quickSpecs && (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {primaryProduct.quickSpecs.map((spec) => (
                      <div
                        key={spec.label}
                        className="rounded-xl border border-amber-200/80 bg-white/90 px-2.5 py-2"
                      >
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-500">
                          {spec.label}
                        </span>
                        <span className="mt-0.5 block text-[11px] font-extrabold text-stone-900 leading-tight">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Price & Availability Block (Smart Hybrid) */}
              <div className="mt-5 rounded-2xl border border-amber-300/70 bg-white p-4 shadow-2xs">
                {hasPrice ? (
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="text-2xl sm:text-3xl font-black text-stone-950 tracking-tight">
                        {live?.price_display}
                      </span>
                      {live?.list_price_display && (
                        <span className="text-sm font-semibold text-stone-400 line-through">
                          {live.list_price_display}
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                      ✓ {live?.availability_message || `En stock en ${storeName}`}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                      <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                      Disponible hoy en {storeName}
                    </span>
                    <span className="text-[11px] font-semibold text-stone-500">
                      Precio y envío en vivo en Amazon
                    </span>
                  </div>
                )}

                <a
                  href={url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3.5 text-sm font-extrabold text-stone-950 shadow-sm transition hover:from-amber-400 hover:to-amber-500 hover:shadow-md"
                >
                  <span>
                    {hasPrice
                      ? `Comprar ahora en ${storeName}`
                      : `Ver precio y oferta hoy en ${storeName}`}
                  </span>
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                    />
                  </svg>
                </a>

                <p className="mt-2.5 text-[10px] text-stone-500 text-center leading-snug">
                  {hasPrice && updatedStr
                    ? `Precio actualizado el ${updatedStr} · Los precios y disponibilidad pueden variar en Amazon (${activeTag}).`
                    : `Enlace oficial de afiliado a ${storeName} (${activeTag}). Sin coste extra para ti.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // --------------------------------------------------------------------------
  // 2. INLINE VARIANT (Mid-article visual quick card)
  // --------------------------------------------------------------------------
  if (variant === "inline") {
    const live = getProductLive(primaryProduct);
    const hasPrice = Boolean(live?.price_display);
    const url =
      (region === "ES" && live?.detail_page_url) ||
      buildAmazonUrl(primaryProduct, region);
    const imageSrc =
      (region === "ES" && (live?.image_medium_url || live?.image_large_url)) ||
      primaryProduct.fallbackImage ||
      "/images/audio-technica-at-lp60x-analisis-opinion.webp";

    return (
      <aside
        aria-label="Oferta destacada en Amazon"
        className="my-9 rounded-2xl border-2 border-amber-400/85 bg-gradient-to-r from-[#fffdf9] via-[#fdf7ea] to-[#f8edd6] p-4 sm:p-5 shadow-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <a
            href={url}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="shrink-0 overflow-hidden rounded-xl border border-amber-200 bg-white w-full sm:w-28 h-36 sm:h-24"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc}
              alt={primaryProduct.title}
              loading="lazy"
              decoding="async"
              className={`h-full w-full ${
                isProductCutout(imageSrc)
                  ? "object-contain bg-white p-1"
                  : "object-cover"
              }`}
            />
          </a>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block rounded-full bg-amber-500/20 border border-amber-400/60 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-950">
                {primaryProduct.badge}
              </span>
              {hasPrice && live?.savings_percentage && live.savings_percentage > 0 && (
                <span className="inline-block rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                  -{live.savings_percentage}%
                </span>
              )}
            </div>
            <h3 className="mt-1.5 text-base font-extrabold text-stone-900 leading-snug">
              {primaryProduct.title}
            </h3>
            {hasPrice ? (
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-lg font-black text-stone-950">
                  {live?.price_display}
                </span>
                {live?.list_price_display && (
                  <span className="text-xs text-stone-400 line-through">
                    {live.list_price_display}
                  </span>
                )}
                <span className="text-[11px] font-bold text-emerald-700">
                  · En stock
                </span>
              </div>
            ) : (
              <p className="mt-1 text-xs text-stone-600">
                Consulta stock y precio actualizado de hoy en {storeName}.
              </p>
            )}
          </div>

          <div className="sm:shrink-0">
            <a
              href={url}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3 text-sm font-extrabold text-stone-950 shadow-sm transition hover:from-amber-400 hover:to-amber-500"
            >
              <span>Ver en {storeName}</span>
              <span>→</span>
            </a>
          </div>
        </div>
      </aside>
    );
  }

  // --------------------------------------------------------------------------
  // 3. SIDEBAR VARIANT (Sticky mini-card with product thumbnail & live price)
  // --------------------------------------------------------------------------
  if (variant === "sidebar") {
    const firstUpdated = formatUpdatedTimestamp(
      getProductLive(products[0])?.fetched_at
    );

    return (
      <div className="rounded-2xl border-2 border-amber-400/80 bg-gradient-to-b from-[#fffdf8] to-[#f9f0df] p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
            🛒 Oferta en {storeName}
          </span>
          <div className="inline-flex items-center gap-1 text-[10px] font-bold text-stone-600 bg-white px-2 py-0.5 rounded-full border border-stone-200">
            <button
              type="button"
              onClick={() => updateRegion("ES")}
              className={`cursor-pointer ${
                region === "ES" ? "text-amber-700 font-extrabold underline" : ""
              }`}
            >
              🇪🇸 ES
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => updateRegion("US")}
              className={`cursor-pointer ${
                region === "US" ? "text-amber-700 font-extrabold underline" : ""
              }`}
            >
              🇺🇸 US
            </button>
          </div>
        </div>

        <div className="space-y-3.5">
          {products.slice(0, 2).map((prod) => {
            const live = getProductLive(prod);
            const hasPrice = Boolean(live?.price_display);
            const url =
              (region === "ES" && live?.detail_page_url) ||
              buildAmazonUrl(prod, region);
            const imgSrc =
              (region === "ES" &&
                (live?.image_medium_url || live?.image_large_url)) ||
              prod.fallbackImage ||
              "/images/audio-technica-at-lp60x-analisis-opinion.webp";

            return (
              <div
                key={prod.id}
                className="rounded-xl border border-amber-200/90 bg-white p-3.5 shadow-2xs"
              >
                <div className="flex gap-3 items-start">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt={prod.title}
                    loading="lazy"
                    decoding="async"
                    className={`h-14 w-14 shrink-0 rounded-lg border border-stone-100 ${
                      isProductCutout(imgSrc)
                        ? "object-contain bg-white p-1"
                        : "object-cover"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-md bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-900">
                      {prod.badge}
                    </span>
                    <h4 className="mt-1 text-xs font-extrabold text-stone-900 leading-snug line-clamp-2">
                      {prod.title}
                    </h4>
                  </div>
                </div>

                {hasPrice ? (
                  <div className="mt-2.5 flex items-baseline justify-between gap-2 rounded-lg bg-amber-50/70 px-2.5 py-1.5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-black text-stone-950">
                        {live?.price_display}
                      </span>
                      {live?.list_price_display && (
                        <span className="text-[11px] text-stone-400 line-through">
                          {live.list_price_display}
                        </span>
                      )}
                    </div>
                    {live?.savings_percentage && live.savings_percentage > 0 ? (
                      <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                        -{live.savings_percentage}%
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-emerald-700">
                        En stock
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-[11px] font-semibold text-emerald-800">
                    ✓ Disponible hoy en {storeName}
                  </p>
                )}

                <a
                  href={url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-extrabold text-stone-950 transition hover:bg-amber-400"
                >
                  <span>
                    {hasPrice ? `Ver oferta en ${storeName}` : `Ver precio en ${storeName}`}
                  </span>
                  <span>→</span>
                </a>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-[10px] text-stone-500 leading-tight text-center">
          {firstUpdated
            ? `Actualizado el ${firstUpdated}. Afiliado oficial (${activeTag}).`
            : `Enlaces de afiliado oficial de Amazon (${activeTag}).`}
        </p>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 4. COMPARISON VARIANT (3-product visual comparison showcase)
  // --------------------------------------------------------------------------
  const anyUpdated = formatUpdatedTimestamp(
    products.map((p) => getProductLive(p)?.fetched_at).find(Boolean)
  );

  return (
    <section
      aria-label="Comparativa visual de opciones en Amazon"
      className="my-12 rounded-3xl border-2 border-amber-400/85 bg-gradient-to-br from-[#1c130e] via-[#261810] to-[#17110d] p-6 sm:p-8 text-white shadow-xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-300">
            🛒 Comparativa Visual Oficial · {storeName}
          </span>
          <h2 className="mt-2.5 text-xl sm:text-2xl font-extrabold text-white">
            {sectionTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-stone-300">
            {sectionSubtitle}
          </p>
        </div>

        <div className="shrink-0 self-start sm:self-center rounded-xl bg-white/10 p-1.5 border border-white/15 text-xs">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => updateRegion("ES")}
              className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                region === "ES"
                  ? "bg-amber-400 text-stone-950 shadow-2xs"
                  : "text-stone-300 hover:text-white"
              }`}
            >
              🇪🇸 Amazon.es
            </button>
            <button
              type="button"
              onClick={() => updateRegion("US")}
              className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                region === "US"
                  ? "bg-amber-400 text-stone-950 shadow-2xs"
                  : "text-stone-300 hover:text-white"
              }`}
            >
              🇺🇸 Amazon.com
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {products.map((product, index) => {
          const live = getProductLive(product);
          const hasPrice = Boolean(live?.price_display);
          const url =
            (region === "ES" && live?.detail_page_url) ||
            buildAmazonUrl(product, region);
          const imgSrc =
            (region === "ES" &&
              (live?.image_large_url || live?.image_medium_url)) ||
            product.fallbackImage ||
            "/images/audio-technica-at-lp60x-analisis-opinion.webp";
          const isFeatured = index === 0;

          return (
            <div
              key={product.id}
              className={`flex flex-col justify-between overflow-hidden rounded-2xl transition ${
                isFeatured
                  ? "bg-gradient-to-b from-amber-50 to-white text-stone-900 border-2 border-amber-400 shadow-lg"
                  : "bg-white/95 text-stone-900 border border-stone-200"
              }`}
            >
              <div>
                {/* Product Image Header */}
                <a
                  href={url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="relative block aspect-[16/10] w-full overflow-hidden bg-stone-100"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt={product.title}
                    loading="lazy"
                    decoding="async"
                    className={`h-full w-full transition duration-500 hover:scale-105 ${
                      isProductCutout(imgSrc)
                        ? "object-contain bg-white p-3"
                        : "object-cover"
                    }`}
                  />
                  <span
                    className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold shadow-xs ${
                      isFeatured
                        ? "bg-amber-500 text-stone-950"
                        : "bg-stone-900/90 text-amber-300"
                    }`}
                  >
                    {product.badge}
                  </span>
                  {hasPrice &&
                    live?.savings_percentage &&
                    live.savings_percentage > 0 && (
                      <span className="absolute top-2.5 right-2.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                        -{live.savings_percentage}%
                      </span>
                    )}
                </a>

                <div className="p-4 sm:p-5">
                  <h3 className="text-base font-extrabold text-stone-900 leading-snug">
                    {product.title}
                  </h3>

                  {/* Live Price / Hybrid Availability */}
                  <div className="mt-3 rounded-xl border border-stone-200/80 bg-stone-50 px-3 py-2">
                    {hasPrice ? (
                      <div className="flex items-baseline justify-between gap-2">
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
                        <span className="text-[10px] font-extrabold text-emerald-700">
                          ✓ En stock
                        </span>
                      </div>
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        Consultar oferta actual en {storeName}
                      </span>
                    )}
                  </div>

                  {/* Quick Specs Comparison Table */}
                  {product.quickSpecs && (
                    <dl className="mt-3 divide-y divide-stone-100 text-xs">
                      {product.quickSpecs.map((spec) => (
                        <div
                          key={spec.label}
                          className="flex items-center justify-between gap-2 py-1.5"
                        >
                          <dt className="font-semibold text-stone-500">
                            {spec.label}
                          </dt>
                          <dd className="font-bold text-stone-900 text-right">
                            {spec.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <ul className="mt-3 space-y-1.5 border-t border-stone-200/80 pt-3 text-xs text-stone-700">
                    {product.features.slice(0, 2).map((feat) => (
                      <li key={feat} className="flex items-start gap-1.5">
                        <span className="text-amber-600 font-extrabold">✓</span>
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-1">
                <a
                  href={url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-extrabold transition shadow-xs ${
                    isFeatured
                      ? "bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 hover:from-amber-400 hover:to-amber-500"
                      : "bg-stone-900 text-white hover:bg-stone-800"
                  }`}
                >
                  <span>
                    {hasPrice ? `Ver oferta en ${storeName}` : product.ctaLabel}
                  </span>
                  <span>→</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-5 text-center text-[11px] text-stone-400">
        {anyUpdated
          ? `* Precios consultados el ${anyUpdated}. Los precios y la disponibilidad en Amazon pueden cambiar en cualquier momento. En calidad de Afiliado de Amazon (${activeTag}), ViniloRetro.com obtiene ingresos por las compras adscritas.`
          : `* En calidad de Afiliado de Amazon (${activeTag}), ViniloRetro.com obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables sin coste adicional para ti. Tienda detectada: ${storeName}.`}
      </p>
    </section>
  );
}
