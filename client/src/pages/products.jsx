import { useEffect, useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  X,
  Heart,
} from "lucide-react";
import { api, getToken } from "../api";
import "./products.css";

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  useEffect(() => {
    const query = searchParams.get("search") || "";
    setSearch(query);
    setPage(1);
  }, [searchParams]);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [categorySlug, setCategorySlug] = useState(
    searchParams.get("category") || "",
  );
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [stockFilter, setStockFilter] = useState("");
  const [sort, setSort] = useState("createdAt-desc");
  const [page, setPage] = useState(1);
  const [mobileFilters, setMobileFilters] = useState(false);
  const navigate = useNavigate();

  const [favoriteIds, setFavoriteIds] = useState([]);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoriesLoaded, setCategoriesLoaded] = useState(false);

  const selectedCategory = categories.find(
    (category) => category.slug === categorySlug,
  );

  useEffect(() => {
    async function fetchCategories() {
      try {
        const data = await api("/categories");
        setCategories(data.categories || []);
      } catch (err) {
        console.error(err);
      } finally {
        setCategoriesLoaded(true);
      }
    }

    fetchCategories();
  }, []);

  useEffect(() => {
    if (!categoriesLoaded) return;

    async function fetchProducts() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();
        params.set("page", page);
        params.set("limit", 12);

        if (search.trim()) params.set("search", search.trim());

        if (categorySlug) {
          const category = categories.find(
            (item) => item.slug === categorySlug,
          );
          if (category) params.set("categoryId", category.id);
        }

        if (minPrice !== "") params.set("minPrice", minPrice);
        if (maxPrice !== "") params.set("maxPrice", maxPrice);
        if (stockFilter) params.set("inStock", stockFilter);

        const [sortBy, sortOrder] = sort.split("-");
        params.set("sortBy", sortBy);
        params.set("sortOrder", sortOrder);

        const data = await api(`/products?${params.toString()}`);

        setProducts(data.products || []);
        setPagination(data.pagination || { total: 0, totalPages: 1 });
      } catch (err) {
        setError(err.message || "Unable to load products.");
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [
    categoriesLoaded,
    categories,
    categorySlug,
    search,
    minPrice,
    maxPrice,
    stockFilter,
    sort,
    page,
  ]);

  useEffect(() => {
    if (!getToken()) return;

    async function fetchFavorites() {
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

    fetchFavorites();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);

    if (categorySlug) params.set("category", categorySlug);
    else params.delete("category");

    setSearchParams(params, { replace: true });
  }, [categorySlug]);

  const changeFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch("");
    setCategorySlug("");
    setMinPrice("");
    setMaxPrice("");
    setStockFilter("");
    setSort("createdAt-desc");
    setPage(1);
  };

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

        setFavoriteIds((prev) => prev.filter((id) => id !== productId));
      } else {
        await api("/wishlist", {
          method: "POST",
          body: { productId },
        });

        setFavoriteIds((prev) => [...prev, productId]);
      }
    } catch (err) {
      console.error("Could not update favorites:", err);
      alert(err.message || "Could not update favorites.");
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
          <span className="shop-eyebrow">THE SHTERI COLLECTION</span>
          <h1>{selectedCategory?.name || "Discover our products"}</h1>
          <p>
            Explore a thoughtfully selected collection of products for
            everything you need.
          </p>
        </div>

        <div className="shop-heading-count">
          <span>{pagination.total}</span>
          <small>Products</small>
        </div>
      </header>

      <div className="shop-toolbar">
        <button
          className="shop-filter-toggle"
          onClick={() => setMobileFilters(!mobileFilters)}
        >
          <SlidersHorizontal size={17} />
          Filters
        </button>

        <div className="shop-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => changeFilter(setSearch, e.target.value)}
            placeholder="Search for something..."
          />
          {search && (
            <button onClick={() => changeFilter(setSearch, "")}>
              <X size={16} />
            </button>
          )}
        </div>

        <div className="shop-sort">
          <span>Sort by</span>
          <select
            value={sort}
            onChange={(e) => changeFilter(setSort, e.target.value)}
          >
            <option value="createdAt-desc">Newest arrivals</option>
            <option value="createdAt-asc">Oldest arrivals</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
          </select>
        </div>
      </div>

      <div className="shop-layout">
        <aside className={`shop-sidebar ${mobileFilters ? "show" : ""}`}>
          <div className="shop-sidebar-heading">
            <h2>Filters</h2>
            <button onClick={resetFilters}>Clear all</button>
          </div>

          <div className="shop-filter-section">
            <h3>Categories</h3>
            <div className="shop-category-options">
              <button
                className={!categorySlug ? "selected" : ""}
                onClick={() => changeFilter(setCategorySlug, "")}
              >
                All categories
              </button>

              {categories.map((category) => (
                <button
                  key={category.id}
                  className={categorySlug === category.slug ? "selected" : ""}
                  onClick={() => changeFilter(setCategorySlug, category.slug)}
                >
                  <span>{category.name}</span>
                  <small>{category._count?.products ?? 0}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="shop-filter-section">
            <h3>Price range</h3>
            <div className="shop-price-inputs">
              <label>
                <span>Minimum</span>
                <input
                  type="number"
                  min="0"
                  placeholder="$0"
                  value={minPrice}
                  onChange={(e) => changeFilter(setMinPrice, e.target.value)}
                />
              </label>
              <label>
                <span>Maximum</span>
                <input
                  type="number"
                  min="0"
                  placeholder="No limit"
                  value={maxPrice}
                  onChange={(e) => changeFilter(setMaxPrice, e.target.value)}
                />
              </label>
            </div>
          </div>

          <div className="shop-filter-section">
            <h3>Availability</h3>
            <select
              className="shop-stock-select"
              value={stockFilter}
              onChange={(e) => changeFilter(setStockFilter, e.target.value)}
            >
              <option value="">All products</option>
              <option value="true">In stock</option>
              <option value="false">Out of stock</option>
            </select>
          </div>

          <button className="shop-reset-button" onClick={resetFilters}>
            Reset filters
          </button>
        </aside>

        <section className="shop-results">
          <div className="shop-results-heading">
            <p>
              Showing <strong>{loading ? "..." : products.length}</strong> of{" "}
              <strong>{pagination.total}</strong> products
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
              <button onClick={() => setPage(1)}>Try again</button>
            </div>
          ) : products.length === 0 ? (
            <div className="shop-empty">
              <h2>No products found</h2>
              <p>Try adjusting your search or filters.</p>
              <button onClick={resetFilters}>Clear filters</button>
            </div>
          ) : (
            <div className="shop-product-grid">
              {products.map((product) => {
                const image = getImage(product);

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

                      {product.stockQuantity <= 0 && (
                        <span className="shop-out-stock">Sold out</span>
                      )}
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(product.id)}
                      aria-label={
                        favoriteIds.includes(product.id)
                          ? "Remove from favorites"
                          : "Add to favorites"
                      }
                      className={`absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110 ${
                        favoriteIds.includes(product.id)
                          ? "text-[#B18A4B]"
                          : "text-gray-500 hover:text-[#B18A4B]"
                      }`}
                    >
                      <Heart
                        size={19}
                        fill={
                          favoriteIds.includes(product.id)
                            ? "currentColor"
                            : "none"
                        }
                        strokeWidth={1.8}
                      />
                    </button>

                    <div className="shop-product-info">
                      <h3>{product.name}</h3>
                      <p>{product.description}</p>
                      <div className="shop-product-bottom">
                        <span>${Number(product.price).toFixed(2)}</span>
                        <small>
                          {product.stockQuantity > 0
                            ? "In stock"
                            : "Unavailable"}
                        </small>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!loading && !error && pagination.totalPages > 1 && (
            <div className="shop-pagination">
              <button
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                <ChevronLeft size={18} />
              </button>

              <span>
                {page} <small>of</small> {pagination.totalPages}
              </span>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
