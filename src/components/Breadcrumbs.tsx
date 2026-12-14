import React from "react";
import { Home } from "lucide-react";
import { Product } from "../types";

interface BreadcrumbsProps {
  selectedCategory: string;
  activeProduct: Product | null;
  navigateTo: (path: string) => void;
}

export default function Breadcrumbs({ selectedCategory, activeProduct, navigateTo }: BreadcrumbsProps) {
  const items = [] as { label: string; path?: string }[];
  // Home always first
  items.push({ label: "Home", path: "/" });
  // Category if not All
  if (selectedCategory && selectedCategory !== "All") {
    const catSlug = selectedCategory.toLowerCase().replace(/ /g, "-");
    const catPath = `/category/${catSlug}`;
    items.push({ label: selectedCategory, path: catPath });
  }
  // Product if present
  if (activeProduct) {
    items.push({ label: activeProduct.title });
  }

  // Build JSON-LD BreadcrumbList schema for this page
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.label,
      ...(item.path
        ? { item: `https://punesajawatflorist.com${item.path}` }
        : {}),
    })),
  };

  return (
    <>
      {/* Inject BreadcrumbList JSON-LD for this page */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <nav
        className="flex items-center text-sm text-stone-600 space-x-2 px-4 py-2 bg-white/80 backdrop-blur-sm border-b border-stone-200"
        aria-label="Breadcrumb"
      >
        {items.map((item, idx) => (
          <React.Fragment key={idx}>
            {idx > 0 && <span className="mx-1">/</span>}
            {item.path ? (
              <a
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(item.path!);
                }}
                className="inline-flex items-center gap-1 hover:text-[#82862F] font-medium"
              >
                {idx === 0 && <Home className="w-4 h-4" />}
                <span>{item.label}</span>
              </a>
            ) : (
              <span className="font-semibold text-[#82862F]">{item.label}</span>
            )}
          </React.Fragment>
        ))}
      </nav>
    </>
  );
}
