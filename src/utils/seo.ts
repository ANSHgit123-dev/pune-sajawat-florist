/**
 * SEO utility — updates document title, meta description, and canonical URL
 * dynamically when the SPA navigates between pages.
 *
 * This is important because we have a single index.html — the static tags
 * there serve as the default/fallback, but individual pages (products,
 * categories) need their own contextual signals for Googlebot.
 */

const BASE_DOMAIN = "https://punesajawatflorist.com";

interface SeoOptions {
  title: string;
  description: string;
  canonicalPath?: string; // e.g. "/category/birthday-bouquets"
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
}

function setMetaTag(name: string, content: string, property = false) {
  const selector = property
    ? `meta[property="${name}"]`
    : `meta[name="${name}"]`;
  let el = document.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    if (property) {
      el.setAttribute("property", name);
    } else {
      el.setAttribute("name", name);
    }
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(path: string) {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", `${BASE_DOMAIN}${path}`);
}

export function updateSeo(opts: SeoOptions) {
  // Title
  document.title = opts.title;

  // Meta description
  setMetaTag("description", opts.description);

  // Canonical
  if (opts.canonicalPath !== undefined) {
    setCanonical(opts.canonicalPath);
  }

  // OG tags
  if (opts.ogTitle) {
    setMetaTag("og:title", opts.ogTitle, true);
  } else {
    setMetaTag("og:title", opts.title, true);
  }

  if (opts.ogDescription) {
    setMetaTag("og:description", opts.ogDescription, true);
  } else {
    setMetaTag("og:description", opts.description, true);
  }

  if (opts.canonicalPath !== undefined) {
    setMetaTag("og:url", `${BASE_DOMAIN}${opts.canonicalPath}`, true);
  }

  if (opts.ogImage) {
    setMetaTag("og:image", opts.ogImage, true);
  }
}

/**
 * Pre-built SEO profiles for each route type.
 */
export const SEO_PROFILES = {
  homepage: (): SeoOptions => ({
    title: "Pune Sajawat Florist — Fresh Flowers & Same-Day Delivery in Hadapsar, Magarpatta & Pune",
    description:
      "Pune Sajawat Florist offers premium fresh flowers, custom bouquets, anniversary arrangements, and birthday gifts with same-day delivery across Hadapsar, Magarpatta City, Amanora, Kharadi and all of Pune. Order on WhatsApp.",
    canonicalPath: "/",
  }),

  category: (categoryName: string, slug: string): SeoOptions => {
    const categoryDescriptions: Record<string, string> = {
      "Birthday Bouquets":
        "Shop beautiful birthday bouquets in Pune. Hand-crafted fresh roses, lilies, and mixed flower arrangements delivered same-day anywhere in Pune. Order on WhatsApp from Pune Sajawat Florist.",
      "Anniversary Bouquets":
        "Celebrate love with stunning anniversary bouquets from Pune Sajawat Florist. Premium roses, orchids, and bespoke arrangements delivered same-day in Pune. WhatsApp order available.",
      "Rose Bouquets":
        "Buy fresh rose bouquets in Pune. Red roses, pink roses, and mixed arrangements handcrafted by Pune Sajawat Florist. Same-day delivery in Hadapsar, Magarpatta & across Pune.",
      Bouquets:
        "Browse premium flower bouquets at Pune Sajawat Florist. Custom-designed fresh bouquets for birthdays, anniversaries, weddings and all occasions. Same-day delivery in Pune.",
      Flowers:
        "Buy fresh flowers in Pune. Roses, lilies, orchids, and sunflowers handcrafted into beautiful arrangements. Same-day flower delivery by Pune Sajawat Florist.",
      "Flower Baskets":
        "Beautiful flower baskets for every occasion from Pune Sajawat Florist. Fresh blooms arranged in premium baskets, hand-delivered same-day across Pune.",
      "Gift Hampers":
        "Premium gift hampers in Pune — flowers, chocolates, cakes & more. Custom gifting packages delivered same-day by Pune Sajawat Florist. Order on WhatsApp.",
      "Chocolate Bouquets":
        "Unique chocolate bouquets from Pune Sajawat Florist. The perfect gift combining fresh flowers with premium chocolates. Same-day delivery across Pune.",
      Cakes:
        "Order fresh custom cakes in Pune from Pune Sajawat Florist. Midnight delivery and same-day birthday cakes available. WhatsApp ordering in Hadapsar & across Pune.",
      Plants:
        "Buy indoor plants and outdoor plants in Pune. Low-maintenance plants as gifts or home décor from Pune Sajawat Florist. Same-day delivery available.",
      "Indoor Plants":
        "Premium indoor plants for your home or office in Pune. Air-purifying and decorative plants delivered across Pune by Sajawat Florist.",
      Wedding:
        "Wedding decoration services in Pune by Sajawat Florist. Stage draping, car decoration, floral arches and full wedding floristry. Contact us for a custom quote.",
      Decorations:
        "Birthday, event and home decoration services in Pune. Balloon setups, floral arrangements, and premium stage decorations by Pune Sajawat Florist.",
    };

    const desc =
      categoryDescriptions[categoryName] ||
      `Shop ${categoryName} from Pune Sajawat Florist. Premium handcrafted selections with same-day delivery across Pune. Order on WhatsApp.`;

    return {
      title: `${categoryName} in Pune — Pune Sajawat Florist`,
      description: desc,
      canonicalPath: `/category/${slug}`,
    };
  },

  product: (
    productName: string,
    productCategory: string,
    productDescription: string,
    productId: string,
    productImage?: string
  ): SeoOptions => ({
    title: `${productName} — ${productCategory} | Pune Sajawat Florist`,
    description: `${productDescription.slice(0, 140).trim()}. Order this ${productCategory.toLowerCase()} from Pune Sajawat Florist with same-day delivery across Pune.`,
    canonicalPath: `/product/${productId}`,
    ogImage: productImage,
  }),
};
