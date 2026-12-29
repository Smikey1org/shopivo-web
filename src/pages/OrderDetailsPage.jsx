import { Link, useLocation, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getOrderById } from "../api/order.api";
import "./OrderDetailsPage.css";

export default function OrderDetailsPage() {
  const { id } = useParams();
  const location = useLocation();

  const routeOrder = location.state?.order ?? null;

  const [fetchedOrder, setFetchedOrder] = useState(null);
  const [loading, setLoading] = useState(!routeOrder);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    if (routeOrder) {
      return () => {
        active = false;
      };
    }

    async function fetchOrder() {
      try {
        const data = await getOrderById(id);

        if (active) {
          setFetchedOrder(data.order ?? data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Failed to load order details.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchOrder();

    return () => {
      active = false;
    };
  }, [id, routeOrder]);

  const order = routeOrder ?? fetchedOrder;

  const formatPrice = (value) => `$${Number(value ?? 0).toFixed(2)}`;

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-AU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const normalizeStatus = (value) =>
    String(value ?? "pending")
      .toLowerCase()
      .replaceAll("_", " ")
      .replaceAll("-", " ");

  if (loading) {
    return (
      <section className="order-details-page">
        <div className="order-loading">
          <div className="order-spinner"></div>
          <p>Loading your order details...</p>
        </div>
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="order-details-page">
        <div className="order-error-box">
          <div className="error-icon">!</div>
          <h2>Unable to find order</h2>
          <p>{error || "Order not found."}</p>
          <Link to="/myorders" className="order-primary-btn">
            ← Back to Orders
          </Link>
        </div>
      </section>
    );
  }

  const items = order.items ?? order.orderItems ?? [];

  const subtotal = Number(
    order.subtotal ??
      items.reduce((sum, item) => {
        const product = item.product ?? item;
        const price = Number(
          item.unit_price ?? item.unitPrice ?? product.price ?? 0,
        );
        const quantity = Number(item.quantity ?? 1);

        return sum + price * quantity;
      }, 0),
  );

  const shipping = Number(order.shippingCost ?? order.shipping_cost ?? 0);

  const tax = Number(order.tax ?? 0);

  const total = Number(order.total ?? order.totalPrice ?? order.amount ?? 0);

  const status = normalizeStatus(order.status);

  const paymentStatus = normalizeStatus(
    order.paymentStatus ?? order.payment_status ?? "unknown",
  );

  return (
    <section className="order-details-page">
      {/* Back Navigation */}
      <Link to="/myorders" className="order-back-link">
        <span>←</span> Back to My Orders
      </Link>

      {/* Order Header */}
      <div className="order-details-hero">
        <div>
          <span className="order-details-eyebrow">YOUR SHOPIVO PURCHASE</span>

          <h1>Order Details</h1>

          <p>Here is everything you need to know about your purchase.</p>
        </div>

        <span
          className={`order-details-status status-${status.replace(/\s+/g, "-")}`}
        >
          <span className="status-dot"></span>
          {status}
        </span>
      </div>

      {/* Order Information */}
      <div className="order-meta-card">
        <div className="order-meta-item">
          <div className="meta-icon">📦</div>
          <div>
            <span>ORDER NUMBER</span>
            <strong>#{order.id ?? order._id ?? id}</strong>
          </div>
        </div>

        <div className="order-meta-item">
          <div className="meta-icon">📅</div>
          <div>
            <span>ORDER DATE</span>
            <strong>{formatDate(order.createdAt ?? order.created_at)}</strong>
          </div>
        </div>

        <div className="order-meta-item">
          <div className="meta-icon">💳</div>
          <div>
            <span>PAYMENT METHOD</span>
            <strong>
              {order.payment_method ?? order.paymentMethod ?? "Not specified"}
            </strong>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="order-details-grid">
        <div className="order-details-main">
          {/* Products */}
          <article className="order-detail-card">
            <div className="detail-card-heading">
              <div>
                <h2>Items Ordered</h2>
                <p>
                  {items.length} product{items.length !== 1 ? "s" : ""} in this
                  order
                </p>
              </div>

              <span className="detail-heading-icon">🛍️</span>
            </div>

            {items.length === 0 ? (
              <p className="order-muted">No item details available.</p>
            ) : (
              <div className="ordered-products">
                {items.map((item, index) => {
                  const product = item.product ?? item;

                  const quantity = Number(item.quantity ?? 1);

                  const price = Number(
                    item.unit_price ?? item.unitPrice ?? product.price ?? 0,
                  );

                  const image =
                    product.imageUrl ?? product.image ?? product.productImage;

                  return (
                    <div
                      className="ordered-product"
                      key={item.id ?? item._id ?? index}
                    >
                      {image ? (
                        <img
                          className="ordered-product-image"
                          src={image}
                          alt={
                            product.product_name ?? product.name ?? "Product"
                          }
                        />
                      ) : (
                        <div className="ordered-product-placeholder">📦</div>
                      )}

                      <div className="ordered-product-info">
                        <h3>
                          {product.product_name ?? product.name ?? "Product"}
                        </h3>

                        <p>Quantity: {quantity}</p>

                        <span>{formatPrice(price)} each</span>
                      </div>

                      <strong className="ordered-product-total">
                        {formatPrice(price * quantity)}
                      </strong>
                    </div>
                  );
                })}
              </div>
            )}
          </article>

          {/* Shipping Address */}
          <article className="order-detail-card">
            <div className="detail-card-heading">
              <div>
                <h2>Shipping Address</h2>
                <p>Delivery information for this order</p>
              </div>

              <span className="detail-heading-icon">📍</span>
            </div>

            {order.shippingAddress ? (
              <div className="shipping-address">
                {typeof order.shippingAddress === "string" ? (
                  <p>{order.shippingAddress}</p>
                ) : (
                  <>
                    {order.shippingAddress.fullName && (
                      <strong>{order.shippingAddress.fullName}</strong>
                    )}

                    {order.shippingAddress.address && (
                      <p>{order.shippingAddress.address}</p>
                    )}

                    {order.shippingAddress.street && (
                      <p>{order.shippingAddress.street}</p>
                    )}

                    <p>
                      {[
                        order.shippingAddress.city,
                        order.shippingAddress.state,
                        order.shippingAddress.postalCode,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>

                    {order.shippingAddress.country && (
                      <p>{order.shippingAddress.country}</p>
                    )}
                  </>
                )}
              </div>
            ) : (
              <p className="order-muted">Shipping address unavailable.</p>
            )}
          </article>

          {/* Payment Information */}
          <article className="order-detail-card payment-card">
            <div className="detail-card-heading">
              <div>
                <h2>Payment Information</h2>
                <p>Payment details for your purchase</p>
              </div>

              <span className="detail-heading-icon">💳</span>
            </div>

            <div className="payment-detail-row">
              <span>Payment Method</span>
              <strong>
                {order.payment_method ?? order.paymentMethod ?? "Not specified"}
              </strong>
            </div>

            <div className="payment-detail-row">
              <span>Payment Status</span>

              <span
                className={`payment-status status-${paymentStatus.replace(/\s+/g, "-")}`}
              >
                {paymentStatus}
              </span>
            </div>
          </article>
        </div>

        {/* Order Summary */}
        <aside className="order-detail-card order-total-card">
          <div className="detail-card-heading">
            <div>
              <h2>Order Summary</h2>
              <p>Payment breakdown</p>
            </div>
          </div>

          <div className="order-total-items">
            <div className="total-row">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <div className="total-row">
              <span>Shipping</span>
              <strong>{formatPrice(shipping)}</strong>
            </div>

            <div className="total-row">
              <span>Tax</span>
              <strong>{formatPrice(tax)}</strong>
            </div>
          </div>

          <div className="grand-total">
            <span>Total Amount</span>
            <strong>{formatPrice(total)}</strong>
          </div>

          <div className="order-summary-note">
            <span>✓</span>
            Thank you for shopping with Shopivo!
          </div>

          <Link to="/store" className="order-continue-btn">
            Continue Shopping <span>→</span>
          </Link>
        </aside>
      </div>
    </section>
  );
}
