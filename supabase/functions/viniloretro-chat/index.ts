import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-sync-key",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const SITE = "https://viniloretro.com";
const AMAZON_TAG_ES = "viniloretro-21";
const AMAZON_TAG_US = "viniloretro-20";
const ALLOWED_MODELS = ["gpt-4o-mini", "gpt-4o"];

export interface ArticleRow {
  slug: string;
  title: string;
  category: string;
  category_name: string;
  excerpt: string | null;
  featured_image: string | null;
  read_time: string | null;
  search_text: string | null;
}

export interface ArticleCard {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  image: string;
  readTime: string;
  excerpt: string;
}

export interface ChatProductCard {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  asin?: string;
  priceDisplay: string | null;
  listPriceDisplay: string | null;
  savingsPercentage: number | null;
  inStock: boolean;
  isOutOfStock?: boolean;
  urlES: string;
  urlUS: string;
  ctaLabel: string;
}

interface CatalogSeed {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  shortSpecs: string;
  image: string;
  asinES?: string;
  asinUS?: string;
  queryES: string;
  queryUS: string;
  ctaLabel: string;
}

const CHAT_AMAZON_CATALOG: Record<string, CatalogSeed> = {
  "at-lp60x": {
    id: "at-lp60x",
    badge: "🏆 #1 Calidad/Precio",
    title: "Audio-Technica AT-LP60X — Tocadiscos Automático Hi-Fi",
    subtitle: "Correa automática, previo Phono integrado y aguja de diamante ATN3600L.",
    shortSpecs: "Automático · RCA + Phono · Diamante ATN3600L",
    image: `${SITE}/images/Tocadiscos-de-vinilo-automatico-con-transmision-de-correa.jpg`,
    asinES: "B07N3XJ66N",
    asinUS: "B07N3XJ66N",
    queryES: "Audio-Technica AT-LP60X tocadiscos",
    queryUS: "Audio-Technica AT-LP60X turntable",
    ctaLabel: "Ver oferta en Amazon",
  },
  "at-lp60xbt": {
    id: "at-lp60xbt",
    badge: "📶 Mejor Bluetooth",
    title: "Audio-Technica AT-LP60XBT — Tocadiscos Bluetooth aptX",
    subtitle: "Sonido Hi-Fi sin cables a bocinas/auriculares Bluetooth + salida RCA.",
    shortSpecs: "Bluetooth 5.0 aptX · Automático · Diamante ATN3600L",
    image: `${SITE}/images/Tocadiscos-de-vinilo-automatico-con-transmision-de-correa.jpg`,
    asinES: "B07N3RFXRL",
    asinUS: "B07N3RFXRL",
    queryES: "Audio-Technica AT-LP60XBT tocadiscos bluetooth",
    queryUS: "Audio-Technica AT-LP60XBT Bluetooth turntable",
    ctaLabel: "Ver oferta en Amazon",
  },
  "sony-pslx310bt": {
    id: "sony-pslx310bt",
    badge: "✨ Minimalista Bluetooth",
    title: "Sony PS-LX310BT — Giradiscos Automático con Bluetooth",
    subtitle: "Emparejamiento en 1 botón, 3 niveles de ganancia y brazo de aluminio.",
    shortSpecs: "Bluetooth + USB + RCA · 3 ganancias · Automático",
    image: `${SITE}/images/sony-ps-lx310bt-tocadiscos-bluetooth-analisis.webp`,
    asinES: "B07PBLD4QN",
    asinUS: "B07PBLD4QN",
    queryES: "Sony PS-LX310BT tocadiscos bluetooth",
    queryUS: "Sony PS-LX310BT turntable",
    ctaLabel: "Ver oferta en Amazon",
  },
  "at-lp120xusb": {
    id: "at-lp120xusb",
    badge: "🎛️ Nivel Pro / Coleccionista",
    title: "Audio-Technica AT-LP120XUSB — Tracción Directa Profesional",
    subtitle: "Contrapeso regulable, aguja elíptica AT-VM95E y salida USB.",
    shortSpecs: "Tracción Directa · Aguja Elíptica · USB + Phono",
    image: `${SITE}/images/audio-technica-at-lp120xusb-analisis-opinion.webp`,
    asinES: "B07N3S4X3P",
    asinUS: "B07N3S4X3P",
    queryES: "Audio-Technica AT-LP120XUSB tocadiscos",
    queryUS: "Audio-Technica AT-LP120XUSB turntable",
    ctaLabel: "Ver precio en Amazon",
  },
  "victrola-6in1": {
    id: "victrola-6in1",
    badge: "📻 Vintage en Madera",
    title: "Victrola 6-en-1 Nostalgic — Centro Musical de Madera",
    subtitle: "Vinilo 3 velocidades, CD, Cassette, Radio FM, Bluetooth y altavoces integrados.",
    shortSpecs: "6-en-1 · Altavoces integrados · Acabado madera",
    image: `${SITE}/images/Tocadiscos-de-vinilo-de-3-velocidades-con-altavoces-cafe-oscuro.jpg`,
    asinES: "B00NQL8Z16",
    asinUS: "B00NQL8Z16",
    queryES: "Victrola 6-in-1 tocadiscos madera retro",
    queryUS: "Victrola 6-in-1 Nostalgic Wood Record Player",
    ctaLabel: "Ver precio en Amazon",
  },
  "crosley-cruiser-plus": {
    id: "crosley-cruiser-plus",
    badge: "🧳 Maletín Portátil Retro",
    title: "Crosley Cruiser Plus — Tocadiscos Maletín Bluetooth",
    subtitle: "Portátil con altavoces integrados, 3 velocidades y salida Bluetooth.",
    shortSpecs: "Maletín portátil · Bluetooth In/Out · 33/45/78 RPM",
    image: `${SITE}/images/Crosley-CR8017B-SA-Voyager-Tocadiscos-de-vinilo-portatil.jpg`,
    asinES: "B09G8LN8ZT",
    asinUS: "B09G8LN8ZT",
    queryES: "Crosley Cruiser Plus tocadiscos maletin",
    queryUS: "Crosley Cruiser Plus Vintage Turntable",
    ctaLabel: "Ver colores en Amazon",
  },
  "edifier-r1280db": {
    id: "edifier-r1280db",
    badge: "🔊 Mejores Altavoces",
    title: "Edifier R1280DB — Altavoces Activos en Madera (42W RMS)",
    subtitle: "Conexión directa RCA a tu tocadiscos sin amplificador + Bluetooth y óptica.",
    shortSpecs: "42W RMS · 2x RCA + Bluetooth + Óptica · Madera MDF",
    image: `${SITE}/images/edifier-r1280db-mejores-altavoces-para-tocadiscos.webp`,
    asinES: "B0719C132V",
    asinUS: "B0719C132V",
    queryES: "Edifier R1280DB altavoces activos tocadiscos",
    queryUS: "Edifier R1280DB Powered Bluetooth Bookshelf Speakers",
    ctaLabel: "Ver altavoces en Amazon",
  },
  "marshall-acton-iii": {
    id: "marshall-acton-iii",
    badge: "🎸 Altavoz Rockero",
    title: "Marshall Acton III — Altavoz Bluetooth y Entrada 3.5 mm",
    subtitle: "Estética de amplificador clásico con entrada analógica para tocadiscos.",
    shortSpecs: "Entrada 3.5 mm + Bluetooth 5.2 · Controles latón",
    image: `${SITE}/images/tocadiscos-altavoz-marshall-setup.webp`,
    asinES: "B0BC27MM5Z",
    asinUS: "B0BC27MM5Z",
    queryES: "Marshall Acton III altavoz",
    queryUS: "Marshall Acton III Bluetooth Speaker",
    ctaLabel: "Ver oferta en Amazon",
  },
  "needle-atn3600l": {
    id: "needle-atn3600l",
    badge: "💎 Aguja Oficial #1",
    title: "Audio-Technica ATN3600L — Aguja de Diamante Original",
    subtitle: "Hasta 1.000 h de vida útil para AT-LP60X, Sony PS-LX310BT y compatibles.",
    shortSpecs: "Punta diamante 0.6 mil · Instalación clic 10 seg",
    image: `${SITE}/images/Como-saber-cuando-cambiar-la-pua-de-un-tocadiscos.jpg`,
    asinES: "B00066XTBA",
    asinUS: "B00066XTBA",
    queryES: "Audio-Technica ATN3600L aguja tocadiscos",
    queryUS: "Audio-Technica ATN3600L replacement stylus",
    ctaLabel: "Ver repuesto en Amazon",
  },
  "needle-atvmn95e": {
    id: "needle-atvmn95e",
    badge: "🟢 Aguja Elíptica Hi-Fi",
    title: "Audio-Technica AT-VMN95E — Aguja Elíptica Verde",
    subtitle: "Repuesto elíptico para AT-LP120X y serie VM95 con mayor detalle en agudos.",
    shortSpecs: "Diamante elíptico 0.3x0.7 mil · Serie VM95",
    image: `${SITE}/images/Como-saber-que-aguja-comprar-para-tocadiscos.jpg`,
    asinES: "B07JXDD39G",
    asinUS: "B07JXDD39G",
    queryES: "Audio-Technica AT-VMN95E aguja eliptica",
    queryUS: "Audio-Technica AT-VMN95E Elliptical Replacement Stylus",
    ctaLabel: "Ver repuesto en Amazon",
  },
  "needle-universal-pack": {
    id: "needle-universal-pack",
    badge: "🔧 Pack x4 Universal",
    title: "Pack de 4 Agujas Universales (Crosley, Victrola, Prixton)",
    subtitle: "Repuesto compatible con el 90% de los tocadiscos maletín y vintage.",
    shortSpecs: "4 púas en estuche · Crosley / Victrola / Lauson",
    image: `${SITE}/images/Como-saber-si-la-aguja-del-tocadiscos-esta-mala.jpg`,
    queryES: "agujas repuesto tocadiscos pack 4 Crosley Victrola",
    queryUS: "turntable replacement needles pack of 4 Crosley Victrola",
    ctaLabel: "Ver pack en Amazon",
  },
  "cleaning-kit-4in1": {
    id: "cleaning-kit-4in1",
    badge: "✨ Kit Limpieza 4-en-1",
    title: "Kit Profesional de Limpieza 4 en 1 para Vinilos y Aguja",
    subtitle: "Cepillo terciopelo antiestático + líquido sin alcohol + cepillo de púa.",
    shortSpecs: "Elimina polvo y estática · Cuida LPs y aguja",
    image: `${SITE}/images/Como-cuidar-un-tocadiscos.jpg`,
    queryES: "kit limpieza discos vinilo cepillo terciopelo liquido",
    queryUS: "vinyl record cleaning kit velvet brush alcohol free",
    ctaLabel: "Ver kit en Amazon",
  },
};

function calculateCostUsd(
  model: string,
  promptTokens: number,
  completionTokens: number
): number {
  if (model.includes("mini")) {
    return Number(
      (promptTokens * 0.00000015 + completionTokens * 0.0000006).toFixed(6)
    );
  }
  return Number(
    (promptTokens * 0.0000025 + completionTokens * 0.00001).toFixed(6)
  );
}

const norm = (s: string) =>
  (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const STOPWORDS = new Set([
  "como", "cual", "cuales", "que", "quien", "quienes", "donde", "cuando", "por",
  "para", "con", "sin", "una", "uno", "unos", "unas", "los", "las", "del", "al",
  "hola", "buenas", "buenos", "dias", "tardes", "noches", "quiero", "puedo",
  "saber", "dime", "favor", "recomienda", "recomendame", "mejor", "mejores",
  "sobre", "este", "esta", "estos", "estas", "mas", "muy", "hay", "tiene",
  "tienen", "son", "fue", "eran", "todo", "todos", "toda", "todas", "guia", "pagina"
]);

const SYNONYMS: Record<string, string[]> = {
  tornamesa: ["tocadiscos", "vinilo"],
  tornamesas: ["tocadiscos", "vinilo"],
  giradiscos: ["tocadiscos", "vinilo"],
  picu: ["tocadiscos", "maquinas"],
  fonografo: ["tocadiscos", "maquinas"],
  gramofono: ["tocadiscos", "maquinas"],
  pua: ["aguja", "pua", "capsula"],
  puas: ["aguja", "pua", "capsula"],
  aguja: ["aguja", "pua", "capsula"],
  agujas: ["aguja", "pua", "capsula"],
  bocinas: ["altavoces", "conecta"],
  parlantes: ["altavoces", "conecta"],
  bafles: ["altavoces", "conecta"],
  altavoces: ["altavoces", "conecta"],
  cincuenta: ["50", "decada-50"],
  sesenta: ["60", "decada-60"],
  setenta: ["70", "decada-70"],
  ochenta: ["80", "decada-80"],
  noventa: ["90", "decada-90"],
  tenor: ["opera", "cantantes-de-opera"],
  tenores: ["opera", "cantantes-de-opera"],
  soprano: ["opera", "cantantes-de-opera"],
  sopranos: ["opera", "cantantes-de-opera"],
  lirico: ["opera", "cantantes-de-opera"],
  lirica: ["opera", "cantantes-de-opera"],
};

function stemWord(w: string): string {
  if (w.length > 5 && w.endsWith("es")) return w.slice(0, -2);
  if (w.length > 4 && w.endsWith("s")) return w.slice(0, -1);
  return w;
}

function extractTokens(text: string): string[] {
  const raw = norm(text)
    .split(" ")
    .filter(
      (w) =>
        (w.length >= 3 || /^(50|60|70|80|90)$/.test(w)) && !STOPWORDS.has(w)
    );
  const expanded: string[] = [];
  for (const w of raw) {
    expanded.push(w);
    if (SYNONYMS[w]) {
      for (const syn of SYNONYMS[w]) expanded.push(syn);
    }
  }
  return Array.from(new Set(expanded));
}

let catalogCache: {
  at: number;
  rows: ArticleRow[];
  bySlug: Map<string, ArticleRow>;
} | null = null;

async function loadCatalog(): Promise<{
  rows: ArticleRow[];
  bySlug: Map<string, ArticleRow>;
}> {
  if (
    catalogCache &&
    Date.now() - catalogCache.at < 10 * 60 * 1000 &&
    catalogCache.rows.length > 0
  ) {
    return catalogCache;
  }
  const pages = await Promise.all([
    supabase
      .from("viniloretro_articles")
      .select(
        "slug, title, category, category_name, excerpt, featured_image, read_time, search_text"
      )
      .eq("active", true)
      .range(0, 999),
    supabase
      .from("viniloretro_articles")
      .select(
        "slug, title, category, category_name, excerpt, featured_image, read_time, search_text"
      )
      .eq("active", true)
      .range(1000, 1999),
  ]);

  const rows: ArticleRow[] = [];
  const bySlug = new Map<string, ArticleRow>();
  for (const p of pages) {
    if (Array.isArray(p.data)) {
      for (const r of p.data as ArticleRow[]) {
        if (!bySlug.has(r.slug)) {
          bySlug.set(r.slug, r);
          rows.push(r);
        }
      }
    }
  }
  catalogCache = { at: Date.now(), rows, bySlug };
  return catalogCache;
}

function toArticleCard(r: ArticleRow): ArticleCard {
  const img =
    r.featured_image ||
    "/images/El-Renacer-del-Vinilo-La-Magia-de-los-Discos-de-Vinilo.jpg";
  return {
    slug: r.slug,
    title: r.title,
    category: r.category,
    categoryName: r.category_name,
    url: `${SITE}/${r.category}/${r.slug}/`,
    image: img.startsWith("http") ? img : `${SITE}${img}`,
    readTime: r.read_time || "7 min",
    excerpt: (r.excerpt || "").slice(0, 145),
  };
}

function searchArticles(
  rows: ArticleRow[],
  userMessage: string,
  historyText: string,
  limit = 16
): ArticleRow[] {
  const primaryTokens = extractTokens(userMessage);
  const contextTokens = extractTokens(historyText).filter(
    (t) => !primaryTokens.includes(t)
  );
  const fullPhrase = norm(userMessage);

  if (primaryTokens.length === 0 && contextTokens.length === 0) {
    const starterSlugs = [
      "guia-completa-que-tener-en-cuenta-al-comprar-un-tocadiscos",
      "como-saber-cuando-cambiar-la-pua-de-un-tocadiscos-consejos-y-senales",
      "descubre-la-aguja-perfecta-como-saber-que-aguja-comprar-para-tocadiscos",
      "conecta-tu-tocadiscos-facilmente-como-se-conecta-un-tocadiscos",
      "encuentra-los-mejores-altavoces-para-tu-tocadiscos-calidad-de-sonido-inigualable",
      "cuando-dejaron-de-usarse-los-discos-de-vinilo-un-viaje-en-el-tiempo",
      "cantantes-de-pop-en-los-anos-80-en-argentina",
      "principales-exponentes-de-la-opera-en-italia",
    ];
    const picked: ArticleRow[] = [];
    for (const s of starterSlugs) {
      const f = rows.find((r) => r.slug === s);
      if (f) picked.push(f);
    }
    return picked.length > 0 ? picked : rows.slice(0, 8);
  }

  const scored: Array<{ r: ArticleRow; score: number }> = [];

  for (const r of rows) {
    const titleNorm = norm(r.title);
    const catNorm = norm(`${r.category_name} ${r.category}`);
    const bodyNorm =
      r.search_text || `${titleNorm} ${catNorm} ${norm(r.excerpt || "")}`;

    let score = 0;

    if (fullPhrase.length >= 5 && titleNorm.includes(fullPhrase)) {
      score += 45;
    }

    let matchedPrimary = 0;
    for (const tok of primaryTokens) {
      const stem = stemWord(tok);
      if (
        titleNorm.includes(tok) ||
        (stem.length >= 4 && titleNorm.includes(stem))
      ) {
        score += 16;
        matchedPrimary++;
      } else if (
        catNorm.includes(tok) ||
        (stem.length >= 4 && catNorm.includes(stem))
      ) {
        score += 9;
        matchedPrimary++;
      } else if (
        bodyNorm.includes(tok) ||
        (stem.length >= 4 && bodyNorm.includes(stem))
      ) {
        score += 5;
        matchedPrimary++;
      }
    }

    if (matchedPrimary >= 2) {
      score += matchedPrimary * 8;
    }

    if (
      (r.category === "resenas" || r.category === "curiosidades") &&
      primaryTokens.some((t) =>
        [
          "tocadiscos",
          "aguja",
          "pua",
          "altavoces",
          "bluetooth",
          "vinilo",
          "limpiar",
          "conecta",
          "comprar",
        ].includes(t)
      )
    ) {
      score += 10;
    }

    for (const cTok of contextTokens.slice(-5)) {
      const stem = stemWord(cTok);
      if (
        titleNorm.includes(cTok) ||
        (stem.length >= 4 && titleNorm.includes(stem))
      ) {
        score += 3;
      }
    }

    if (score > 0) {
      scored.push({ r, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.r);
}

interface LiveCachedRow {
  asin: string;
  title?: string | null;
  detail_page_url?: string | null;
  image_large_url?: string | null;
  image_medium_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  availability_type?: string | null;
}

async function fetchLiveCachedProducts(): Promise<Map<string, LiveCachedRow>> {
  const map = new Map<string, LiveCachedRow>();
  try {
    const asins = Object.values(CHAT_AMAZON_CATALOG)
      .map((p) => p.asinES)
      .filter((a): a is string => Boolean(a));
    const nowIso = new Date().toISOString();
    const { data } = await supabase
      .from("amazon_products_cache")
      .select(
        "asin,title,detail_page_url,image_large_url,image_medium_url,price_display,list_price_display,savings_percentage,availability_type"
      )
      .eq("country", "ES")
      .in("asin", asins)
      .gt("expires_at", nowIso);
    for (const r of (data || []) as LiveCachedRow[]) {
      map.set(r.asin, r);
    }
  } catch {
    // ignore cache error
  }
  return map;
}

async function fetchLiveSearchForChat(
  queryES: string
): Promise<LiveCachedRow | null> {
  if (!queryES.trim() || !SUPABASE_URL) return null;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2200);
    const res = await fetch(`${SUPABASE_URL}/functions/v1/amazon-products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "search",
        country: "ES",
        partner_tag: AMAZON_TAG_ES,
        keywords: queryES,
        limit: 1,
      }),
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    if (Array.isArray(data?.results) && data.results.length > 0) {
      return data.results[0] as LiveCachedRow;
    }
  } catch {
    // silent fallback
  }
  return null;
}

function buildProductCard(
  seed: CatalogSeed,
  live?: LiveCachedRow | null
): ChatProductCard {
  const isOut = String(live?.availability_type || "").toUpperCase() === "OUT_OF_STOCK";
  const urlES =
    live?.detail_page_url ||
    (seed.asinES
      ? `https://www.amazon.es/dp/${seed.asinES}?tag=${AMAZON_TAG_ES}`
      : `https://www.amazon.es/s?k=${encodeURIComponent(seed.queryES)}&tag=${AMAZON_TAG_ES}`);
  const urlUS = seed.asinUS
    ? `https://www.amazon.com/dp/${seed.asinUS}?tag=${AMAZON_TAG_US}`
    : `https://www.amazon.com/s?k=${encodeURIComponent(seed.queryUS)}&tag=${AMAZON_TAG_US}`;

  return {
    id: seed.id,
    badge: seed.badge,
    title: seed.title,
    subtitle: seed.subtitle,
    image: live?.image_medium_url || live?.image_large_url || seed.image,
    asin: seed.asinES || seed.asinUS,
    priceDisplay: live?.price_display || null,
    listPriceDisplay: live?.list_price_display || null,
    savingsPercentage: live?.savings_percentage || null,
    inStock: !isOut,
    isOutOfStock: isOut,
    urlES,
    urlUS,
    ctaLabel: seed.ctaLabel,
  };
}

function inferFallbackProductIds(userMessage: string): string[] {
  const q = norm(userMessage);
  if (/(aguja|pua|capsula|diamante|zafiro)/.test(q)) {
    return ["needle-atn3600l", "needle-atvmn95e"];
  }
  if (/(altavoz|altavoces|bocina|parlante|conecta|phono|sonido)/.test(q)) {
    if (q.includes("marshall")) return ["marshall-acton-iii", "at-lp60xbt"];
    return ["edifier-r1280db", "at-lp60x"];
  }
  if (/(limpiar|limpieza|cuidar|polvo|estatica|funda)/.test(q)) {
    return ["cleaning-kit-4in1", "at-lp60x"];
  }
  if (/(bluetooth|inalambrico|sin cables|sony)/.test(q)) {
    return ["at-lp60xbt", "sony-pslx310bt"];
  }
  if (/(profesional|coleccionista|traccion directa|lp120|dj)/.test(q)) {
    return ["at-lp120xusb", "edifier-r1280db"];
  }
  if (/(vintage|antiguo|madera|maletin|crosley|victrola)/.test(q)) {
    return ["victrola-6in1", "crosley-cruiser-plus"];
  }
  if (/(tocadiscos|tornamesa|giradiscos|comprar|precio|presupuesto|euro|dolar|recomienda)/.test(q)) {
    return ["at-lp60x", "at-lp60xbt"];
  }
  return [];
}

const CATEGORIES_OVERVIEW = `
ESTRUCTURA Y CATEGORÍAS OFICIALES DE VINILORETRO.COM (Fundador y Director Editorial: Charlie Lingán):
- Reseñas y Comparativas de Tocadiscos (39 guías): ${SITE}/resenas/ (Audio-Technica AT-LP60X, AT-LP120XUSB, Sony PS-LX310BT, Victrola, Crosley, Edifier R1280DB, Marshall)
- Guías Técnicas y Curiosidades del Vinilo (62 manuales): ${SITE}/curiosidades/ (cuándo cambiar la púa o aguja, qué aguja comprar, cómo conectar un tocadiscos a altavoces, cómo limpiar y cuidar vinilos, historia del vinilo)
- Década de los 50 (600 artículos): ${SITE}/decada-50/
- Década de los 60 (255 artículos): ${SITE}/decada-60/
- Década de los 70 (235 artículos): ${SITE}/decada-70/
- Década de los 80 (208 artículos): ${SITE}/decada-80/
- Década de los 90 (243 artículos): ${SITE}/decada-90/
- Cantantes de Ópera y Música Lírica (258 artículos): ${SITE}/cantantes-de-opera/
- Contacto / Sobre Charlie Lingán: ${SITE}/hola-hablamos/
`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const mode = body.mode || (req.method === "GET" ? "config" : "chat");

    const { data: configRow } = await supabase
      .from("viniloretro_chat_config")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    const config = configRow || {
      is_enabled: true,
      ai_model: "gpt-4o-mini",
      temperature: 0.4,
      max_messages_per_session: 25,
      daily_budget_usd: 5.0,
      welcome_message:
        "¡Hola! 👋 Soy tu Asesor Musical y de Vinilos IA de Vinilo Retro. Pregúntame qué tocadiscos comprar según tu presupuesto, qué aguja o altavoces elegir, o descubre discos de vinilo LP de los años 50 a los 90 y la ópera.",
      custom_instructions: "",
    };

    const activeModel = ALLOWED_MODELS.includes(config.ai_model)
      ? config.ai_model
      : "gpt-4o-mini";

    if (mode === "config" || req.method === "GET") {
      return json({
        is_enabled: config.is_enabled,
        welcome_message: config.welcome_message,
        ai_model: activeModel,
        max_messages_per_session: config.max_messages_per_session,
      });
    }

    if (mode === "track_click") {
      const {
        session_id,
        visitor_id,
        article_slug,
        article_title,
        category,
        target_url,
        page_url,
      } = body;
      if (target_url) {
        await supabase.from("viniloretro_chat_clicks").insert({
          session_id: session_id || null,
          visitor_id: String(visitor_id || "anon").slice(0, 80),
          article_slug: article_slug ? String(article_slug).slice(0, 180) : null,
          article_title: article_title
            ? String(article_title).slice(0, 240)
            : null,
          category: category ? String(category).slice(0, 80) : null,
          target_url: String(target_url).slice(0, 500),
          page_url: page_url ? String(page_url).slice(0, 500) : null,
        });

        if (session_id) {
          const { data: sess } = await supabase
            .from("viniloretro_chat_sessions")
            .select("clicks_count, clicked_urls")
            .eq("id", session_id)
            .maybeSingle();
          if (sess) {
            const urls = Array.isArray(sess.clicked_urls)
              ? sess.clicked_urls
              : [];
            if (!urls.includes(target_url)) urls.push(target_url);
            await supabase
              .from("viniloretro_chat_sessions")
              .update({
                clicks_count: (sess.clicks_count || 0) + 1,
                clicked_urls: urls,
              })
              .eq("id", session_id);
          }
        }
      }
      return json({ success: true });
    }

    if (!config.is_enabled) {
      return json({
        reply: `En este momento el Asesor IA está en mantenimiento breve. Puedes explorar nuestras +1,895 guías de tocadiscos, agujas e historia musical en [Vinilo Retro](${SITE}/).`,
        recommended_articles: [],
        recommended_products: [],
        suggested_options: ["Ver guías de tocadiscos", "Explorar décadas musicales"],
        disabled: true,
      });
    }

    const userMessage = String(body.message || "").trim().slice(0, 1000);
    if (!userMessage) {
      return json({ error: "Mensaje vacío" }, 400);
    }

    const visitorId = String(
      body.visitor_id || "vr-" + crypto.randomUUID().slice(0, 8)
    ).slice(0, 80);
    const pageUrl = String(body.page_url || SITE + "/").slice(0, 500);
    const userAgent = String(
      body.user_agent || req.headers.get("user-agent") || ""
    ).slice(0, 300);
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
    let sessionId: string | null = body.session_id || null;

    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    const { data: todaySessions } = await supabase
      .from("viniloretro_chat_sessions")
      .select("estimated_cost_usd")
      .gte("last_message_at", startOfDay.toISOString());

    const spentToday = (todaySessions || []).reduce(
      (acc: number, r: { estimated_cost_usd?: number }) =>
        acc + Number(r.estimated_cost_usd || 0),
      0
    );

    if (spentToday >= Number(config.daily_budget_usd || 5)) {
      return json({
        reply: `Has alcanzado el límite de consultas automáticas del día. Puedes usar el buscador principal o explorar todas nuestras categorías en [Vinilo Retro](${SITE}/).`,
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }

    let existingSession: Record<string, unknown> | null = null;
    if (sessionId) {
      const { data: s } = await supabase
        .from("viniloretro_chat_sessions")
        .select("*")
        .eq("id", sessionId)
        .maybeSingle();
      existingSession = s;
    }

    if (
      existingSession &&
      Number(existingSession.messages_count || 0) >=
        (config.max_messages_per_session || 25) * 2
    ) {
      return json({
        session_id: existingSession.id,
        reply: `Hemos llegado al máximo de mensajes por conversación. Puedes abrir cualquiera de las guías recomendadas o iniciar una nueva consulta en [Vinilo Retro](${SITE}/).`,
        recommended_articles: [],
        recommended_products: [],
        suggested_options: [],
      });
    }

    if (!existingSession) {
      const { data: created, error: createErr } = await supabase
        .from("viniloretro_chat_sessions")
        .insert({
          visitor_id: visitorId,
          page_url: pageUrl,
          user_agent: userAgent,
          first_user_message: userMessage.slice(0, 250),
          last_user_message: userMessage.slice(0, 250),
          messages_count: 1,
          model_used: activeModel,
        })
        .select("*")
        .single();

      if (!createErr && created) {
        existingSession = created;
        sessionId = created.id;
      }
    }

    if (sessionId) {
      await supabase.from("viniloretro_chat_messages").insert({
        session_id: sessionId,
        role: "user",
        content: userMessage,
      });
    }

    const [catalog, liveCacheMap] = await Promise.all([
      loadCatalog(),
      fetchLiveCachedProducts(),
    ]);

    const recentHistoryText = history
      .slice(-3)
      .map((h: { content?: string }) => h?.content || "")
      .join(" ");
    const candidateRows = searchArticles(
      catalog.rows,
      userMessage,
      recentHistoryText,
      16
    );

    const candidatesPrompt =
      candidateRows.length > 0
        ? candidateRows
            .map(
              (r) =>
                `- SLUG: "${r.slug}" | TÍTULO: "${r.title}" | CATEGORÍA: ${r.category_name} | URL: ${SITE}/${r.category}/${r.slug}/ | RESUMEN: ${(r.excerpt || "").slice(0, 155)}`
            )
            .join("\n")
        : "No se encontraron artículos exactos con esos términos en el índice.";

    const amazonCatalogPrompt = Object.values(CHAT_AMAZON_CATALOG)
      .map((p) => {
        const live = p.asinES ? liveCacheMap.get(p.asinES) : undefined;
        const priceInfo = live?.price_display
          ? ` | PRECIO EN VIVO ES: ${live.price_display}${live.savings_percentage ? ` (-${live.savings_percentage}%)` : ""}`
          : " | PRECIO EN VIVO: consultar en tarjeta";
        return `- ID: "${p.id}" | ${p.title} | ${p.shortSpecs}${priceInfo}`;
      })
      .join("\n");

    const systemPrompt = `Eres el Asesor Musical y Especialista en Sonido Analógico IA Oficial de Vinilo Retro (${SITE}), la enciclopedia en español con +1,750 artículos dedicada a tocadiscos de vinilo, agujas y púas, altavoces, coleccionismo LP y la historia musical de los años 50 a los 90 y la ópera (fundada por Charlie Lingán).

REGLAS OBLIGATORIAS:
1. Responde con pasión melómana, precisión técnica y claridad (máximo 3 párrafos cortos o viñetas).
2. Recomienda entre 1 y 2 productos reales de Amazon usando "recommended_product_ids" del CATÁLOGO AMAZON OFICIAL de abajo cuando el usuario pregunte por tocadiscos, agujas, altavoces, limpieza, presupuestos o cómo armar su equipo.
3. Si el usuario pregunta por un artista, banda, álbum, género o década musical (ej. Queen, Pink Floyd, Soda Stereo, Beatles, Ópera, años 80), añade también "vinyl_search" con el término exacto para mostrarle discos en vinilo LP reales de Amazon (ej. {"title": "Vinilos LP de Queen (Edición 180g)", "query_es": "Queen vinilo LP", "query_us": "Queen vinyl LP"}).
4. REGLA ESTRICTA DE PRECIOS: Si el catálogo de abajo muestra un "PRECIO EN VIVO ES", puedes citarlo exactamente. Si dice "consultar en tarjeta", JAMÁS inventes precios exactos en euros ni dólares; di al usuario que revise el precio actualizado en las tarjetas de Amazon debajo de tu respuesta.
5. Cuando haya artículos relevantes en ARTÍCULOS ENCONTRADOS, enlaza 1 o 2 con Markdown exacto [Título](${SITE}/categoria/slug/) e inclúyelos en "recommended_slugs". Nunca inventes slugs ni URLs.
6. Página actual del visitante: ${pageUrl}.
${config.custom_instructions ? "7. INSTRUCCIÓN DEL ADMIN: " + config.custom_instructions : ""}

${CATEGORIES_OVERVIEW}

CATÁLOGO AMAZON OFICIAL (USA SOLO ESTOS IDs EN "recommended_product_ids"):
${amazonCatalogPrompt}

ARTÍCULOS ENCONTRADOS EN VINILORETRO.COM:
${candidatesPrompt}

FORMATO DE RESPUESTA (JSON ESTRICTO):
{
  "reply": "Tu respuesta clara en español",
  "recommended_slugs": ["slug-exacto-1"],
  "recommended_product_ids": ["at-lp60x", "edifier-r1280db"],
  "vinyl_search": null,
  "suggested_options": ["Pregunta 1", "Pregunta 2", "Pregunta 3"]
}`;

    const chatMessages: Array<{ role: string; content: string }> = [
      { role: "system", content: systemPrompt },
    ];
    for (const h of history) {
      if (
        h &&
        (h.role === "user" || h.role === "assistant") &&
        typeof h.content === "string"
      ) {
        chatMessages.push({ role: h.role, content: h.content.slice(0, 1200) });
      }
    }
    chatMessages.push({ role: "user", content: userMessage });

    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: activeModel,
        messages: chatMessages,
        temperature: Number(config.temperature) || 0.4,
        max_tokens: 900,
        response_format: { type: "json_object" },
      }),
    });

    if (!openaiRes.ok) {
      const errText = await openaiRes.text();
      console.error("OpenAI error:", errText);
      throw new Error("OpenAI status " + openaiRes.status);
    }

    const openaiData = await openaiRes.json();
    const rawContent = openaiData.choices?.[0]?.message?.content || "{}";
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(rawContent);
    } catch {
      parsed = {
        reply: rawContent,
        recommended_slugs: candidateRows.slice(0, 2).map((r) => r.slug),
        recommended_product_ids: inferFallbackProductIds(userMessage),
        suggested_options: [
          "¿Qué tocadiscos me recomiendas?",
          "¿Cuándo cambiar la aguja?",
          "Mejores discos en vinilo de los 80",
        ],
      };
    }

    const slugs: string[] = Array.isArray(parsed.recommended_slugs)
      ? (parsed.recommended_slugs as unknown[]).map(String).slice(0, 2)
      : [];
    const recommendedArticles: ArticleCard[] = slugs
      .map((s) => catalog.bySlug.get(s))
      .filter((r): r is ArticleRow => Boolean(r))
      .map(toArticleCard);

    // Build Amazon product cards (from LLM choice or intent fallback)
    const rawProdIds = Array.isArray(parsed.recommended_product_ids)
      ? (parsed.recommended_product_ids as unknown[]).map(String)
      : [];
    const selectedIds = (
      rawProdIds.length > 0 ? rawProdIds : inferFallbackProductIds(userMessage)
    )
      .filter((id) => Boolean(CHAT_AMAZON_CATALOG[id]))
      .slice(0, 2);

    const recommendedProducts: ChatProductCard[] = [];

    // Optional live artist/decade vinyl search card
    const vinylSearch = parsed.vinyl_search as
      | { title?: string; query_es?: string; query_us?: string }
      | null
      | undefined;
    if (vinylSearch && typeof vinylSearch.query_es === "string" && vinylSearch.query_es.trim()) {
      const qES = vinylSearch.query_es.trim().slice(0, 90);
      const qUS = (vinylSearch.query_us || qES).trim().slice(0, 90);
      const liveSearchHit = await fetchLiveSearchForChat(qES);
      recommendedProducts.push({
        id: `vinyl-${norm(qES).replace(/\s+/g, "-").slice(0, 40)}`,
        badge: "💿 Vinilo LP en Amazon",
        title:
          liveSearchHit?.title ||
          vinylSearch.title ||
          `Discos en Vinilo: ${qES}`,
        subtitle: "Ediciones oficiales en vinilo LP de 12\" disponibles en Amazon.",
        image:
          liveSearchHit?.image_medium_url ||
          liveSearchHit?.image_large_url ||
          `${SITE}/images/El-Renacer-del-Vinilo-La-Magia-de-los-Discos-de-Vinilo.jpg`,
        asin: liveSearchHit?.asin,
        priceDisplay: liveSearchHit?.price_display || null,
        listPriceDisplay: liveSearchHit?.list_price_display || null,
        savingsPercentage: liveSearchHit?.savings_percentage || null,
        inStock: true,
        urlES:
          liveSearchHit?.detail_page_url ||
          `https://www.amazon.es/s?k=${encodeURIComponent(qES)}&tag=${AMAZON_TAG_ES}`,
        urlUS: `https://www.amazon.com/s?k=${encodeURIComponent(qUS)}&tag=${AMAZON_TAG_US}`,
        ctaLabel: "Ver vinilos en Amazon",
      });
    }

    for (const id of selectedIds) {
      if (recommendedProducts.length >= 2) break;
      const seed = CHAT_AMAZON_CATALOG[id];
      const live = seed.asinES ? liveCacheMap.get(seed.asinES) : null;
      recommendedProducts.push(buildProductCard(seed, live));
    }

    const suggestedOptions: string[] = Array.isArray(parsed.suggested_options)
      ? (parsed.suggested_options as unknown[])
          .slice(0, 3)
          .map((s) => String(s).slice(0, 72))
      : [];

    const replyText: string =
      (typeof parsed.reply === "string" && parsed.reply) ||
      `Te recomiendo explorar nuestras guías de tocadiscos y décadas musicales en [Vinilo Retro](${SITE}/).`;

    const promptTokens = openaiData.usage?.prompt_tokens || 0;
    const completionTokens = openaiData.usage?.completion_tokens || 0;
    const totalTokens =
      openaiData.usage?.total_tokens || promptTokens + completionTokens;
    const costUsd = calculateCostUsd(
      activeModel,
      promptTokens,
      completionTokens
    );

    if (sessionId && existingSession) {
      await supabase.from("viniloretro_chat_messages").insert({
        session_id: sessionId,
        role: "assistant",
        content: replyText,
        recommended_articles: recommendedArticles,
        recommended_products: recommendedProducts,
        suggested_options: suggestedOptions,
        model: activeModel,
        prompt_tokens: promptTokens,
        completion_tokens: completionTokens,
        total_tokens: totalTokens,
        cost_usd: costUsd,
      });

      const prevRecs: string[] = Array.isArray(
        existingSession.recommended_articles
      )
        ? (existingSession.recommended_articles as string[])
        : [];
      for (const ra of recommendedArticles) {
        if (!prevRecs.includes(ra.title)) prevRecs.push(ra.title);
      }

      await supabase
        .from("viniloretro_chat_sessions")
        .update({
          last_user_message: userMessage.slice(0, 250),
          messages_count: (Number(existingSession.messages_count) || 1) + 2,
          recommended_articles: prevRecs.slice(0, 30),
          prompt_tokens:
            (Number(existingSession.prompt_tokens) || 0) + promptTokens,
          completion_tokens:
            (Number(existingSession.completion_tokens) || 0) + completionTokens,
          total_tokens:
            (Number(existingSession.total_tokens) || 0) + totalTokens,
          estimated_cost_usd: Number(
            (Number(existingSession.estimated_cost_usd || 0) + costUsd).toFixed(
              6
            )
          ),
          model_used: activeModel,
          last_message_at: new Date().toISOString(),
        })
        .eq("id", sessionId);
    }

    await supabase.from("token_usage").insert({
      source: "viniloretro.com",
      content_type: "ai_chat",
      model: activeModel,
      prompt_tokens: promptTokens,
      completion_tokens: completionTokens,
      total_tokens: totalTokens,
      images_generated: 0,
      estimated_cost_usd: costUsd,
      slug: sessionId || visitorId,
    });

    return json({
      session_id: sessionId,
      reply: replyText,
      recommended_articles: recommendedArticles,
      recommended_products: recommendedProducts,
      suggested_options: suggestedOptions,
      model: activeModel,
    });
  } catch (err: unknown) {
    console.error("viniloretro-chat error:", err);
    return json(
      {
        error: (err as Error).message || "Error interno",
        reply: `Tuvimos un inconveniente momentáneo al procesar tu consulta. Puedes explorar nuestras guías de tocadiscos y música en [Vinilo Retro](${SITE}/).`,
        recommended_articles: [],
        recommended_products: [],
        suggested_options: ["Intentar de nuevo"],
      },
      500
    );
  }
});
