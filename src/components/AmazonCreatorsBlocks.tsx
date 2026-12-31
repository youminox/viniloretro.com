"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  AmazonProductRecommendation,
  AmazonStoreRegion,
  ArticleAmazonBlueprint,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";

const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const SYNC_EVENT = "vr-amazon-creators-sync";

export interface LiveAmazonItem {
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
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
}

export interface LiveVariationItem {
  asin: string;
  title?: string | null;
  label: string;
  detail_page_url: string;
  image_url?: string | null;
  price_amount?: number | null;
  price_display?: string | null;
  savings_percentage?: number | null;
  list_price_display?: string | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
}

interface BundleApiResponse {
  ok: boolean;
  country: "ES" | "US";
  live: boolean;
  reason?: string;
  items: Record<string, LiveAmazonItem>;
  searches: Record<string, LiveAmazonItem[]>;
  dimensions?: string[];
  variations: LiveVariationItem[];
}

interface AmazonCreatorsBlocksProps {
  blueprint: ArticleAmazonBlueprint;
  placement: "top" | "mid" | "bottom" | "sidebar";
}

const bundleCache = new Map<string, Promise<BundleApiResponse>>();

function fetchAmazonBundleES(params: {
  asins: string[];
  searchQueries: string[];
  variationAsin?: string;
}): Promise<BundleApiResponse> {
  const cleanAsins = Array.from(new Set(params.asins.filter(Boolean))).sort();
  const cleanQueries = Array.from(
    new Set(params.searchQueries.map((q) => q.trim()).filter(Boolean))
  ).sort();
  const varAsin = params.variationAsin || "";
  const key = `ES:${AMAZON_TAG_ES}:${cleanAsins.join(",")}|${cleanQueries.join("||")}|${varAsin}`;

  const existing = bundleCache.get(key);
  if (existing) return existing;

  const p = fetch(AMAZON_PRODUCTS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "bundle",
      country: "ES",
      partner_tag: AMAZON_TAG_ES,
      asins: cleanAsins,
      search_queries: cleanQueries,
      variation_asin: varAsin || undefined,
    }),
  })
    .then(async (r) => {
      if (!r.ok) {
        return {
          ok: false,
          country: "ES" as const,
          live: false,
          items: {},
          searches: {},
          variations: [],
        };
      }
      return (await r.json()) as BundleApiResponse;
    })
    .catch(() => ({
      ok: false,
      country: "ES" as const,
      live: false,
      items: {},
      searches: {},
      variations: [],
    }));

  bundleCache.set(key, p);
  return p;
}

function isCutoutImage(src: string): boolean {
  return (
    src.includes("media-amazon.com") ||
    src.includes("ssl-images-amazon.com") ||
    src.includes("Tocadiscos-de-vinilo-") ||
    src.includes("Crosley-CR8017B")
  );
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

// Optional preview dataset activated ONLY when URL explicitly contains ?preview_api=1
function buildPreviewDemoMap(): Record<string, LiveAmazonItem> {
  const nowIso = new Date().toISOString();
  return {
    B07N3XJ66N: {
      asin: "B07N3XJ66N",
      price_amount: 149.0,
      price_display: "149,00 €",
      list_price_display: "179,00 €",
      savings_percentage: 17,
      image_large_url:
        "/images/Tocadiscos-de-vinilo-automatico-con-transmision-de-correa.jpg",
      detail_page_url: `https://www.amazon.es/dp/B07N3XJ66N?tag=${AMAZON_TAG_ES}`,
      in_stock: true,
      is_out_of_stock: false,
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B07N3RFXRL: {
      asin: "B07N3RFXRL",
      price_amount: 199.0,
      price_display: "199,00 €",
      list_price_display: "229,00 €",
      savings_percentage: 13,
      image_large_url:
        "/images/Tocadiscos-de-vinilo-automatico-con-transmision-de-correa.jpg",
      detail_page_url: `https://www.amazon.es/dp/B07N3RFXRL?tag=${AMAZON_TAG_ES}`,
      in_stock: true,
      is_out_of_stock: false,
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B07PBLD4QN: {
      asin: "B07PBLD4QN",
      price_amount: 239.0,
      price_display: "239,00 €",
      list_price_display: "259,00 €",
      savings_percentage: 8,
      image_large_url:
        "/images/sony-ps-lx310bt-tocadiscos-bluetooth-analisis.webp",
      detail_page_url: `https://www.amazon.es/dp/B07PBLD4QN?tag=${AMAZON_TAG_ES}`,
      in_stock: true,
      is_out_of_stock: false,
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B07N3S4X3P: {
      asin: "B07N3S4X3P",
      price_amount: 299.0,
      price_display: "299,00 €",
      list_price_display: "349,00 €",
      savings_percentage: 14,
      image_large_url:
        "/images/audio-technica-at-lp120xusb-analisis-opinion.webp",
      detail_page_url: `https://www.amazon.es/dp/B07N3S4X3P?tag=${AMAZON_TAG_ES}`,
      in_stock: true,
      is_out_of_stock: false,
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B00NQL8Z16: {
      asin: "B00NQL8Z16",
      price_amount: 159.99,
      price_display: "159,99 €",
      list_price_display: "179,99 €",
      savings_percentage: 11,
      image_large_url:
        "/images/Tocadiscos-de-vinilo-de-3-velocidades-con-altavoces-cafe-oscuro.jpg",
      detail_page_url: `https://www.amazon.es/dp/B00NQL8Z16?tag=${AMAZON_TAG_ES}`,
      in_stock: true,
      is_out_of_stock: false,
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B09G8LN8ZT: {
      asin: "B09G8LN8ZT",
      price_amount: 89.99,
      price_display: "89,99 €",
      list_price_display: "109,99 €",
      savings_percentage: 18,
      image_large_url:
        "/images/Crosley-CR8017B-SA-Voyager-Tocadiscos-de-vinilo-portatil.jpg",
      detail_page_url: `https://www.amazon.es/dp/B09G8LN8ZT?tag=${AMAZON_TAG_ES}`,
      in_stock: true,
      is_out_of_stock: false,
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B0719C132V: {
      asin: "B0719C132V",
      price_amount: 129.99,
      price_display: "129,99 €",
      list_price_display: "149,99 €",
      savings_percentage: 13,
      image_large_url:
        "/images/edifier-r1280db-mejores-altavoces-para-tocadiscos.webp",
      detail_page_url: `https://www.amazon.es/dp/B0719C132V?tag=${AMAZON_TAG_ES}`,
      in_stock: true,
      is_out_of_stock: false,
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B0BC27MM5Z: {
      asin: "B0BC27MM5Z",
      price_amount: 249.0,
      price_display: "249,00 €",
      list_price_display: "299,00 €",
      savings_percentage: 17,
      image_large_url: "/images/tocadiscos-altavoz-marshall-setup.webp",
      detail_page_url: `https://www.amazon.es/dp/B0BC27MM5Z?tag=${AMAZON_TAG_ES}`,
      in_stock: true,
      is_out_of_stock: false,
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B00066XTBA: {
      asin: "B00066XTBA",
      price_amount: 24.99,
      price_display: "24,99 €",
      list_price_display: "29,99 €",
      savings_percentage: 17,
      image_large_url:
        "/images/Como-saber-cuando-cambiar-la-pua-de-un-tocadiscos.jpg",
      detail_page_url: `https://www.amazon.es/dp/B00066XTBA?tag=${AMAZON_TAG_ES}`,
      in_stock: true,
      is_out_of_stock: false,
      availability_message: "En stock",
      fetched_at: nowIso,
    },
    B07JXDD39G: {
      asin: "B07JXDD39G",
      price_amount: 34.0,
      price_display: "34,00 €",
      list_price_display: "39,00 €",
      savings_percentage: 13,
      image_large_url:
        "/images/Como-saber-que-aguja-comprar-para-tocadiscos.jpg",
      detail_page_url: `https://www.amazon.es/dp/B07JXDD39G?tag=${AMAZON_TAG_ES}`,
      in_stock: true,
      is_out_of_stock: false,
      availability_message: "En stock",
      fetched_at: nowIso,
    },
  };
}

function StoreTogglePill({
  region,
  onChange,
  dark = false,
}: {
  region: AmazonStoreRegion;
  onChange: (r: AmazonStoreRegion) => void;
  dark?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold border ${
        dark
          ? "bg-white/10 border-white/15 text-stone-300"
          : "bg-white border-stone-200 text-stone-600 shadow-2xs"
      }`}
    >
      <button
        type="button"
        onClick={() => onChange("ES")}
        className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
          region === "ES"
            ? "bg-amber-500 text-stone-950 font-extrabold"
            : dark
              ? "hover:text-white"
              : "hover:text-stone-900"
        }`}
      >
        🇪🇸 ES
      </button>
      <button
        type="button"
        onClick={() => onChange("US")}
        className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
          region === "US"
            ? "bg-amber-500 text-stone-950 font-extrabold"
            : dark
              ? "hover:text-white"
              : "hover:text-stone-900"
        }`}
      >
        🇺🇸 US
      </button>
    </div>
  );
}

export default function AmazonCreatorsBlocks({
  blueprint,
  placement,
}: AmazonCreatorsBlocksProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [bundle, setBundle] = useState<BundleApiResponse | null>(null);
  const [previewParam, setPreviewParam] = useState(false);
  const [simulateApiOn, setSimulateApiOn] = useState(false);
  const [selectedVarIdx, setSelectedVarIdx] = useState(0);

  const bundleParams = useMemo(() => {
    const asins: string[] = [];
    for (const p of blueprint.products) {
      if (p.asinES) asins.push(p.asinES);
    }
    if (blueprint.comboPartner?.asinES) {
      asins.push(blueprint.comboPartner.asinES);
    }
    if (blueprint.vsPair) {
      if (blueprint.vsPair[0].asinES) asins.push(blueprint.vsPair[0].asinES);
      if (blueprint.vsPair[1].asinES) asins.push(blueprint.vsPair[1].asinES);
    }
    const searchQueries: string[] = [];
    if (blueprint.mode === "informational" && blueprint.searchQueryES) {
      searchQueries.push(blueprint.searchQueryES);
    }
    const variationAsin =
      blueprint.mode === "single-product"
        ? blueprint.products[0]?.asinES
        : undefined;
    return { asins, searchQueries, variationAsin };
  }, [blueprint]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hasPreview = params.get("preview_api") === "1";
    setPreviewParam(hasPreview);
    setSimulateApiOn(hasPreview);
    setRegion(hasPreview ? "ES" : detectUserAmazonRegion());

    if (
      bundleParams.asins.length > 0 ||
      bundleParams.searchQueries.length > 0
    ) {
      fetchAmazonBundleES(bundleParams).then((res) => setBundle(res));
    }

    const onSync = (e: Event) => {
      const d = (
        e as CustomEvent<{
          region?: AmazonStoreRegion;
          simulateApiOn?: boolean;
        }>
      ).detail;
      if (d?.region) setRegion(d.region);
      if (typeof d?.simulateApiOn === "boolean") {
        setSimulateApiOn(d.simulateApiOn);
      }
    };
    window.addEventListener(SYNC_EVENT, onSync);
    return () => window.removeEventListener(SYNC_EVENT, onSync);
  }, [bundleParams]);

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

  const demoMap = useMemo(
    () => (simulateApiOn ? buildPreviewDemoMap() : {}),
    [simulateApiOn]
  );

  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const activeTag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;

  const resolveProduct = (prod: AmazonProductRecommendation) => {
    const asin = prod.asinES || "";
    const live =
      region === "ES" && asin
        ? (simulateApiOn && demoMap[asin]) || bundle?.items?.[asin] || null
        : null;
    const isOutOfStock = Boolean(live?.is_out_of_stock);
    const hasPrice = Boolean(live?.price_display) && !isOutOfStock;
    const imgSrc =
      (region === "ES" && (live?.image_large_url || live?.image_medium_url)) ||
      prod.fallbackImage ||
      "/images/El-Renacer-del-Vinilo-La-Magia-de-los-Discos-de-Vinilo.jpg";
    const url =
      (region === "ES" && live?.detail_page_url) ||
      buildAmazonUrl(prod, region);
    return {
      live,
      hasPrice,
      isOutOfStock,
      imgSrc,
      isCutout: isCutoutImage(imgSrc),
      url,
      shortName: prod.shortName || prod.title.split("—")[0].trim(),
    };
  };

  // Live dynamic vinyl search hits for informational articles
  const liveSearchHits: LiveAmazonItem[] = useMemo(() => {
    if (region !== "ES" || !blueprint.searchQueryES) return [];
    return bundle?.searches?.[blueprint.searchQueryES] || [];
  }, [bundle, blueprint.searchQueryES, region]);

  // --------------------------------------------------------------------------
  // SIDEBAR PLACEMENT (Shared across all 4 modes with Out-of-Stock awareness)
  // --------------------------------------------------------------------------
  if (placement === "sidebar") {
    const sidebarItems = blueprint.products.slice(0, 2);
    const updatedStr = formatUpdated(
      sidebarItems.map((p) => resolveProduct(p).live?.fetched_at).find(Boolean)
    );

    return (
      <div className="rounded-2xl border-2 border-amber-400/80 bg-gradient-to-b from-[#fffdf8] to-[#f9f0df] p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
            🛒 {blueprint.mode === "informational" ? "Vinilos y Equipo" : "Oferta Hoy"} · {storeName}
          </span>
          <StoreTogglePill region={region} onChange={updateRegion} />
        </div>

        <div className="space-y-3.5">
          {sidebarItems.map((prod, idx) => {
            const r = resolveProduct(prod);
            const prevOutOfStock =
              idx > 0 && resolveProduct(sidebarItems[0]).isOutOfStock;
            return (
              <div
                key={prod.id}
                className={`rounded-xl border bg-white p-3.5 shadow-2xs ${
                  r.isOutOfStock
                    ? "border-stone-200 opacity-75"
                    : prevOutOfStock
                      ? "border-emerald-400 ring-2 ring-emerald-200"
                      : "border-amber-200/90"
                }`}
              >
                {prevOutOfStock && !r.isOutOfStock && (
                  <span className="mb-1.5 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-black text-emerald-800">
                    ✓ Alternativa en stock recomendada
                  </span>
                )}
                <div className="flex gap-3 items-start">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={r.imgSrc}
                    alt={prod.title}
                    loading="lazy"
                    decoding="async"
                    className={`h-14 w-14 shrink-0 rounded-lg border border-stone-100 ${
                      r.isCutout ? "object-contain bg-white p-1" : "object-cover"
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

                {r.isOutOfStock ? (
                  <p className="mt-2 rounded-lg bg-rose-50 px-2 py-1 text-[10px] font-bold text-rose-700">
                    ⚠ Temporalmente sin stock en {storeName}
                  </p>
                ) : r.hasPrice ? (
                  <div className="mt-2.5 flex items-baseline justify-between gap-2 rounded-lg bg-amber-50/70 px-2.5 py-1.5">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-base font-black text-stone-950">
                        {r.live?.price_display}
                      </span>
                      {r.live?.list_price_display && (
                        <span className="text-[11px] text-stone-400 line-through">
                          {r.live.list_price_display}
                        </span>
                      )}
                    </div>
                    {r.live?.savings_percentage && r.live.savings_percentage > 0 ? (
                      <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                        -{r.live.savings_percentage}%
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
                  href={r.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className={`mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-extrabold transition ${
                    r.isOutOfStock
                      ? "bg-stone-200 text-stone-700 hover:bg-stone-300"
                      : "bg-amber-500 text-stone-950 hover:bg-amber-400"
                  }`}
                >
                  <span>
                    {r.isOutOfStock
                      ? `Ver alternativas en ${storeName}`
                      : r.hasPrice
                        ? `Ver oferta en ${storeName}`
                        : `Ver precio en ${storeName}`}
                  </span>
                  <span>→</span>
                </a>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-[10px] text-stone-500 leading-tight text-center">
          {updatedStr
            ? `Actualizado el ${updatedStr}. Afiliado oficial (${activeTag}).`
            : `Enlaces oficiales de Amazon (${activeTag}).`}
        </p>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // MODE A: SINGLE-PRODUCT (Hero + Variations, Mid Combo Pack, Bottom Matrix)
  // --------------------------------------------------------------------------
  if (blueprint.mode === "single-product") {
    const primary = blueprint.products[0];
    const pRes = resolveProduct(primary);

    // Build variation list (live GetVariations first, else curated defaults)
    const liveVars = region === "ES" ? bundle?.variations || [] : [];
    const variationsUI =
      liveVars.length > 0
        ? liveVars.slice(0, 5).map((v) => ({
            label: v.label,
            url: v.detail_page_url,
            imgSrc: v.image_url || pRes.imgSrc,
            priceDisplay: v.price_display || null,
            listPriceDisplay: v.list_price_display || null,
            savingsPercentage: v.savings_percentage || null,
            isOutOfStock: Boolean(v.is_out_of_stock),
            asin: v.asin,
          }))
        : (primary.defaultVariations || []).map((dv) => {
            const dvLive =
              region === "ES" && dv.asinES
                ? (simulateApiOn && demoMap[dv.asinES]) ||
                  bundle?.items?.[dv.asinES] ||
                  null
                : null;
            const dvUrl =
              (region === "ES" && dvLive?.detail_page_url) ||
              (region === "ES"
                ? dv.asinES
                  ? `https://www.amazon.es/dp/${dv.asinES}?tag=${AMAZON_TAG_ES}`
                  : `https://www.amazon.es/s?k=${encodeURIComponent(dv.queryES)}&tag=${AMAZON_TAG_ES}`
                : dv.asinUS
                  ? `https://www.amazon.com/dp/${dv.asinUS}?tag=${AMAZON_TAG_US}`
                  : `https://www.amazon.com/s?k=${encodeURIComponent(dv.queryUS)}&tag=${AMAZON_TAG_US}`);
            return {
              label: dv.label,
              url: dvUrl,
              imgSrc:
                (region === "ES" &&
                  (dvLive?.image_large_url || dvLive?.image_medium_url)) ||
                dv.image ||
                pRes.imgSrc,
              priceDisplay:
                dvLive && !dvLive.is_out_of_stock
                  ? dvLive.price_display || null
                  : null,
              listPriceDisplay: dvLive?.list_price_display || null,
              savingsPercentage: dvLive?.savings_percentage || null,
              isOutOfStock: Boolean(dvLive?.is_out_of_stock),
              asin: dv.asinES || primary.asinES || "",
            };
          });

    const activeVar = variationsUI[selectedVarIdx] || null;
    const heroUrl = activeVar?.url || pRes.url;
    const heroImg = activeVar?.imgSrc || pRes.imgSrc;
    const heroPrice = activeVar?.priceDisplay ?? (pRes.hasPrice ? pRes.live?.price_display : null);
    const heroListPrice = activeVar?.listPriceDisplay ?? pRes.live?.list_price_display;
    const heroSavings = activeVar?.savingsPercentage ?? pRes.live?.savings_percentage;
    const heroOutOfStock = activeVar ? activeVar.isOutOfStock : pRes.isOutOfStock;
    const updatedStr = formatUpdated(pRes.live?.fetched_at);

    // TOP: Hero Offer Card + Color/Edition Variations Selector + Out-of-Stock Detector
    if (placement === "top") {
      const altProduct = blueprint.products[1];
      const altRes = altProduct ? resolveProduct(altProduct) : null;

      return (
        <section
          aria-label="Ficha rápida de compra en Amazon"
          className="my-7 overflow-hidden rounded-3xl border-2 border-amber-400/90 bg-gradient-to-br from-[#fffdf9] via-[#fdf7ea] to-[#f6ebd5] shadow-lg"
        >
          {previewParam && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-900 px-4 py-2 text-xs text-amber-200 border-b border-amber-400/30">
              <span>
                {simulateApiOn
                  ? "👁️ Vista Previa (?preview_api=1) — Precios simulados post-48h."
                  : "👁️ Modo Real Hoy — Conectado a Supabase."}
              </span>
              <button
                type="button"
                onClick={toggleSimulation}
                className="rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-stone-950 cursor-pointer"
              >
                {simulateApiOn ? "Ver Real Hoy" : "Simular API Activa"}
              </button>
            </div>
          )}

          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-stone-950 shadow-2xs">
                  {primary.badge}
                </span>
                {!heroOutOfStock && heroSavings && heroSavings > 0 && (
                  <span className="inline-flex items-center rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-extrabold text-white">
                    Ahorras {heroSavings}%
                  </span>
                )}
              </div>
              <StoreTogglePill region={region} onChange={updateRegion} />
            </div>

            <div className="grid gap-6 sm:grid-cols-12 sm:items-center">
              <div className="sm:col-span-5">
                <a
                  href={heroUrl}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="group relative block overflow-hidden rounded-2xl border border-amber-200/80 bg-white p-2 shadow-sm"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroImg}
                    alt={primary.title}
                    loading="eager"
                    decoding="async"
                    className={`aspect-[4/3] w-full rounded-xl transition duration-500 group-hover:scale-105 ${
                      isCutoutImage(heroImg)
                        ? "object-contain bg-white p-2"
                        : "object-cover"
                    }`}
                  />
                  {(activeVar?.asin || primary.asinES) && (
                    <span className="absolute bottom-3 left-3 rounded-lg bg-stone-950/85 px-2.5 py-1 text-[10px] font-bold text-amber-300">
                      ASIN: {activeVar?.asin || primary.asinES}
                    </span>
                  )}
                </a>
              </div>

              <div className="sm:col-span-7 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">
                    Ficha Transaccional · Análisis Oficial
                  </p>
                  <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-stone-900 leading-tight">
                    {primary.title}
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-stone-700 leading-relaxed">
                    {primary.subtitle}
                  </p>

                  {/* Interactive Color / Edition Selector (GetVariations + fallback) */}
                  {variationsUI.length > 1 && (
                    <div className="mt-4">
                      <span className="block text-[10px] font-extrabold uppercase tracking-wider text-stone-500 mb-1.5">
                        Acabado / Versión disponible:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {variationsUI.map((v, i) => (
                          <button
                            key={v.label}
                            type="button"
                            onClick={() => setSelectedVarIdx(i)}
                            className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                              selectedVarIdx === i
                                ? "bg-stone-900 text-amber-300 border-stone-900 shadow-2xs"
                                : "bg-white text-stone-700 border-stone-200 hover:border-amber-400"
                            }`}
                          >
                            {v.label}
                            {v.priceDisplay ? ` · ${v.priceDisplay}` : ""}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {primary.quickSpecs && (
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {primary.quickSpecs.map((spec) => (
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

                {/* Price / Out-of-Stock / Hybrid Box */}
                <div className="mt-5 rounded-2xl border border-amber-300/70 bg-white p-4 shadow-2xs">
                  {heroOutOfStock ? (
                    <div className="space-y-2.5">
                      <p className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800">
                        ⚠ Esta versión aparece temporalmente sin stock en {storeName}.
                      </p>
                      {altProduct && altRes && !altRes.isOutOfStock && (
                        <a
                          href={altRes.url}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white hover:bg-emerald-500 transition"
                        >
                          <span>
                            ✓ Alternativa en stock: {altRes.shortName}
                            {altRes.hasPrice ? ` (${altRes.live?.price_display})` : ""} →
                          </span>
                        </a>
                      )}
                    </div>
                  ) : (
                    <>
                      {heroPrice ? (
                        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                          <div className="flex flex-wrap items-baseline gap-2.5">
                            <span className="text-2xl sm:text-3xl font-black text-stone-950 tracking-tight">
                              {heroPrice}
                            </span>
                            {heroListPrice && (
                              <span className="text-sm font-semibold text-stone-400 line-through">
                                {heroListPrice}
                              </span>
                            )}
                          </div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                            ✓ En stock en {storeName}
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-800">
                            <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                            Disponible hoy en {storeName}
                          </span>
                          <span className="text-[11px] font-semibold text-stone-500">
                            Precio y envío en tiempo real en Amazon
                          </span>
                        </div>
                      )}

                      <a
                        href={heroUrl}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3.5 text-sm font-extrabold text-stone-950 shadow-sm transition hover:from-amber-400 hover:to-amber-500 hover:shadow-md"
                      >
                        <span>
                          {heroPrice
                            ? `Comprar ahora en ${storeName}`
                            : `Ver precio y oferta hoy en ${storeName}`}
                        </span>
                        <span>→</span>
                      </a>
                    </>
                  )}

                  <p className="mt-2.5 text-[10px] text-stone-500 text-center leading-snug">
                    {heroPrice && updatedStr
                      ? `Precio actualizado el ${updatedStr} · Puede variar en Amazon (${activeTag}).`
                      : `Enlace oficial de afiliado a ${storeName} (${activeTag}). Sin coste extra para ti.`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      );
    }

    // MID: Variant 5 — Pack / Combo "Compra Inteligente" (2 Comisiones)
    if (placement === "mid" && blueprint.comboPartner) {
      const partner = blueprint.comboPartner;
      const bRes = resolveProduct(partner);
      const comboTotal =
        pRes.live?.price_amount && bRes.live?.price_amount && !pRes.isOutOfStock && !bRes.isOutOfStock
          ? formatEur(pRes.live.price_amount + bRes.live.price_amount)
          : null;

      return (
        <section
          aria-label="Pack recomendado compatible en Amazon"
          className="my-9 rounded-3xl border-2 border-amber-400 bg-gradient-to-br from-[#fffdf7] via-[#fdf5e4] to-[#f7e8c8] p-5 sm:p-6 shadow-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <span className="inline-block rounded-full bg-amber-600 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                🎛️ Combo Compatible Recomendado
              </span>
              <h3 className="mt-1.5 text-lg sm:text-xl font-extrabold text-stone-900">
                Setup Completo Listo para Sonar: {pRes.shortName} + {bRes.shortName}
              </h3>
            </div>
            <StoreTogglePill region={region} onChange={updateRegion} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-11 gap-3.5 items-center">
            <div className="md:col-span-4 rounded-2xl border border-amber-300/80 bg-white p-3.5 shadow-2xs">
              <div className="h-28 w-full rounded-xl bg-white border border-stone-100 p-1.5 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pRes.imgSrc}
                  alt={pRes.shortName}
                  loading="lazy"
                  className={`h-full w-full rounded-lg ${
                    pRes.isCutout ? "object-contain" : "object-cover"
                  }`}
                />
              </div>
              <h4 className="mt-2 text-xs font-extrabold text-stone-900 line-clamp-1">
                {pRes.shortName}
              </h4>
              <p className="mt-0.5 text-sm font-black text-stone-950">
                {pRes.hasPrice ? pRes.live?.price_display : `Disponible en ${storeName}`}
              </p>
              <a
                href={pRes.url}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="mt-2 flex w-full items-center justify-center rounded-xl bg-amber-500 px-3 py-2 text-xs font-extrabold text-stone-950 hover:bg-amber-400 transition"
              >
                Ver equipo →
              </a>
            </div>

            <div className="md:col-span-1 flex justify-center">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-900 text-amber-400 text-lg font-black shadow">
                +
              </span>
            </div>

            <div className="md:col-span-4 rounded-2xl border border-amber-300/80 bg-white p-3.5 shadow-2xs">
              <div className="h-28 w-full rounded-xl bg-white border border-stone-100 overflow-hidden flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={bRes.imgSrc}
                  alt={bRes.shortName}
                  loading="lazy"
                  className={`h-full w-full ${
                    bRes.isCutout ? "object-contain p-1.5" : "object-cover"
                  }`}
                />
              </div>
              <h4 className="mt-2 text-xs font-extrabold text-stone-900 line-clamp-1">
                {bRes.shortName}
              </h4>
              <p className="mt-0.5 text-sm font-black text-stone-950">
                {bRes.hasPrice ? bRes.live?.price_display : `Disponible en ${storeName}`}
              </p>
              <a
                href={bRes.url}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="mt-2 flex w-full items-center justify-center rounded-xl bg-stone-900 px-3 py-2 text-xs font-extrabold text-white hover:bg-stone-800 transition"
              >
                Ver complemento →
              </a>
            </div>

            <div className="md:col-span-2 rounded-2xl bg-stone-950 p-3.5 text-center text-white shadow-md">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                = Pack 2 en 1
              </span>
              <p className="mt-1 text-lg font-black text-white">
                {comboTotal || "100% Compatible"}
              </p>
              <p className="mt-1 text-[10px] text-stone-300 leading-snug">
                Conexión directa sin equipos extra.
              </p>
            </div>
          </div>
        </section>
      );
    }

    // BOTTOM: Variant 4 — Cross Tech Matrix vs Direct Rivals
    if (placement === "bottom") {
      const matrixModels = blueprint.products.slice(0, 4);
      const anyUpdated = formatUpdated(
        matrixModels.map((m) => resolveProduct(m).live?.fetched_at).find(Boolean)
      );

      return (
        <section
          aria-label="Comparativa técnica frente a alternativas en Amazon"
          className="my-12 rounded-3xl border-2 border-stone-200 bg-white p-5 sm:p-7 shadow-lg"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <span className="inline-block rounded-full bg-stone-900 px-3 py-0.5 text-[11px] font-extrabold text-amber-300">
                📊 Comparativa Técnica · {storeName}
              </span>
              <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-stone-900">
                {blueprint.sectionTitle}
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-stone-600">
                {blueprint.sectionSubtitle}
              </p>
            </div>
            <StoreTogglePill region={region} onChange={updateRegion} />
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[640px] border-collapse text-center text-xs">
              <thead>
                <tr className="border-b-2 border-stone-200">
                  <th className="py-3 px-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-stone-500 w-36">
                    Criterio
                  </th>
                  {matrixModels.map((m, idx) => {
                    const r = resolveProduct(m);
                    return (
                      <th
                        key={m.id}
                        className={`py-3 px-2.5 align-top ${
                          idx === 0 ? "bg-amber-50/70 rounded-t-2xl" : ""
                        }`}
                      >
                        <a
                          href={r.url}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="mx-auto block h-20 w-24 overflow-hidden rounded-xl border border-stone-200 bg-white p-1"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={r.imgSrc}
                            alt={r.shortName}
                            loading="lazy"
                            className={`h-full w-full rounded-lg ${
                              r.isCutout ? "object-contain" : "object-cover"
                            }`}
                          />
                        </a>
                        <span className="mt-2 block text-xs font-extrabold text-stone-900">
                          {r.shortName}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                <tr className="bg-stone-50/70">
                  <td className="py-3 px-3 text-left font-extrabold text-stone-700">
                    Precio hoy
                  </td>
                  {matrixModels.map((m, idx) => {
                    const r = resolveProduct(m);
                    return (
                      <td
                        key={m.id}
                        className={`py-3 px-2.5 ${idx === 0 ? "bg-amber-50/70" : ""}`}
                      >
                        {r.isOutOfStock ? (
                          <span className="font-bold text-rose-600">Sin stock</span>
                        ) : r.hasPrice ? (
                          <div>
                            <span className="text-sm font-black text-stone-950">
                              {r.live?.price_display}
                            </span>
                            {r.live?.savings_percentage && r.live.savings_percentage > 0 && (
                              <span className="ml-1 rounded bg-emerald-600 px-1 py-0.5 text-[9px] font-extrabold text-white">
                                -{r.live.savings_percentage}%
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="font-bold text-emerald-700">Consultar hoy</span>
                        )}
                      </td>
                    );
                  })}
                </tr>

                {[0, 1, 2].map((specIdx) => (
                  <tr key={specIdx}>
                    <td className="py-2.5 px-3 text-left font-bold text-stone-600">
                      {matrixModels[0]?.quickSpecs?.[specIdx]?.label || `Clave ${specIdx + 1}`}
                    </td>
                    {matrixModels.map((m, idx) => (
                      <td
                        key={m.id}
                        className={`py-2.5 px-2.5 font-semibold text-stone-800 ${
                          idx === 0 ? "bg-amber-50/40" : ""
                        }`}
                      >
                        {m.quickSpecs?.[specIdx]?.value || m.features[specIdx]?.slice(0, 38) || "—"}
                      </td>
                    ))}
                  </tr>
                ))}

                <tr>
                  <td className="py-2.5 px-3 text-left font-bold text-stone-600">
                    Ideal para
                  </td>
                  {matrixModels.map((m, idx) => (
                    <td
                      key={m.id}
                      className={`py-2.5 px-2.5 text-[11px] text-stone-700 ${
                        idx === 0 ? "bg-amber-50/40" : ""
                      }`}
                    >
                      {m.idealFor || m.badge}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="py-3.5 px-3 text-left font-extrabold text-stone-700">
                    Enlace
                  </td>
                  {matrixModels.map((m, idx) => {
                    const r = resolveProduct(m);
                    return (
                      <td
                        key={m.id}
                        className={`py-3.5 px-2 ${
                          idx === 0 ? "bg-amber-50/70 rounded-b-2xl" : ""
                        }`}
                      >
                        <a
                          href={r.url}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className={`inline-flex w-full items-center justify-center gap-1 rounded-xl px-3 py-2 text-[11px] font-extrabold transition ${
                            idx === 0
                              ? "bg-amber-500 text-stone-950 hover:bg-amber-400"
                              : "bg-stone-900 text-white hover:bg-stone-800"
                          }`}
                        >
                          <span>Ver oferta</span>
                          <span>→</span>
                        </a>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-center text-[10px] text-stone-400">
            {anyUpdated
              ? `Precios actualizados el ${anyUpdated}. Afiliado oficial Amazon (${activeTag}).`
              : `En calidad de Afiliado de Amazon (${activeTag}), ViniloRetro.com obtiene ingresos por compras adscritas.`}
          </p>
        </section>
      );
    }
  }

  // --------------------------------------------------------------------------
  // MODE B: VS-COMPARISON (Top Head-to-Head Duel, Mid Quick CTA, Bottom Podium)
  // --------------------------------------------------------------------------
  if (blueprint.mode === "vs-comparison" && blueprint.vsPair) {
    const [prodA, prodB] = blueprint.vsPair;
    const rA = resolveProduct(prodA);
    const rB = resolveProduct(prodB);

    if (placement === "top") {
      const vsRows = [
        {
          criterion: "Precio actual",
          valA: rA.hasPrice ? `${rA.live?.price_display} (Mejor precio)` : "Gama económica",
          valB: rB.hasPrice ? rB.live?.price_display || "Consultar" : "Gama media-alta",
          winner: "A" as const,
        },
        {
          criterion: "Funcionamiento",
          valA: "100% Automático (Start/Stop)",
          valB: "100% Automático en 1 paso",
          winner: "TIE" as const,
        },
        {
          criterion: "Bluetooth",
          valA: "No (versión cable RCA)",
          valB: "Sí (Bluetooth en 1 botón)",
          winner: "B" as const,
        },
        {
          criterion: "Ganancia de audio",
          valA: "Previo Phono / Line estándar",
          valB: "3 niveles (Bajo / Medio / Alto)",
          winner: "B" as const,
        },
        {
          criterion: "Aguja de repuesto",
          valA: "Diamante ATN3600L (económica)",
          valB: "Diamante integrada compatible",
          winner: "A" as const,
        },
      ];

      return (
        <section
          aria-label="Comparativa cara a cara en Amazon"
          className="my-7 rounded-3xl border-2 border-amber-400 bg-gradient-to-b from-[#fffdf8] to-white p-5 sm:p-7 shadow-lg"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <span className="inline-block rounded-full bg-stone-900 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
                ⚔️ Duelo Cara a Cara · {storeName}
              </span>
              <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-stone-900">
                {rA.shortName} vs. {rB.shortName}
              </h2>
            </div>
            <StoreTogglePill region={region} onChange={updateRegion} />
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            {[
              { r: rA, p: prodA, label: "🏆 Ganador Calidad/Precio", accent: true },
              { r: rB, p: prodB, label: "✨ Ganador Bluetooth", accent: false },
            ].map(({ r, p, label, accent }) => (
              <div
                key={p.id}
                className={`rounded-2xl border-2 p-4 flex flex-col justify-between ${
                  accent ? "border-amber-400 bg-amber-50/40" : "border-stone-200 bg-stone-50/50"
                }`}
              >
                <div>
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      accent ? "bg-amber-500 text-stone-950" : "bg-stone-800 text-white"
                    }`}
                  >
                    {label}
                  </span>
                  <div className="mt-3 h-36 w-full overflow-hidden rounded-xl border border-stone-200 bg-white p-2 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.imgSrc}
                      alt={r.shortName}
                      loading="eager"
                      className={`h-full w-full rounded-lg ${
                        r.isCutout ? "object-contain" : "object-cover"
                      }`}
                    />
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-stone-900">
                    {r.shortName}
                  </h3>
                </div>
                <div className="mt-3 pt-3 border-t border-stone-200/70">
                  {r.hasPrice ? (
                    <div className="flex items-baseline justify-between gap-2 mb-2.5">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-stone-950">
                          {r.live?.price_display}
                        </span>
                        {r.live?.list_price_display && (
                          <span className="text-xs text-stone-400 line-through">
                            {r.live.list_price_display}
                          </span>
                        )}
                      </div>
                      {r.live?.savings_percentage && (
                        <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                          -{r.live.savings_percentage}%
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="mb-2.5 text-xs font-bold text-emerald-800">
                      ✓ Disponible hoy en {storeName}
                    </p>
                  )}
                  <a
                    href={r.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                      accent
                        ? "bg-amber-500 text-stone-950 hover:bg-amber-400"
                        : "bg-stone-900 text-white hover:bg-stone-800"
                    }`}
                  >
                    <span>Ver oferta en {storeName}</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            ))}
            <div className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-11 w-11 items-center justify-center rounded-full bg-stone-950 text-amber-400 font-black text-sm border-2 border-amber-400 shadow-lg z-10">
              VS
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-stone-200 divide-y divide-stone-200 text-xs">
            {vsRows.map((row) => (
              <div
                key={row.criterion}
                className="grid grid-cols-1 sm:grid-cols-12 items-center bg-white"
              >
                <div className="sm:col-span-3 bg-stone-50 px-3.5 py-2.5 font-extrabold text-stone-700">
                  {row.criterion}
                </div>
                <div
                  className={`sm:col-span-4 px-3.5 py-2.5 ${
                    row.winner === "A"
                      ? "bg-emerald-50/70 font-bold text-emerald-950"
                      : "text-stone-700"
                  }`}
                >
                  {row.winner === "A" && (
                    <span className="mr-1 font-black text-emerald-600">✓</span>
                  )}
                  {row.valA}
                </div>
                <div
                  className={`sm:col-span-5 px-3.5 py-2.5 border-t sm:border-t-0 sm:border-l border-stone-100 ${
                    row.winner === "B"
                      ? "bg-emerald-50/70 font-bold text-emerald-950"
                      : "text-stone-700"
                  }`}
                >
                  {row.winner === "B" && (
                    <span className="mr-1 font-black text-emerald-600">✓</span>
                  )}
                  {row.valB}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }
  }

  // --------------------------------------------------------------------------
  // MODE C: TOP-RANKING (Top Ranking Table, Mid/Bottom Editorial Podium + Matrix)
  // --------------------------------------------------------------------------
  if (blueprint.mode === "top-ranking" && placement === "top") {
    const rows = blueprint.products.slice(0, 5);
    const anyUpdated = formatUpdated(
      rows.map((p) => resolveProduct(p).live?.fetched_at).find(Boolean)
    );

    return (
      <section
        aria-label="Tabla comparativa de mejores modelos en Amazon"
        className="my-7 rounded-3xl border-2 border-amber-400/90 bg-white p-5 sm:p-7 shadow-lg"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <span className="inline-block rounded-full bg-amber-500 px-3 py-0.5 text-[11px] font-black uppercase tracking-wider text-stone-950">
              🏆 Tabla Comparativa Rápida · {storeName}
            </span>
            <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-stone-900">
              {blueprint.sectionTitle}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-stone-600">
              {blueprint.sectionSubtitle}
            </p>
          </div>
          <StoreTogglePill region={region} onChange={updateRegion} />
        </div>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full min-w-[660px] border-collapse text-left">
            <thead>
              <tr className="border-b-2 border-stone-200 bg-stone-50 text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                <th className="py-3 pl-3 pr-2">Modelo</th>
                <th className="py-3 px-3">Ideal para</th>
                <th className="py-3 px-3">Clave técnica</th>
                <th className="py-3 px-3 text-right">Precio hoy</th>
                <th className="py-3 pl-3 pr-3 text-center">Oferta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-sm">
              {rows.map((prod, idx) => {
                const r = resolveProduct(prod);
                const isTop = idx === 0 && !r.isOutOfStock;
                return (
                  <tr
                    key={prod.id}
                    className={`transition hover:bg-amber-50/40 ${
                      r.isOutOfStock
                        ? "opacity-65 bg-stone-50"
                        : isTop
                          ? "bg-amber-50/60"
                          : ""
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
                          {idx + 1}
                        </span>
                        <a
                          href={r.url}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-white p-1"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={r.imgSrc}
                            alt={r.shortName}
                            loading="eager"
                            className={`h-full w-full rounded-lg ${
                              r.isCutout ? "object-contain" : "object-cover"
                            }`}
                          />
                        </a>
                        <div className="min-w-0">
                          <span className="inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-900">
                            {prod.badge}
                          </span>
                          <a
                            href={r.url}
                            target="_blank"
                            rel="nofollow sponsored noopener noreferrer"
                            className="mt-0.5 block font-extrabold text-stone-900 hover:text-amber-700 leading-snug"
                          >
                            {r.shortName}
                          </a>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-xs font-medium text-stone-700 max-w-[180px]">
                      {prod.idealFor || prod.subtitle.slice(0, 68)}
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="inline-block rounded-lg bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-700">
                        {prod.quickSpecs
                          ? prod.quickSpecs.map((s) => s.value).slice(0, 2).join(" · ")
                          : prod.features[0]?.slice(0, 42)}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      {r.isOutOfStock ? (
                        <span className="text-xs font-bold text-rose-600">
                          Sin stock
                        </span>
                      ) : r.hasPrice ? (
                        <div>
                          <div className="text-base font-black text-stone-950">
                            {r.live?.price_display}
                          </div>
                          <div className="flex items-center justify-end gap-1.5 mt-0.5">
                            {r.live?.list_price_display && (
                              <span className="text-[11px] text-stone-400 line-through">
                                {r.live.list_price_display}
                              </span>
                            )}
                            {r.live?.savings_percentage &&
                              r.live.savings_percentage > 0 && (
                                <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                  -{r.live.savings_percentage}%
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
                        href={r.url}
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
          {anyUpdated
            ? `Precios consultados el ${anyUpdated} en ${storeName} (${activeTag}).`
            : `Enlaces oficiales de afiliado ${storeName} (${activeTag}).`}
        </p>
      </section>
    );
  }

  // --------------------------------------------------------------------------
  // MID PLACEMENT FOR TOP-RANKING, VS-COMPARISON & INFORMATIONAL
  // --------------------------------------------------------------------------
  if (placement === "mid") {
    // Informational mid card: uses live SearchItems hit if available!
    const topLiveSearch =
      blueprint.mode === "informational" ? liveSearchHits[0] : null;
    const primary = blueprint.products[0];
    const r = resolveProduct(primary);

    const cardTitle = topLiveSearch?.title || primary.title;
    const cardImg =
      topLiveSearch?.image_large_url ||
      topLiveSearch?.image_medium_url ||
      r.imgSrc;
    const cardUrl = topLiveSearch?.detail_page_url || r.url;
    const cardPrice =
      topLiveSearch?.price_display || (r.hasPrice ? r.live?.price_display : null);
    const cardListPrice =
      topLiveSearch?.list_price_display || r.live?.list_price_display;
    const cardSavings =
      topLiveSearch?.savings_percentage || r.live?.savings_percentage;

    return (
      <aside
        aria-label="Recomendación destacada en Amazon"
        className="my-9 rounded-2xl border-2 border-amber-400/85 bg-gradient-to-r from-[#fffdf9] via-[#fdf7ea] to-[#f8edd6] p-4 sm:p-5 shadow-md"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <a
            href={cardUrl}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="shrink-0 overflow-hidden rounded-xl border border-amber-200 bg-white w-full sm:w-28 h-36 sm:h-24"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cardImg}
              alt={cardTitle}
              loading="lazy"
              decoding="async"
              className={`h-full w-full ${
                isCutoutImage(cardImg) ? "object-contain p-1.5" : "object-cover"
              }`}
            />
          </a>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block rounded-full bg-amber-500/20 border border-amber-400/60 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-950">
                {primary.badge}
              </span>
              {cardSavings && cardSavings > 0 && (
                <span className="inline-block rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                  -{cardSavings}%
                </span>
              )}
            </div>
            <h3 className="mt-1.5 text-base font-extrabold text-stone-900 leading-snug line-clamp-2">
              {cardTitle}
            </h3>
            {cardPrice ? (
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-lg font-black text-stone-950">
                  {cardPrice}
                </span>
                {cardListPrice && (
                  <span className="text-xs text-stone-400 line-through">
                    {cardListPrice}
                  </span>
                )}
                <span className="text-[11px] font-bold text-emerald-700">
                  · En stock en {storeName}
                </span>
              </div>
            ) : (
              <p className="mt-1 text-xs text-stone-600">
                {primary.subtitle}
              </p>
            )}
          </div>

          <div className="sm:shrink-0">
            <a
              href={cardUrl}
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
  // BOTTOM PLACEMENT:
  // - TOP-RANKING & VS-COMPARISON: Editorial Podium Top 3 with Pros & Honest Con
  // - INFORMATIONAL: Dynamic Artist/Decade Vinyl LP Showcase (SearchItems + Hybrid)
  // --------------------------------------------------------------------------
  if (placement === "bottom") {
    // Informational: If live SearchItems returned real vinyl LPs, showcase them directly!
    if (blueprint.mode === "informational" && liveSearchHits.length > 0) {
      const updatedStr = formatUpdated(liveSearchHits[0]?.fetched_at);
      return (
        <section
          aria-label="Discos de vinilo LP disponibles en Amazon"
          className="my-12 rounded-3xl border-2 border-amber-400/85 bg-gradient-to-br from-[#1c130e] via-[#261810] to-[#17110d] p-6 sm:p-8 text-white shadow-xl"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-300">
                💿 Ediciones en Vinilo LP en Vivo · {storeName}
              </span>
              <h2 className="mt-2 text-xl sm:text-2xl font-extrabold text-white">
                {blueprint.sectionTitle}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-stone-300">
                Discos reales disponibles hoy en {storeName} encontrados automáticamente para este artículo:
              </p>
            </div>
            <StoreTogglePill region={region} onChange={updateRegion} dark />
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {liveSearchHits.slice(0, 3).map((item, idx) => (
              <div
                key={item.asin}
                className="flex flex-col justify-between overflow-hidden rounded-2xl bg-white text-stone-900 border border-stone-200 shadow-md"
              >
                <div>
                  <a
                    href={item.detail_page_url || `https://www.amazon.es/dp/${item.asin}?tag=${AMAZON_TAG_ES}`}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="relative block aspect-square w-full bg-white p-4 border-b border-stone-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        item.image_large_url ||
                        item.image_medium_url ||
                        "/images/El-Renacer-del-Vinilo-La-Magia-de-los-Discos-de-Vinilo.jpg"
                      }
                      alt={item.title || "Disco de vinilo LP"}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-extrabold text-stone-950">
                      #{idx + 1} En Stock
                    </span>
                    {item.savings_percentage && item.savings_percentage > 0 && (
                      <span className="absolute top-2.5 right-2.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                        -{item.savings_percentage}%
                      </span>
                    )}
                  </a>
                  <div className="p-4">
                    <h3 className="text-sm font-extrabold text-stone-900 line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    {item.price_display && (
                      <div className="mt-2.5 flex items-baseline gap-2">
                        <span className="text-xl font-black text-stone-950">
                          {item.price_display}
                        </span>
                        {item.list_price_display && (
                          <span className="text-xs text-stone-400 line-through">
                            {item.list_price_display}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="px-4 pb-4">
                  <a
                    href={item.detail_page_url || `https://www.amazon.es/dp/${item.asin}?tag=${AMAZON_TAG_ES}`}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-extrabold text-stone-950 hover:bg-amber-400 transition"
                  >
                    <span>Ver vinilo en {storeName}</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-5 text-center text-[11px] text-stone-400">
            {updatedStr
              ? `* Precios consultados el ${updatedStr} en ${storeName} (${activeTag}). Pueden variar en Amazon.`
              : `* En calidad de Afiliado de Amazon (${activeTag}), ViniloRetro.com obtiene ingresos por compras adscritas.`}
          </p>
        </section>
      );
    }

    // Editorial Top 3 Podium with Pros & Honest Con (for top-ranking, vs-comparison & informational fallback)
    const podiumItems = blueprint.products.slice(0, 3);
    const anyUpdated = formatUpdated(
      podiumItems.map((p) => resolveProduct(p).live?.fetched_at).find(Boolean)
    );

    return (
      <section
        aria-label="Selección recomendada en Amazon"
        className="my-12 rounded-3xl border-2 border-amber-400/85 bg-gradient-to-br from-[#1c130e] via-[#261810] to-[#17110d] p-6 sm:p-8 text-white shadow-xl"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold text-amber-300">
              🛒 Selección Oficial Vinilo Retro · {storeName}
            </span>
            <h2 className="mt-2.5 text-xl sm:text-2xl font-extrabold text-white">
              {blueprint.sectionTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-stone-300">
              {blueprint.sectionSubtitle}
            </p>
          </div>
          <StoreTogglePill region={region} onChange={updateRegion} dark />
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {podiumItems.map((product, index) => {
            const r = resolveProduct(product);
            const isFeatured = index === 0 && !r.isOutOfStock;

            return (
              <div
                key={product.id}
                className={`flex flex-col justify-between overflow-hidden rounded-2xl transition ${
                  r.isOutOfStock
                    ? "bg-stone-100 text-stone-700 border border-stone-300 opacity-80"
                    : isFeatured
                      ? "bg-gradient-to-b from-amber-50 to-white text-stone-900 border-2 border-amber-400 shadow-lg"
                      : "bg-white/95 text-stone-900 border border-stone-200"
                }`}
              >
                <div>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="relative block aspect-[16/10] w-full overflow-hidden bg-white border-b border-stone-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.imgSrc}
                      alt={product.title}
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full transition duration-500 hover:scale-105 ${
                        r.isCutout ? "object-contain p-3" : "object-cover"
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
                    {r.hasPrice &&
                      r.live?.savings_percentage &&
                      r.live.savings_percentage > 0 && (
                        <span className="absolute top-2.5 right-2.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                          -{r.live.savings_percentage}%
                        </span>
                      )}
                  </a>

                  <div className="p-4 sm:p-5">
                    <h3 className="text-base font-extrabold text-stone-900 leading-snug">
                      {product.title}
                    </h3>

                    <div className="mt-3 rounded-xl border border-stone-200/80 bg-stone-50 px-3 py-2">
                      {r.isOutOfStock ? (
                        <span className="text-xs font-bold text-rose-700">
                          ⚠ Temporalmente sin stock
                        </span>
                      ) : r.hasPrice ? (
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-xl font-black text-stone-950">
                              {r.live?.price_display}
                            </span>
                            {r.live?.list_price_display && (
                              <span className="text-xs text-stone-400 line-through">
                                {r.live.list_price_display}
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
                          Consultar oferta hoy en {storeName}
                        </span>
                      )}
                    </div>

                    <ul className="mt-3 space-y-1.5 text-xs text-stone-700">
                      {(product.pros || product.features).slice(0, 3).map((feat) => (
                        <li key={feat} className="flex items-start gap-1.5">
                          <span className="text-emerald-600 font-black">✓</span>
                          <span className="leading-snug">{feat}</span>
                        </li>
                      ))}
                    </ul>

                    {product.con && (
                      <div className="mt-3 rounded-xl bg-rose-50/70 border border-rose-100 px-2.5 py-2 text-[11px] text-rose-900">
                        <span className="font-black text-rose-600 mr-1">✕</span>
                        <strong>A tener en cuenta:</strong> {product.con}
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-1">
                  <a
                    href={r.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-extrabold transition shadow-xs ${
                      isFeatured
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 hover:from-amber-400 hover:to-amber-500"
                        : "bg-stone-900 text-white hover:bg-stone-800"
                    }`}
                  >
                    <span>
                      {r.hasPrice ? `Ver oferta en ${storeName}` : product.ctaLabel}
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
            ? `* Precios consultados el ${anyUpdated}. Los precios y disponibilidad pueden variar en Amazon. Afiliado oficial (${activeTag}).`
            : `* En calidad de Afiliado de Amazon (${activeTag}), ViniloRetro.com obtiene ingresos por las compras adscritas sin coste adicional para ti. Tienda: ${storeName}.`}
        </p>
      </section>
    );
  }

  return null;
}
