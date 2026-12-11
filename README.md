# Vinilo Retro (`viniloretro.com`)

Plataforma editorial y enciclopedia musical sobre **tocadiscos de vinilo, mantenimiento de agujas, altavoces y los grandes cantantes de los años 50, 60, 70, 80, 90 y la ópera**, desarrollada en **Next.js App Router** para máximo rendimiento SEO, Core Web Vitals y monetización con Google AdSense y Amazon Afiliados.

## Características Principales
- **1,729 artículos curados** (1,044 URLs indexables de alta señal en `sitemap.xml` con `<lastmod>` real + 172 consolidaciones `301` en `data/redirects.json` y `noindex, follow` en archivo histórico sin impresiones).
- **Reseñas comerciales especializadas** (Audio-Technica AT-LP60X, AT-LP120XUSB, Sony PS-LX310BT, Victrola 6-en-1, Edifier R1280DB y setup Marshall) con imágenes `.webp` optimizadas y renderizado vía `next/image` (AVIF/WebP).
- **Buscador instantáneo** en el Hero y Header (`public/search-index.json`) + **Asesor IA de Vinilos** conectado a Supabase (`viniloretro_articles`).
- **Navegación 100% SSR crawlable** en cabecera, tabla de contenidos colapsable en móvil, `ItemList` / `BlogPosting` / `BreadcrumbList` JSON-LD y enlazado interno contextual.
- **Google AdSense (`ca-pub-1070738569472471`)** + `public/ads.txt` + **Google Analytics 4 (`G-GG0SYFNSK3`)**.
- **Consolidación Canónica 301** (`www` → sin `www`, `wp-sitemap.xml` → `sitemap.xml`, `trailingSlash: true`) y `disavow-google-search-console.txt`.
