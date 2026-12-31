"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  AmazonProductRecommendation,
  AmazonStoreRegion,
  CATALOG,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";

const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

interface LiveItem {
  asin: string;
  image_large_url?: string | null;
  image_medium_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  detail_page_url?: string | null;
  is_out_of_stock?: boolean;
  fetched_at?: string | null;
}

interface HomeTab {
  id: string;
  label: string;
  products: Array<{
    product: AmazonProductRecommendation;
    reviewHref: string;
  }>;
}

const HOME_TABS: HomeTab[] = [
  {
    id: "top",
    label: "🏆 Top Calidad/Precio",
    products: [
      {
        product: CATALOG.AT_LP60X,
        reviewHref: "/resenas/audio-technica-at-lp60x-analisis-opinion/",
      },
      {
        product: CATALOG.AT_LP120XUSB,
        reviewHref: "/resenas/audio-technica-at-lp120xusb-analisis-opinion/",
      },
      {
        product: CATALOG.VICTROLA_EMPIRE_6IN1,
        reviewHref: "/resenas/victrola-6-en-1-tocadiscos-madera-vintage-analisis/",
      },
    ],
  },
  {
    id: "bluetooth",
    label: "📶 Tocadiscos Bluetooth",
    products: [
      {
        product: CATALOG.AT_LP60XBT,
        reviewHref: "/resenas/audio-technica-at-lp60x-vs-sony-ps-lx310bt-comparativa/",
      },
      {
        product: CATALOG.SONY_PSLX310BT,
        reviewHref: "/resenas/sony-ps-lx310bt-tocadiscos-bluetooth-analisis/",
      },
      {
        product: CATALOG.CROSLEY_CRUISER_PLUS,
        reviewHref: "/resenas/descubre-el-encanto-retro-con-un-tocadiscos-crosley/",
      },
    ],
  },
  {
    id: "altavoces",
    label: "🔊 Altavoces Hi-Fi",
    products: [
      {
        product: CATALOG.EDIFIER_R1280DB,
        reviewHref: "/resenas/edifier-r1280db-mejores-altavoces-para-tocadiscos/",
      },
      {
        product: CATALOG.MARSHALL_ACTON_III,
        reviewHref: "/resenas/descubre-el-tocadiscos-de-vinilo-marshall-calidad-y-estilo-en-uno-solo/",
      },
      {
        product: CATALOG.AT_LP60X,
        reviewHref: "/resenas/encuentra-los-mejores-altavoces-para-tu-tocadiscos-calidad-de-sonido-inigualable/",
      },
    ],
  },
  {
    id: "agujas",
    label: "💎 Agujas y Cuidado",
    products: [
      {
        product: CATALOG.NEEDLE_ATN3600L,
        reviewHref: "/curiosidades/como-saber-cuando-cambiar-la-pua-de-un-tocadiscos-consejos-y-senales/",
      },
      {
        product: CATALOG.NEEDLE_ATVMN95E,
        reviewHref: "/curiosidades/descubre-la-aguja-perfecta-como-saber-que-aguja-comprar-para-tocadiscos/",
      },
      {
        product: CATALOG.CLEANING_KIT_4IN1,
        reviewHref: "/curiosidades/el-arte-de-cuidar-un-tocadiscos-consejos-y-trucos/",
      },
    ],
  },
];

const ALL_HOME_ASINS = Array.from(
  new Set(
    HOME_TABS.flatMap((t) => t.products.map((p) => p.product.asinES)).filter(
      (a): a is string => Boolean(a)
    )
  )
);

function isCutout(src: string): boolean {
  return (
    src.includes("media-amazon.com") ||
    src.includes("ssl-images-amazon.com") ||
    src.includes("Tocadiscos-de-vinilo-") ||
    src.includes("Crosley-CR8017B")
  );
}

export default function HomeAmazonShowcase() {
  const [activeTabId, setActiveTabId] = useState("top");
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [liveItems, setLiveItems] = useState<Record<string, LiveItem>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    fetch(AMAZON_PRODUCTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "bundle",
        country: "ES",
        partner_tag: AMAZON_TAG_ES,
        asins: ALL_HOME_ASINS,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.items && Object.keys(data.items).length > 0) {
          setLiveItems(data.items as Record<string, LiveItem>);
        }
      })
      .catch(() => {});
  }, []);

  const currentTab = HOME_TABS.find((t) => t.id === activeTabId) || HOME_TABS[0];
  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const activeTag = region === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US;

  return (
    <div className="rounded-3xl border-2 border-amber-400/80 bg-gradient-to-br from-[#1c130e] via-[#261810] to-[#17110d] p-6 sm:p-9 text-white shadow-xl">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-white/10 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3.5 py-1 text-xs font-extrabold text-amber-300">
            🛒 Escaparate Oficial Amazon · Actualización Automática ({storeName})
          </span>
          <h2 className="mt-3 font-display text-2xl sm:text-4xl font-extrabold text-white leading-tight">
            Los Tocadiscos y Equipos Más Vendidos Hoy
          </h2>
          <p className="mt-1.5 max-w-2xl text-xs sm:text-sm text-stone-300">
            Compara los modelos recomendados por nuestros análisis técnicos con disponibilidad y ofertas conectadas directamente a Amazon.
          </p>
        </div>

        <div className="inline-flex self-start lg:self-end items-center gap-1 rounded-xl bg-white/10 p-1.5 border border-white/15 text-xs">
          <button
            type="button"
            onClick={() => setRegion("ES")}
            className={`rounded-lg px-3 py-1.5 font-bold transition cursor-pointer ${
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
            className={`rounded-lg px-3 py-1.5 font-bold transition cursor-pointer ${
              region === "US"
                ? "bg-amber-400 text-stone-950"
                : "text-stone-300 hover:text-white"
            }`}
          >
            🇺🇸 Amazon.com
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="mt-5 flex flex-wrap gap-2">
        {HOME_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTabId(tab.id)}
            className={`rounded-full px-4 py-2 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
              activeTabId === tab.id
                ? "bg-amber-400 text-stone-950 shadow-md"
                : "bg-white/10 text-stone-200 hover:bg-white/20 border border-white/10"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3-Column Product Cards */}
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {currentTab.products.map(({ product, reviewHref }, idx) => {
          const live =
            region === "ES" && product.asinES
              ? liveItems[product.asinES] || null
              : null;
          const isOut = Boolean(live?.is_out_of_stock);
          const hasPrice = Boolean(live?.price_display) && !isOut;
          const imgSrc =
            (region === "ES" &&
              (live?.image_large_url || live?.image_medium_url)) ||
            product.fallbackImage ||
            "/images/Tocadiscos-de-vinilo-automatico-con-transmision-de-correa.jpg";
          const url =
            (region === "ES" && live?.detail_page_url) ||
            buildAmazonUrl(product, region);
          const isFirst = idx === 0 && !isOut;

          return (
            <div
              key={product.id}
              className={`flex flex-col justify-between overflow-hidden rounded-2xl bg-white text-stone-900 transition ${
                isFirst
                  ? "border-2 border-amber-400 shadow-lg"
                  : "border border-stone-200"
              }`}
            >
              <div>
                <a
                  href={url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="relative block aspect-[16/10] w-full bg-white border-b border-stone-100 overflow-hidden"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt={product.title}
                    loading="lazy"
                    className={`h-full w-full transition duration-500 hover:scale-105 ${
                      isCutout(imgSrc) ? "object-contain p-3" : "object-cover"
                    }`}
                  />
                  <span
                    className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      isFirst
                        ? "bg-amber-500 text-stone-950"
                        : "bg-stone-900/90 text-amber-300"
                    }`}
                  >
                    {product.badge}
                  </span>
                  {hasPrice &&
                    live?.savings_percentage &&
                    live.savings_percentage > 0 && (
                      <span className="absolute top-2.5 right-2.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                        -{live.savings_percentage}%
                      </span>
                    )}
                </a>

                <div className="p-4 sm:p-5">
                  <h3 className="text-base font-extrabold text-stone-900 leading-snug">
                    {product.shortName || product.title}
                  </h3>
                  <p className="mt-1 text-xs text-stone-600 line-clamp-2">
                    {product.subtitle}
                  </p>

                  <div className="mt-3 rounded-xl bg-stone-50 border border-stone-200/70 px-3 py-2">
                    {isOut ? (
                      <span className="text-xs font-bold text-rose-700">
                        ⚠ Temporalmente sin stock
                      </span>
                    ) : hasPrice ? (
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
                        Ver precio y oferta hoy en {storeName}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 sm:px-5 sm:pb-5 flex flex-col gap-2">
                <a
                  href={url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className={`flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-extrabold transition ${
                    isFirst
                      ? "bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 hover:from-amber-400 hover:to-amber-500"
                      : "bg-stone-900 text-white hover:bg-stone-800"
                  }`}
                >
                  <span>Ver en {storeName}</span>
                  <span>→</span>
                </a>
                <Link
                  href={reviewHref}
                  className="text-center text-[11px] font-bold text-amber-800 hover:text-amber-600 transition"
                >
                  Leer análisis técnico completo →
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-5 text-center text-[11px] text-stone-400">
        * Enlaces oficiales de Afiliado de Amazon ({activeTag}). Los precios y disponibilidad se sincronizan con {storeName}.
      </p>
    </div>
  );
}
