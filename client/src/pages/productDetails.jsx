import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";
import { api, getToken } from "../api";
import "./productDetails.css";
import ProductReviews from "../components/productReviews";
import { saveRecentlyViewed } from "../components/recentlyViewed";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchProduct() {
      setLoading(true);
      setError("");
      setProduct(null);
      setActiveImage(0);
      setQuantity(1);

      try {
        const data = await api(`/products/${id}`);
        const fetchedProduct = data.product || data;

        setProduct(fetchedProduct);
        saveRecentlyViewed(fetchedProduct);
      } catch (err) {
        setError(err.message || "Unable to load this product.");
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  const images = product
    ? [
        ...(product.images || [])
          .map((image) => image.url || image.imageUrl)
          .filter(Boolean),
        ...(product.imageUrl ? [product.imageUrl] : []),
      ].filter((image, index, array) => array.indexOf(image) === index)
    : [];

  const stock = Number(product?.stockQuantity ?? 0);
  const price = Number(product?.price ?? 0);

  const addToCart = async () => {
    if (!getToken()) {
      navigate("/login");
      return;
    }

    setAdding(true);
    setError("");
    setMessage("");

    try {
      await api("/cart/items", {
        method: "POST",
        body: {
          productId: Number(product.id),
          quantity,
        },
      });

      // Get the latest cart count from the backend
      const cartData = await api("/cart");

      const cartCount = (cartData.items || []).reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0,
      );

      // Notify the navbar immediately
      window.dispatchEvent(
        new CustomEvent("cartUpdated", {
          detail: { count: cartCount },
        }),
      );

      setMessage("Product added to your cart successfully.");
    } catch (err) {
      setError(err.message || "Unable to add this product to your cart.");
    } finally {
      setAdding(false);
    }
  };

  const changeImage = (direction) => {
    if (!images.length) return;

    setActiveImage((current) => {
      if (direction === "next") {
        return (current + 1) % images.length;
      }

      return (current - 1 + images.length) % images.length;
    });
  };

  if (loading) {
    return (
      <main className="product-details-page">
        <div className="product-details-loading">
          <div className="product-loading-spinner" />
          <p>Loading product...</p>
        </div>
      </main>
    );
  }

  if (error && !product) {
    return (
      <main className="product-details-page">
        <div className="product-details-message">
          <h1>Unable to load product</h1>
          <p>{error}</p>
          <Link to="/products" className="product-back-button">
            Back to products
          </Link>
        </div>
      </main>
    );
  }

  if (!product) return null;

  return (
    <main className="product-details-page">
      <div className="product-details-container">
        <Link to="/products" className="product-mobile-back">
          Continue shopping
        </Link>

        <section className="product-details-grid">
          <div className="product-gallery">
            <div className="product-main-image">
              {images.length > 0 ? (
                <img
                  src={images[activeImage]}
                  alt={product.name}
                  key={images[activeImage]}
                />
              ) : (
                <div className="product-image-placeholder">SHTERI</div>
              )}

              {images.length > 1 && (
                <>
                  <button
                    className="product-image-arrow previous"
                    onClick={() => changeImage("previous")}
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={21} />
                  </button>

                  <button
                    className="product-image-arrow next"
                    onClick={() => changeImage("next")}
                    aria-label="Next image"
                  >
                    <ChevronRight size={21} />
                  </button>

                  <span className="product-image-counter">
                    {activeImage + 1} / {images.length}
                  </span>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="product-thumbnails">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    className={activeImage === index ? "active" : ""}
                    onClick={() => setActiveImage(index)}
                    aria-label={`View image ${index + 1}`}
                  >
                    <img src={image} alt={`${product.name} ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="product-information">
            <span className="product-eyebrow">
              {product.category?.name || "THE SHTERI COLLECTION"}
            </span>

            <h1>{product.name}</h1>

            <div className="product-detail-price">${price.toFixed(2)}</div>

            <p className="product-detail-description">
              {product.description || "Discover more about this product."}
            </p>

            <div
              className={`product-stock-status ${
                stock > 0 ? "available" : "unavailable"
              }`}
            >
              <span />
              {stock > 0
                ? `${stock} available in stock`
                : "Currently out of stock"}
            </div>

            <div className="product-detail-divider" />

            <div className="product-quantity-label">Quantity</div>

            <div className="product-purchase-row">
              <div className="product-quantity-control">
                <button
                  onClick={() =>
                    setQuantity((current) => Math.max(1, current - 1))
                  }
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>

                <span>{quantity}</span>

                <button
                  onClick={() =>
                    setQuantity((current) => Math.min(stock, current + 1))
                  }
                  disabled={quantity >= stock}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                className="product-add-cart"
                onClick={addToCart}
                disabled={stock <= 0 || adding}
              >
                <ShoppingBag size={18} />
                {adding ? "Adding..." : "Add to cart"}
              </button>
            </div>

            {error && <p className="product-feedback error">{error}</p>}
            {message && <p className="product-feedback success">{message}</p>}

            <div className="product-detail-divider" />

            <div className="product-service">
              <Truck size={20} />
              <div>
                <strong>Delivery information</strong>
                <span>Delivery details available at checkout.</span>
              </div>
            </div>

            <div className="product-service">
              <ShieldCheck size={20} />
              <div>
                <strong>Shopping with confidence</strong>
                <span>Secure checkout for your orders.</span>
              </div>
            </div>
          </div>
        </section>
        <ProductReviews productId={product.id} />

        <section className="product-description-section">
          <span className="product-eyebrow">PRODUCT INFORMATION</span>
          <h2>About this product</h2>
          <p>{product.description || "No additional information available."}</p>
        </section>
      </div>
    </main>
  );
}
