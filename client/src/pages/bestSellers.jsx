import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, Trophy } from "lucide-react";
import { api, getToken } from "../api";
import "./products.css";

export default function BestSellers() {
  const [products, setProducts] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;

    async function loadBestSellers() {
      try {
        const data = await api("/best-sellers");

        if (mounted) {
          setProducts(data.products || []);
        }
      } catch (err) {
        if (mounted) {
          setError(err.message || "Unable to load best sellers.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadBestSellers();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!getToken()) return;

    async function loadFavorites() {
      try {
        const data = await api("/wishlist");
        const favorites = data.wishlist || data.items || [];

        setFavoriteIds(
          favorites.map((item) => item.productId ?? item.product?.id),
        );
      } catch (err) {
        console.error("Could not load favorites:", err);
      }
    }

    loadFavorites();
  }, []);

  const toggleFavorite = async (productId) => {
    if (!getToken()) {
      navigate("/login");
      return;
    }

    const isFavorite = favoriteIds.includes(productId);

    try {
      if (isFavorite) {
        await api(`/wishlist/${productId}`, {
          method: "DELETE",
        });

        setFavoriteIds((previous) => previous.filter((id) => id !== productId));
      } else {
        await api("/wishlist", {
          method: "POST",
          body: { productId },
        });

        setFavoriteIds((previous) => [...previous, productId]);
      }
    } catch (err) {
      alert(err.message || "Could not update wishlist.");
    }
  };

  const getImage = (product) =>
    product.images?.[0]?.url ||
    product.images?.[0]?.imageUrl ||
    product.imageUrl ||
    "";

  return (
    <main className="shop-page">
      <header className="shop-heading">
        <div>
          <span className="shop-eyebrow">THE SHTERI FAVORITES</span>

          <h1>Best Sellers</h1>

          <p>
            Discover the products customers love most. Explore our most popular
            picks, selected by real purchases.
          </p>
        </div>

        <div className="shop-heading-count">
          <span>{products.length}</span>
          <small>Popular products</small>
        </div>
      </header>

      <section className="shop-results">
        <div className="shop-results-heading">
          <p>
            <strong>Customer favorites</strong>
          </p>
        </div>

        {loading ? (
          <div className="shop-product-grid">
            {Array.from({ length: 6 }).map((_, index) => (
              <div className="shop-skeleton" key={index}>
                <div />
                <span />
                <span />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="shop-empty">
            <h2>Something went wrong</h2>
            <p>{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="shop-empty">
            <ShoppingBag size={38} className="mx-auto mb-4 text-[#B18A4B]" />
            <h2>Best sellers are coming soon</h2>
            <p>
              Once customers start purchasing products, their favorites will
              appear here.
            </p>

            <Link
              to="/products"
              className="mt-5 inline-block rounded-full bg-[#26352D] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#A47B3C]"
            >
              Explore all products
            </Link>
          </div>
        ) : (
          <div className="shop-product-grid">
            {products.map((product, index) => {
              const image = getImage(product);
              const isFavorite = favoriteIds.includes(product.id);

              return (
                <article
                  className="shop-product-card relative"
                  key={product.id}
                >
                  <Link
                    to={`/products/${product.id}`}
                    className="shop-product-image"
                  >
                    {image ? (
                      <img src={image} alt={product.name} loading="lazy" />
                    ) : (
                      <div className="shop-no-image">SHTERI</div>
                    )}

                    <span className="absolute left-3 top-3 rounded-full bg-[#26352D] px-3 py-1.5 text-xs font-semibold text-white">
                      #{index + 1} Bestseller
                    </span>

                    {product.stockQuantity <= 0 && (
                      <span className="shop-out-stock">Sold out</span>
                    )}
                  </Link>

                  <button
                    type="button"
                    onClick={() => toggleFavorite(product.id)}
                    aria-label={
                      isFavorite ? "Remove from favorites" : "Add to favorites"
                    }
                    className={`absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110 ${
                      isFavorite
                        ? "text-[#B18A4B]"
                        : "text-gray-500 hover:text-[#B18A4B]"
                    }`}
                  >
                    <Heart
                      size={19}
                      fill={isFavorite ? "currentColor" : "none"}
                    />
                  </button>

                  <div className="shop-product-info">
                    <h3>{product.name}</h3>

                    <p>{product.description}</p>

                    <div className="shop-product-bottom">
                      <span className="font-sans font-semibold tracking-tight">
                        ${Number(product.price).toFixed(2)}
                      </span>

                      <small className="font-sans font-normal">
                        {product.stockQuantity > 0 ? "In stock" : "Unavailable"}
                      </small>
                    </div>

                    <p className="mt-3 text-xs font-medium text-[#A47B3C]">
                      {product.totalSold} sold
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
