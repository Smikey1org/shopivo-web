import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getOrders } from "../api/order.api";
import "./OrderPage.css";

export default function OrderPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchOrders = async () => {
      try {
        const data = await getOrders();

        if (active) {
          setOrders(Array.isArray(data) ? data : (data.orders ?? []));
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load orders.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrders();

    return () => {
      active = false;
    };
  }, []);

  const getStatusClass = (status) => {
    return `order-status status-${String(status || "pending")
      .toLowerCase()
      .replace(/\s+/g, "-")}`;
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-AU", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="orders-page">
        <div className="orders-loading">
          <div className="orders-spinner"></div>
          <p>Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <section className="orders-page">
      {/* Page Header */}
      <div className="orders-hero">
        <div>
          <span className="orders-eyebrow">YOUR SHOPIVO ACCOUNT</span>

          <h1>My Orders</h1>

          <p>Track your purchases and keep an eye on your orders.</p>
        </div>

        <Link to="/store" className="continue-shopping-btn">
          Continue Shopping <span>↗</span>
        </Link>
      </div>

      {/* Summary */}
      <div className="orders-summary">
        <div className="summary-card">
          <div className="summary-icon purple-icon">📦</div>
          <div>
            <span>Total Orders</span>
            <h2>{orders.length}</h2>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon green-icon">✓</div>
          <div>
            <span>Completed Orders</span>
            <h2>
              {
                orders.filter((order) =>
                  ["delivered", "completed"].includes(
                    String(order.status).toLowerCase(),
                  ),
                ).length
              }
            </h2>
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-icon orange-icon">🕒</div>
          <div>
            <span>Pending Orders</span>
            <h2>
              {
                orders.filter((order) =>
                  ["pending", "processing"].includes(
                    String(order.status).toLowerCase(),
                  ),
                ).length
              }
            </h2>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="orders-section">
        <div className="orders-section-header">
          <div>
            <h2>Order History</h2>
            <p>Your recent purchases</p>
          </div>

          <span className="orders-count">{orders.length} Orders</span>
        </div>

        {error && <div className="orders-error">{error}</div>}

        {!error && orders.length === 0 && (
          <div className="empty-orders">
            <div className="empty-orders-icon">🛍️</div>
            <h2>No orders yet!</h2>
            <p>
              Looks like you haven't made any purchases. Start exploring our
              store and find something wonderful.
            </p>
            <Link to="/store" className="continue-shopping-btn">
              Explore Store →
            </Link>
          </div>
        )}

        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card-top">
                <div className="order-id-section">
                  <div className="order-icon">📦</div>

                  <div>
                    <span>ORDER NUMBER</span>
                    <h3>#{order.id}</h3>
                  </div>
                </div>

                <span className={getStatusClass(order.status)}>
                  {order.status || "Pending"}
                </span>
              </div>

              <div className="order-card-divider"></div>

              <div className="order-card-bottom">
                <div className="order-info">
                  <div>
                    <span className="order-info-label">ORDER DATE</span>
                    <strong>
                      {formatDate(order.createdAt || order.created_at)}
                    </strong>
                  </div>

                  <div>
                    <span className="order-info-label">TOTAL AMOUNT</span>
                    <strong className="order-price">
                      ${Number(order.total || 0).toFixed(2)}
                    </strong>
                  </div>
                </div>

                <Link
                  to={`/order/${order.id}`}
                  state={{ order }}
                  className="view-order-btn"
                >
                  View Details <span>→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
