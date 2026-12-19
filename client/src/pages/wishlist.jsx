import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { api, getToken } from "../api";

export default function Wishlist() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }

    const fetchWishlist = async () => {
      try {
        const data = await api("/wishlist");
        setFavorites(data.wishlist || data.items || []);
      } catch (err) {
        setError(err.message || "Could not load your wishlist.");
      } finally {
        setLoading(false);
      }
    };

    fetchWishlist();
  }, [navigate]);

  const removeFavorite = async (productId) => {
    try {
      setActionLoading(productId);
      await api(`/wishlist/${productId}`, { method: "DELETE" });

      setFavorites((current) =>
        current.filter(
          (item) =>
            Number(item.productId ?? item.product?.id ?? item.id) !==
            Number(productId),
        ),
      );
    } catch (err) {
      setError(err.message || "Could not remove this product.");
    } finally {
      setActionLoading(null);
    }
  };

  const addToCart = async (productId) => {
    try {
      setActionLoading(productId);
      await api("/cart/items", {
        method: "POST",
        body: { productId: Number(productId), quantity: 1 },
      });
      navigate("/cart");
    } catch (err) {
      setError(err.message || "Could not add this product to your cart.");
      setActionLoading(null);
    }
  };

  const getProduct = (item) => item.product || item;

  const getImage = (product) => {
    return (
      product.imageUrl ||
      product.images?.[0]?.url ||
      product.images?.[0]?.imageUrl ||
      ""
    );
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-5 py-20 text-center">
        <p className="text-sm text-gray-500">Loading your wishlist...</p>
      </section>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF9F6]">
      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <div className="mb-10">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#B18A4B]">
            Your collection
          </p>

          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-[#292929] sm:text-4xl">
              My Wishlist
            </h1>
          </div>

          <p className="mt-3 text-sm text-gray-500">
            Keep the products you love in one place.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {favorites.length === 0 ? (
          <div className="rounded-2xl border border-[#E9E4DA] bg-white px-6 py-20 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#F5F0E8]">
              <Heart size={28} className="text-[#B18A4B]" />
            </div>

            <h2 className="text-xl font-semibold text-[#292929]">
              Your wishlist is empty
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              You haven't saved any products yet. Explore our collection and add
              your favorites here.
            </p>

            <Link
              to="/products"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#292929] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#B18A4B]"
            >
              Explore products
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {favorites.length} saved{" "}
                {favorites.length === 1 ? "product" : "products"}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {favorites.map((item) => {
                const product = getProduct(item);
                const productId = item.productId ?? product.id ?? item.id;
                const image = getImage(product);

                return (
                  <article
                    key={productId}
                    className="group overflow-hidden rounded-xl border border-[#EAE6DE] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <Link
                      to={`/products/${productId}`}
                      className="relative block aspect-square overflow-hidden bg-[#F5F3EF]"
                    >
                      {image ? (
                        <img
                          src={image}
                          alt={product.name || "Product"}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm tracking-widest text-gray-400">
                          SHTERI
                        </div>
                      )}
                    </Link>

                    <div className="p-5">
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            to={`/products/${productId}`}
                            className="line-clamp-1 font-medium text-[#292929] transition hover:text-[#B18A4B]"
                          >
                            {product.name || "Product"}
                          </Link>

                          <p className="mt-2 text-sm font-semibold text-[#B18A4B]">
                            ${Number(product.price || 0).toFixed(2)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFavorite(productId)}
                          disabled={actionLoading === productId}
                          aria-label="Remove from wishlist"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F7F5F1] text-gray-500 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => addToCart(productId)}
                        disabled={actionLoading === productId}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#292929] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#B18A4B] disabled:opacity-50"
                      >
                        <ShoppingBag size={16} />
                        {actionLoading === productId
                          ? "Please wait..."
                          : "Add to cart"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
