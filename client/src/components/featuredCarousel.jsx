import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { api } from "../api";

export default function FeaturedCarousel() {
  const [products, setProducts] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const minSwipeDistance = 50;

  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
    setTouchEnd(null);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart === null || touchEnd === null) return;

    const distance = touchStart - touchEnd;

    if (Math.abs(distance) < minSwipeDistance) return;

    if (distance > 0) {
      setActiveIndex((current) => (current + 1) % products.length);
    } else {
      setActiveIndex((current) =>
        current === 0 ? products.length - 1 : current - 1,
      );
    }

    setTouchStart(null);
    setTouchEnd(null);
  };

  // Load the 5 most recently added products
  useEffect(() => {
    let mounted = true;

    async function loadProducts() {
      try {
        const data = await api(
          "/products?limit=5&sortBy=createdAt&sortOrder=desc&inStock=true",
        );

        if (mounted) {
          const recentProducts = (data.products || [])
            .filter((product) => product.isActive !== false)
            .sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            )
            .slice(0, 5);

          setProducts(recentProducts);
        }
      } catch (err) {
        if (mounted) {
          setError(err.message || "Could not load recently added products.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadProducts();

    return () => {
      mounted = false;
    };
  }, []);

  // Automatically change products every 3 seconds
  useEffect(() => {
    if (products.length <= 1) return;

    const timer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % products.length);
    }, 3000);

    return () => clearInterval(timer);
  }, [products.length]);

  // Manual navigation
  const showPrevious = () => {
    setActiveIndex((current) =>
      current === 0 ? products.length - 1 : current - 1,
    );
  };

  const showNext = () => {
    setActiveIndex((current) => (current + 1) % products.length);
  };

  if (loading) {
    return (
      <section className="mx-auto my-6 md:my-10 max-w-7xl px-4">
        <div className="flex min-h-[280px] md:min-h-[440px] items-center justify-center rounded-[1.5rem] md:rounded-[2rem] bg-[#F0EDE7]">
          <div className="text-center">
            <ShoppingBag className="mx-auto mb-4 h-8 w-8 animate-pulse text-[#C69B55]" />
            <p className="text-sm tracking-wide text-gray-500">
              Discover our latest arrivals...
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (error || products.length === 0) {
    return (
      <section className="mx-auto my-6 md:my-10 max-w-7xl px-4">
        <div className="flex min-h-[250px] md:min-h-[320px] items-center justify-center rounded-[1.5rem] md:rounded-[2rem] bg-[#F0EDE7] px-6 text-center">
          <div>
            <ShoppingBag className="mx-auto mb-4 h-9 w-9 text-[#C69B55]" />
            <h2 className="text-2xl font-semibold text-[#222222]">
              Recently added products
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {error || "New products are coming soon."}
            </p>
          </div>
        </div>
      </section>
    );
  }

  const product = products[activeIndex];

  const image =
    product.images?.[0]?.url ||
    product.images?.[0]?.imageUrl ||
    product.imageUrl;

  const price = Number(product.price).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <section className="mx-auto my-6 md:my-10 max-w-7xl px-4">
      <div
        className="group relative overflow-hidden rounded-[1.5rem] md:rounded-[2rem] border border-[#E6DFD3] bg-[#F0EDE7] shadow-sm touch-pan-y select-none"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Decorative background */}
        <div className="pointer-events-none absolute -right-20 -top-28 h-60 w-60 md:h-80 md:w-80 rounded-full bg-[#C69B55]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-60 w-60 md:h-80 md:w-80 rounded-full bg-white/70 blur-3xl" />

        <div className="relative grid min-h-[350px] md:min-h-[470px] items-center md:grid-cols-2">
          {/* Product information - clickable */}
          <Link
            to={`/products/${product.id}`}
            key={`info-${product.id}`}
            aria-label={`View ${product.name}`}
            className="animate-[fadeIn_700ms_ease_both] z-10 flex flex-col justify-center px-6 py-7 md:px-14 md:py-14 lg:px-20 cursor-pointer"
          >
            <div className="mb-4 md:mb-7 flex items-center gap-2">
              <span className="text-[10px] md:text-xs font-semibold uppercase tracking-[0.28em] text-[#A47B3C]">
                Recently added
              </span>
            </div>

            <p className="mb-2 md:mb-3 text-xs md:text-sm font-medium text-gray-500">
              {product.category?.name || "New arrival"}
            </p>

            <h1 className="max-w-lg text-3xl md:text-5xl lg:text-[3.5rem] font-semibold leading-[1.15] tracking-tight text-[#222222] transition-colors hover:text-[#A47B3C]">
              {product.name}
            </h1>

            <p className="mt-3 md:mt-6 line-clamp-2 md:line-clamp-3 max-w-md text-xs md:text-base leading-6 md:leading-7 text-gray-600">
              {product.description ||
                "Discover this new addition to our collection."}
            </p>

            <div className="mt-4 md:mt-8">
              <span className="text-[10px] md:text-xs font-medium uppercase tracking-widest text-gray-500">
                Price
              </span>

              <div className="mt-1 flex items-baseline gap-1">
                <span className="text-lg md:text-xl font-medium text-[#A47B3C]">
                  $
                </span>
                <span className="text-2xl md:text-3xl font-semibold tracking-tight text-[#222222]">
                  {price}
                </span>
              </div>
            </div>

            <div className="mt-5 md:mt-9 flex items-center gap-3">
              <span className="h-px w-8 md:w-10 bg-[#C69B55]" />
              <span className="text-[9px] md:text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-500">
                New in our store
              </span>
            </div>
          </Link>

          {/* Product image - clickable */}
          <Link
            to={`/products/${product.id}`}
            key={`image-${product.id}`}
            aria-label={`View ${product.name}`}
            className="relative flex min-h-[190px] md:min-h-[470px] items-center justify-center px-8 pb-12 pt-2 md:px-12 md:py-12 cursor-pointer"
          >
            {image ? (
              <img
                src={image}
                alt={product.name}
                className="relative z-10 h-[180px] md:h-[360px] w-full animate-[productReveal_900ms_ease_both] object-contain drop-shadow-xl transition-transform duration-500 hover:scale-105"
              />
            ) : (
              <div className="relative z-10 flex h-[180px] md:h-[360px] w-full items-center justify-center">
                <ShoppingBag className="h-16 w-16 md:h-20 md:w-20 text-[#C69B55]" />
              </div>
            )}
          </Link>
        </div>

        {/* Pagination */}
        {products.length > 1 && (
          <div className="absolute bottom-4 md:bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5">
            {products.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Go to product ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === activeIndex
                    ? "w-8 bg-[#B18A4B]"
                    : "w-2 bg-gray-400/50 hover:bg-gray-600"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes productReveal {
          from {
            opacity: 0;
            transform: scale(0.94);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </section>
  );
}
