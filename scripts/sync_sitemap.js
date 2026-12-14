import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const DOMAIN = "https://punesajawatflorist.com";

const staticCategories = [
  { path: "/category/rose-bouquets", priority: "0.8", freq: "daily" },
  { path: "/category/bouquets", priority: "0.8", freq: "daily" },
  { path: "/category/birthday-bouquets", priority: "0.8", freq: "daily" },
  { path: "/category/anniversary-bouquets", priority: "0.8", freq: "daily" },
  { path: "/category/gift-hampers", priority: "0.8", freq: "daily" },
  { path: "/category/wedding", priority: "0.8", freq: "daily" },
  { path: "/category/indoor-plants", priority: "0.8", freq: "daily" },
  { path: "/category/cakes", priority: "0.8", freq: "daily" },
];

async function syncSitemap() {
  console.log("Fetching live products from Supabase for sitemap generation...");
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    console.warn("⚠️ Warning: Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Keeping existing public/sitemap.xml.");
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false }
  });

  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, last_modified, created_at, is_enabled, is_hidden")
    .order("created_at", { ascending: false });

  if (error) {
    console.warn("⚠️ Warning: Error fetching products from Supabase for sitemap:", error.message || error);
    return;
  }

  const published = (products || []).filter(p => p.is_enabled !== false && p.is_hidden !== true && p.id);
  console.log(`Found ${published.length} published products (out of ${products.length} total in database).`);

  const today = new Date().toISOString().split("T")[0];

  const categoryEntries = staticCategories.map(cat => `  <url>
    <loc>${DOMAIN}${cat.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${cat.freq}</changefreq>
    <priority>${cat.priority}</priority>
  </url>`).join("\n");

  const productEntries = published.map(p => {
    const rawDate = p.last_modified || p.created_at;
    const lastmod = rawDate ? new Date(rawDate).toISOString().split("T")[0] : today;
    const safeId = encodeURIComponent(p.id);
    return `  <url>
    <loc>${DOMAIN}/product/${safeId}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
  }).join("\n");

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Homepage -->
  <url>
    <loc>${DOMAIN}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>

  <!-- Category Landing Pages -->
${categoryEntries}

  <!-- Real Published Products from Database -->
${productEntries}
</urlset>
`;

  const publicSitemapPath = path.join(process.cwd(), "public", "sitemap.xml");
  fs.writeFileSync(publicSitemapPath, sitemapXml, "utf-8");
  console.log(`✅ Successfully updated ${publicSitemapPath} with ${published.length} real product URLs.`);
}

syncSitemap();
