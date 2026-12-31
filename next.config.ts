import type { NextConfig } from "next";
import postRedirects from "./data/redirects.json";

const nextConfig: NextConfig = {
  trailingSlash: true,
  experimental: {
    inlineCss: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "viniloretro.com",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "m.media-amazon.com",
        pathname: "/images/**",
      },
      {
        protocol: "https",
        hostname: "images-eu.ssl-images-amazon.com",
        pathname: "/images/**",
      },
      {
        protocol: "https",
        hostname: "images-na.ssl-images-amazon.com",
        pathname: "/images/**",
      },
    ],
    localPatterns: [
      {
        pathname: "/images/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [32, 48, 64, 96, 128, 256, 384],
  },
  async redirects() {
    return [
      // Legacy WordPress Sitemaps & Sub-Sitemaps -> Next.js Sitemap
      {
        source: "/wp-sitemap.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/wp-sitemap.xml/",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/wp-sitemap/:path*",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/wp-sitemap-:slug/",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/wp-sitemap-:slug",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/sitemap_index.xml",
        destination: "/sitemap.xml",
        permanent: true,
      },
      {
        source: "/sitemap_index.xml/",
        destination: "/sitemap.xml",
        permanent: true,
      },
      // WordPress root pagination & category pagination compatibility
      {
        source: "/page/:page/",
        destination: "/",
        permanent: true,
      },
      {
        source: "/page/:page",
        destination: "/",
        permanent: true,
      },
      {
        source: "/category/:slug/feed/:path*",
        destination: "/:slug/",
        permanent: true,
      },
      {
        source: "/category/:slug/feed",
        destination: "/:slug/",
        permanent: true,
      },
      {
        source: "/category/:slug/page/:page/",
        destination: "/:slug/",
        permanent: true,
      },
      {
        source: "/category/:slug/page/:page",
        destination: "/:slug/",
        permanent: true,
      },
      {
        source: "/category/:slug/",
        destination: "/:slug/",
        permanent: true,
      },
      {
        source: "/category/:slug",
        destination: "/:slug/",
        permanent: true,
      },
      {
        source: "/:slug/page/:page/",
        destination: "/:slug/",
        permanent: true,
      },
      {
        source: "/:slug/page/:page",
        destination: "/:slug/",
        permanent: true,
      },
      // Legacy WordPress author, tag, comments, feed & attachment URLs
      {
        source: "/author/:path*",
        destination: "/hola-hablamos/",
        permanent: true,
      },
      {
        source: "/tag/:path*",
        destination: "/",
        permanent: true,
      },
      {
        source: "/comments/:path*",
        destination: "/",
        permanent: true,
      },
      {
        source: "/comments",
        destination: "/",
        permanent: true,
      },
      {
        source: "/privacy-policy/:path*",
        destination: "/politica-privacidad/",
        permanent: true,
      },
      {
        source: "/feed/",
        destination: "/",
        permanent: true,
      },
      {
        source: "/feed",
        destination: "/",
        permanent: true,
      },
      {
        source:
          "/:category(resenas|curiosidades|decada-50|decada-60|decada-70|decada-80|decada-90|cantantes-de-opera|cantantes-influyentes)/:slug/feed/",
        destination: "/:category/:slug/",
        permanent: true,
      },
      {
        source:
          "/:category(resenas|curiosidades|decada-50|decada-60|decada-70|decada-80|decada-90|cantantes-de-opera|cantantes-influyentes)/:slug/feed",
        destination: "/:category/:slug/",
        permanent: true,
      },
      {
        source:
          "/:category(resenas|curiosidades|decada-50|decada-60|decada-70|decada-80|decada-90|cantantes-de-opera|cantantes-influyentes)/feed/",
        destination: "/:category/",
        permanent: true,
      },
      {
        source:
          "/:category(resenas|curiosidades|decada-50|decada-60|decada-70|decada-80|decada-90|cantantes-de-opera|cantantes-influyentes)/feed",
        destination: "/:category/",
        permanent: true,
      },
      {
        source: "/cluster/attachment/:att*/",
        destination: "/resenas/",
        permanent: true,
      },
      {
        source: "/cluster/attachment/:att*",
        destination: "/resenas/",
        permanent: true,
      },
      {
        source: "/cluster/",
        destination: "/resenas/",
        permanent: true,
      },
      {
        source: "/cluster",
        destination: "/resenas/",
        permanent: true,
      },
      {
        source: "/hola-hablamos/attachment/:att*/",
        destination: "/hola-hablamos/",
        permanent: true,
      },
      {
        source: "/hola-hablamos/attachment/:att*",
        destination: "/hola-hablamos/",
        permanent: true,
      },
      {
        source: "/:category/:slug/attachment/:att*/",
        destination: "/:category/:slug/",
        permanent: true,
      },
      {
        source: "/:category/:slug/attachment/:att*",
        destination: "/:category/:slug/",
        permanent: true,
      },
      {
        source: "/:slug/attachment/:att*/",
        destination: "/",
        permanent: true,
      },
      {
        source: "/:slug/attachment/:att*",
        destination: "/",
        permanent: true,
      },
      // Legacy WordPress root-level media attachment slugs & uncategorized slug redirects
      {
        source: "/photo-by-james-yarema/",
        destination: "/",
        permanent: true,
      },
      {
        source: "/photo-by-james-yarema",
        destination: "/",
        permanent: true,
      },
      {
        source: "/photo-by-david-lozano/",
        destination: "/",
        permanent: true,
      },
      {
        source: "/photo-by-david-lozano",
        destination: "/",
        permanent: true,
      },
      {
        source: "/vinilo-retro/",
        destination: "/",
        permanent: true,
      },
      {
        source: "/vinilo-retro",
        destination: "/",
        permanent: true,
      },
      {
        source: "/disco-de-vinilo/",
        destination: "/",
        permanent: true,
      },
      {
        source: "/disco-de-vinilo",
        destination: "/",
        permanent: true,
      },
      {
        source: "/que-fue-primero-el-disco-de-acetato-o-el-cassette/",
        destination: "/curiosidades/que-fue-primero-el-disco-de-acetato-o-el-cassette/",
        permanent: true,
      },
      {
        source: "/que-fue-primero-el-disco-de-acetato-o-el-cassette",
        destination: "/curiosidades/que-fue-primero-el-disco-de-acetato-o-el-cassette/",
        permanent: true,
      },
      // Legacy WordPress media uploads path -> local optimized images
      {
        source: "/wp-content/uploads/:year/:month/:file/",
        destination: "/images/:file",
        permanent: true,
      },
      {
        source: "/wp-content/uploads/:year/:month/:file",
        destination: "/images/:file",
        permanent: true,
      },
      // Common legal & contact aliases
      {
        source: "/privacy-policy/",
        destination: "/politica-privacidad/",
        permanent: true,
      },
      {
        source: "/privacy-policy",
        destination: "/politica-privacidad/",
        permanent: true,
      },
      {
        source: "/politica-de-privacidad/",
        destination: "/politica-privacidad/",
        permanent: true,
      },
      {
        source: "/politica-de-privacidad",
        destination: "/politica-privacidad/",
        permanent: true,
      },
      {
        source: "/contacto/",
        destination: "/hola-hablamos/",
        permanent: true,
      },
      {
        source: "/contacto",
        destination: "/hola-hablamos/",
        permanent: true,
      },
      // Legacy WordPress Home page slug & empty blog category
      {
        source: "/366-2/",
        destination: "/",
        permanent: true,
      },
      {
        source: "/366-2",
        destination: "/",
        permanent: true,
      },
      {
        source: "/blog/",
        destination: "/curiosidades/",
        permanent: true,
      },
      {
        source: "/blog",
        destination: "/curiosidades/",
        permanent: true,
      },
      // 2026 SEO Consolidation & Hallucination Cleanup 301 Redirects
      ...(postRedirects as { source: string; destination: string }[]).flatMap(
        (r) => {
          const withSlash = r.source.endsWith("/") ? r.source : `${r.source}/`;
          const withoutSlash = withSlash.replace(/\/$/, "");
          return [
            { source: withSlash, destination: r.destination, permanent: true },
            {
              source: withoutSlash,
              destination: r.destination,
              permanent: true,
            },
          ];
        }
      ),
    ];
  },
};

export default nextConfig;
