import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { api, getToken } from "../api";
import "./checkout.css";

export default function Checkout() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [couponCode, setCouponCode] = useState("");

  const [form, setForm] = useState({
    shippingFullName: "",
    shippingPhone: "",
    shippingStreet: "",
    shippingCity: "",
    shippingCountry: "Lebanon",
    shippingPostalCode: "",
  });

  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }

    const loadCart = async () => {
      try {
        const data = await api("/cart");
        setItems(data.items || []);

        if (!data.items?.length) {
          navigate("/cart");
        }
      } catch (err) {
        setError(err.message || "Unable to load your cart.");
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [navigate]);

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.product?.price || 0) * item.quantity,
    0,
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }

    setSubmitting(true);

    try {
      // First, create the order.
      const orderData = await api("/orders/checkout", {
        method: "POST",
        body: {
          ...form,
          couponCode: couponCode.trim() || undefined,
        },
      });

      const order = orderData.order;

      // Then, create a pending Cash on Delivery payment.
      let payment = null;
      let paymentError = "";

      try {
        const paymentData = await api(`/payments/order/${order.id}`, {
          method: "POST",
          body: {
            provider: "CASH_ON_DELIVERY",
          },
        });

        payment = paymentData.payment;
      } catch (err) {
        paymentError = err.message;
      }

      navigate("/order-confirmation", {
        state: {
          order,
          pricing: orderData.pricing,
          payment,
          paymentError,
        },
      });
    } catch (err) {
      setError(err.message || "Checkout failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const getImage = (product) =>
    product?.images?.[0]?.url ||
    product?.images?.[0]?.imageUrl ||
    product?.imageUrl ||
    "";

  if (loading) {
    return <div className="checkout-loading">Loading checkout...</div>;
  }

  return (
    <main className="checkout-page">
      <div className="checkout-container">
        <div className="checkout-heading">
          <div>
            <span className="checkout-eyebrow">SHTERI CHECKOUT</span>
            <h1>Complete your order</h1>
            <p>You're just one step away from your purchase.</p>
          </div>

          <Link to="/cart" className="checkout-back">
            Back to cart
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="checkout-layout">
          <div className="checkout-main">
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-icon">
                  <MapPin size={20} />
                </span>
                <div>
                  <h2>Shipping information</h2>
                  <p>Where should we deliver your order?</p>
                </div>
              </div>

              <div className="checkout-form-grid">
                <label className="checkout-field checkout-full">
                  Full name
                  <input
                    name="shippingFullName"
                    value={form.shippingFullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </label>

                <label className="checkout-field checkout-full">
                  Phone number
                  <input
                    name="shippingPhone"
                    type="tel"
                    value={form.shippingPhone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                    required
                  />
                </label>

                <label className="checkout-field checkout-full">
                  Street address
                  <input
                    name="shippingStreet"
                    value={form.shippingStreet}
                    onChange={handleChange}
                    placeholder="Street, building, floor..."
                    required
                  />
                </label>

                <label className="checkout-field">
                  City
                  <input
                    name="shippingCity"
                    value={form.shippingCity}
                    onChange={handleChange}
                    placeholder="City"
                    required
                  />
                </label>

                <label className="checkout-field">
                  Country
                  <input
                    name="shippingCountry"
                    value={form.shippingCountry}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="checkout-field checkout-full">
                  Postal code <span>(optional)</span>
                  <input
                    name="shippingPostalCode"
                    value={form.shippingPostalCode}
                    onChange={handleChange}
                    placeholder="Postal code"
                  />
                </label>
              </div>
            </section>

            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-icon">
                  <Package size={20} />
                </span>
                <div>
                  <h2>Payment method</h2>
                  <p>Choose how you would like to pay.</p>
                </div>
              </div>

              <div className="checkout-payment-option">
                <div className="checkout-payment-radio">
                  <input
                    type="radio"
                    checked
                    readOnly
                    aria-label="Cash on Delivery"
                  />
                </div>

                <div className="checkout-payment-details">
                  <strong>Cash on Delivery</strong>
                  <span>Pay in cash when your order arrives at your door.</span>
                </div>
              </div>

              <div className="checkout-payment-note">
                <ShieldCheck size={17} />
                You will not be charged online. Payment is collected upon
                delivery.
              </div>
            </section>

            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-icon">
                  <Truck size={20} />
                </span>
                <div>
                  <h2>Delivery</h2>
                  <p>Your order will be delivered to your shipping address.</p>
                </div>
              </div>
            </section>
          </div>

          <aside className="checkout-summary">
            <h2>Order summary</h2>

            <div className="checkout-summary-items">
              {items.map((item) => {
                const product = item.product;
                const image = getImage(product);

                return (
                  <div className="checkout-summary-item" key={item.id}>
                    <div className="checkout-item-image">
                      {image ? (
                        <img src={image} alt={product?.name || "Product"} />
                      ) : (
                        <span>SHTERI</span>
                      )}

                      <span className="checkout-item-quantity">
                        {item.quantity}
                      </span>
                    </div>

                    <div className="checkout-item-info">
                      <strong>{product?.name}</strong>
                      <span>${Number(product?.price || 0).toFixed(2)}</span>
                    </div>

                    <strong className="checkout-item-total">
                      $
                      {(Number(product?.price || 0) * item.quantity).toFixed(2)}
                    </strong>
                  </div>
                );
              })}
            </div>

            <div className="checkout-coupon">
              <label htmlFor="couponCode">Discount code</label>
              <input
                id="couponCode"
                value={couponCode}
                onChange={(event) => setCouponCode(event.target.value)}
                placeholder="Enter coupon code"
              />
              <p>Your coupon will be validated when you place your order.</p>
            </div>

            <div className="checkout-price-row">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            <div className="checkout-price-row">
              <span>Shipping</span>
              <span>To be confirmed</span>
            </div>

            <div className="checkout-price-row checkout-final-total">
              <strong>Order total</strong>
              <strong>${subtotal.toFixed(2)}</strong>
            </div>

            <p className="checkout-total-note">
              Any coupon discount will be applied when your order is created.
            </p>

            {error && <div className="checkout-error">{error}</div>}

            <button
              type="submit"
              className="checkout-submit"
              disabled={submitting || !items.length}
            >
              {submitting ? "Placing order..." : "Place order"}
              {!submitting && <ArrowRight size={18} />}
            </button>

            <p className="checkout-secure-note">
              <ShieldCheck size={15} />
              Secure checkout · Cash on Delivery
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}
