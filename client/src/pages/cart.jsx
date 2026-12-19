import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { api, getToken } from "../api";
import "./cart.css";

export default function Cart() {
  const navigate = useNavigate();
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");
  const notifyCartUpdated = (count) => {
    window.dispatchEvent(
      new CustomEvent("cartUpdated", {
        detail: { count },
      }),
    );
  };
  const loadCart = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await api("/cart");

      const cartItems = data.items || [];

      setItems(cartItems);
      setTotal(Number(data.total || 0));

      const cartCount = cartItems.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0,
      );

      notifyCartUpdated(cartCount);
    } catch (err) {
      setError(err.message || "Unable to load your cart.");

      if (err.status === 401 || err.status === 403) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }

    loadCart();
  }, []);

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;

    setUpdatingId(productId);
    setError("");

    try {
      await api(`/cart/items/${productId}`, {
        method: "PATCH",
        body: { quantity },
      });

      const updatedItems = items.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item,
      );

      const cartCount = updatedItems.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0,
      );

      notifyCartUpdated(cartCount);

      await loadCart();
    } catch (err) {
      setError(err.message || "Unable to update quantity.");
    } finally {
      setUpdatingId(null);
    }
  };

  const removeItem = async (productId) => {
    setRemovingId(productId);
    setError("");

    try {
      await api(`/cart/items/${productId}`, {
        method: "DELETE",
      });

      const updatedItems = items.filter(
        (item) => item.product.id !== productId,
      );

      const cartCount = updatedItems.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0,
      );

      notifyCartUpdated(cartCount);

      await loadCart();
    } catch (err) {
      setError(err.message || "Unable to remove product.");
    } finally {
      setRemovingId(null);
    }
  };
  const clearCart = async () => {
    setClearing(true);
    setError("");

    try {
      await api("/cart", { method: "DELETE" });
      setItems([]);
      setTotal(0);
      notifyCartUpdated(0);
      setShowClearConfirm(false);
    } catch (err) {
      setError(err.message || "Unable to clear your cart.");
    } finally {
      setClearing(false);
    }
  };

  const getImage = (product) =>
    product.images?.[0]?.url ||
    product.images?.[0]?.imageUrl ||
    product.imageUrl ||
    "";

  const formatPrice = (price) => `$${Number(price || 0).toFixed(2)}`;

  if (loading) {
    return (
      <main className="cart-page">
        <div className="cart-loading">
          <div className="cart-spinner" />
          <p>Loading your shopping bag...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <div className="cart-container">
        <header className="cart-heading">
          <div>
            <span className="cart-eyebrow">YOUR SELECTION</span>
            <h1>Shopping Bag</h1>
            <p>
              {items.length} {items.length === 1 ? "item" : "items"} in your bag
            </p>
          </div>

          {items.length > 0 && (
            <button
              className="cart-clear-button"
              onClick={() => setShowClearConfirm(true)}
              disabled={clearing}
            >
              <Trash2 size={15} />
              {clearing ? "Clearing..." : "Clear bag"}
            </button>
          )}
        </header>

        {error && <div className="cart-error">{error}</div>}

        {items.length === 0 ? (
          <section className="cart-empty">
            <div className="cart-empty-icon">
              <ShoppingBag size={34} strokeWidth={1.3} />
            </div>
            <h2>Your shopping bag is empty</h2>
            <p>
              Looks like you haven't added anything to your bag yet. Discover
              our collection and find something you love.
            </p>
            <Link to="/products" className="cart-shop-button">
              Explore products
            </Link>
          </section>
        ) : (
          <>
            <div className="cart-content">
              <section className="cart-items-section">
                <div className="cart-table-heading">
                  <span>PRODUCT</span>
                  <span>PRICE</span>
                  <span>QUANTITY</span>
                  <span>TOTAL</span>
                </div>

                {items.map((item) => {
                  const product = item.product;
                  const image = getImage(product);
                  const itemTotal = Number(product.price) * item.quantity;

                  return (
                    <article className="cart-item" key={item.id}>
                      <div className="cart-product">
                        <Link
                          to={`/products/${product.id}`}
                          className="cart-product-image"
                        >
                          {image ? (
                            <img src={image} alt={product.name} />
                          ) : (
                            <span>SHTERI</span>
                          )}
                        </Link>

                        <div className="cart-product-info">
                          <small>
                            {product.category?.name || "COLLECTION"}
                          </small>
                          <Link to={`/products/${product.id}`}>
                            <h3>{product.name}</h3>
                          </Link>
                          <button
                            className="cart-mobile-remove"
                            onClick={() => removeItem(product.id)}
                            disabled={removingId === product.id}
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="cart-unit-price">
                        {formatPrice(product.price)}
                      </div>

                      <div className="cart-quantity">
                        <div className="cart-quantity-control">
                          <button
                            onClick={() =>
                              updateQuantity(product.id, item.quantity - 1)
                            }
                            disabled={
                              item.quantity <= 1 || updatingId === product.id
                            }
                            aria-label="Decrease quantity"
                          >
                            <Minus size={13} />
                          </button>

                          <span>
                            {updatingId === product.id ? "..." : item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              updateQuantity(product.id, item.quantity + 1)
                            }
                            disabled={
                              updatingId === product.id ||
                              item.quantity >= product.stockQuantity
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>

                      <div className="cart-item-total">
                        {formatPrice(itemTotal)}
                      </div>

                      <button
                        className="cart-remove-button"
                        onClick={() => removeItem(product.id)}
                        disabled={removingId === product.id}
                        aria-label="Remove product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </article>
                  );
                })}

                <div className="cart-continue">
                  <Link
                    to="/products"
                    className="inline-flex min-h-[49px] items-center justify-center gap-2 border border-[#A47B3C] bg-[#A47B3C] px-5 text-xs font-semibold text-white transition-colors duration-200 hover:border-[#89642F] hover:bg-[#89642F]"
                  >
                    Continue shopping
                  </Link>
                </div>
              </section>

              <aside className="cart-summary">
                <h2>Order Summary</h2>

                <div className="cart-summary-line">
                  <span>Subtotal</span>
                  <strong>{formatPrice(total)}</strong>
                </div>

                <div className="cart-summary-line">
                  <span>Shipping</span>
                  <span className="cart-shipping-note">
                    Calculated at checkout
                  </span>
                </div>

                <div className="cart-summary-divider" />

                <div className="cart-summary-total">
                  <span>Estimated total</span>
                  <strong>{formatPrice(total)}</strong>
                </div>

                <button
                  className="cart-checkout-button"
                  onClick={() => navigate("/checkout")}
                >
                  Proceed to checkout
                  <ArrowRight size={17} />
                </button>

                <div className="cart-secure-note">
                  <ShieldCheck size={17} />
                  <span>Secure shopping experience</span>
                </div>

                <p className="cart-summary-disclaimer">
                  Shipping costs and applicable charges will be calculated
                  during checkout.
                </p>
              </aside>
            </div>
          </>
        )}
      </div>
      {showClearConfirm && (
        <div className="cart-modal-overlay">
          <div className="cart-confirm-modal">
            <div className="cart-confirm-icon">
              <Trash2 size={24} />
            </div>

            <h2>Clear your shopping bag?</h2>

            <p>
              Are you sure you want to remove all products from your shopping
              bag? This action cannot be undone.
            </p>

            <div className="cart-confirm-actions">
              <button
                className="cart-confirm-cancel"
                onClick={() => setShowClearConfirm(false)}
                disabled={clearing}
              >
                Cancel
              </button>

              <button
                className="cart-confirm-delete"
                onClick={clearCart}
                disabled={clearing}
              >
                {clearing ? "Clearing..." : "Yes, clear bag"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
