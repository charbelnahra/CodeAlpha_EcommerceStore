import { Link, useLocation, Navigate } from "react-router-dom";
import { CheckCircle2, Package, ArrowRight } from "lucide-react";
import "./orderConfirmation.css";

export default function OrderConfirmation() {
  const { state } = useLocation();

  if (!state?.order) {
    return <Navigate to="/account" replace />;
  }

  const { order, pricing, payment, paymentError } = state;

  return (
    <main className="confirmation-page">
      <div className="confirmation-card">
        <div className="confirmation-success-icon">
          <CheckCircle2 size={38} />
        </div>

        <span className="confirmation-eyebrow">SHTERI</span>

        <h1>Thank you for your order!</h1>

        <p className="confirmation-description">
          Your order has been placed successfully. We look forward to delivering
          your purchase.
        </p>

        <div className="confirmation-order-number">
          <span>Order number</span>
          <strong>#{order.id}</strong>
        </div>

        <div className="confirmation-details">
          <div>
            <span>Order status</span>
            <strong>{order.status}</strong>
          </div>

          <div>
            <span>Payment method</span>
            <strong>Cash on Delivery</strong>
          </div>

          <div>
            <span>Payment status</span>
            <strong>{payment?.status || "Pending"}</strong>
          </div>

          <div>
            <span>Total</span>
            <strong>
              ${Number(pricing?.totalAmount ?? order.totalAmount).toFixed(2)}
            </strong>
          </div>
        </div>

        {paymentError && (
          <p className="confirmation-payment-warning">
            Your order was created, but its payment record could not be created.
            Please contact support with your order number.
          </p>
        )}

        <div className="confirmation-cod-note">
          <Package size={19} />
          <p>
            Please prepare the payment in cash when your order is delivered.
          </p>
        </div>

        <div className="confirmation-actions">
          <Link to="/account" className="confirmation-primary">
            View my account <ArrowRight size={17} />
          </Link>

          <Link to="/products" className="confirmation-secondary">
            Continue shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
