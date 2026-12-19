import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";

const STORAGE_KEY = "shteri_recently_viewed";
const MAX_PRODUCTS = 8;

export function saveRecentlyViewed(product) {
  if (!product?.id) return;

  const image =
    product.imageUrl ||
    product.images?.[0]?.url ||
    product.images?.[0]?.imageUrl ||
    "";

  const item = {
    id: product.id,
    name: product.name || "Product",
    price: Number(product.price || 0),
    imageUrl: image,
    category: product.category?.name || "",
  };

  try {
    const previous = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

    const updated = [
      item,
      ...previous.filter((product) => String(product.id) !== String(item.id)),
    ].slice(0, MAX_PRODUCTS);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    window.dispatchEvent(new Event("shteri-recently-viewed-updated"));
  } catch (error) {
    console.error("Unable to save recently viewed product:", error);
  }
}

export default function RecentlyViewed() {
  const [products, setProducts] = useState([]);

  const loadProducts = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

      setProducts(Array.isArray(saved) ? saved : []);
    } catch {
      setProducts([]);
    }
  };

  useEffect(() => {
    loadProducts();

    window.addEventListener("shteri-recently-viewed-updated", loadProducts);

    return () => {
      window.removeEventListener(
        "shteri-recently-viewed-updated",
        loadProducts,
      );
    };
  }, []);

  const removeProduct = (id) => {
    const updated = products.filter(
      (product) => String(product.id) !== String(id),
    );

    setProducts(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const clearHistory = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProducts([]);
  };

  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#A47B3C]">
            Pick up where you left off
          </p>

          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#222]">
            Recently viewed
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Products you've explored recently.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={clearHistory}
            className="text-sm font-medium text-gray-500 transition hover:text-red-500"
          >
            Clear history
          </button>
        </div>
      </div>

      <div className="flex gap-5 overflow-x-auto pb-5">
        {products.map((product) => (
          <div
            key={product.id}
            className="group relative w-[220px] shrink-0 sm:w-[250px]"
          >
            <button
              onClick={() => removeProduct(product.id)}
              aria-label={`Remove ${product.name} from recently viewed`}
              title="Remove from history"
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-gray-500 opacity-0 shadow transition hover:text-red-500 group-hover:opacity-100 focus:opacity-100"
            >
              <X size={15} />
            </button>

            <Link to={`/products/${product.id}`} className="block">
              <div className="h-[220px] overflow-hidden bg-[#F0EDE7] sm:h-[250px]">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm font-semibold tracking-widest text-[#A47B3C]">
                    SHTERI
                  </div>
                )}
              </div>

              <div className="pt-4">
                {product.category && (
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-[#A47B3C]">
                    {product.category}
                  </p>
                )}

                <h3 className="mt-2 truncate text-sm font-semibold text-[#222] transition group-hover:text-[#A47B3C]">
                  {product.name}
                </h3>

                <p className="mt-2 text-sm font-semibold text-[#292929]">
                  ${Number(product.price).toFixed(2)}
                </p>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
