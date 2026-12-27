import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { getProductById } from "../api/product.api.js";
import { createOrder } from "../api/order.api.js";
import { useCart } from "../context/CartContext.jsx";
import "./CheckoutPage.css";

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get("productId");
  const initialQty = Math.max(1, Number(searchParams.get("quantity") || 1));

  const navigate = useNavigate();

  const { cartItems, clearCart } = useCart();

  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(initialQty);

  const [loading, setLoading] = useState(Boolean(productId));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [shipping, setShipping] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
  });

  // Buy Now: fetch the selected product.
  useEffect(() => {
    if (!productId) return;

    let active = true;

    async function fetchProduct() {
      try {
        const data = await getProductById(productId);

        if (active) {
          const item = data.product ?? data;
          setProduct(item);

          const stock = Number(item.stock ?? 0);
          setQty(Math.min(initialQty, Math.max(1, stock)));
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load product.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProduct();

    return () => {
      active = false;
    };
  }, [productId, initialQty]);

  // Support both Buy Now and Cart Checkout.
  const isBuyNow = Boolean(productId);

  const checkoutItems = useMemo(() => {
    if (isBuyNow && product) {
      return [
        {
          product,
          quantity: Number(qty),
        },
      ];
    }

    return cartItems.map((item) => ({
      product: item,
      quantity: Number(item.quantity),
    }));
  }, [isBuyNow, product, qty, cartItems]);

  const subtotal = checkoutItems.reduce(
    (sum, item) => sum + Number(item.product.price ?? 0) * item.quantity,
    0,
  );

  const formatPrice = (value) => `$${Number(value ?? 0).toFixed(2)}`;

  const handleShippingChange = (e) => {
    const { name, value } = e.target;

    setShipping((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");

    if (checkoutItems.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    // Validate shipping details.
    const requiredFields = [
      "fullName",
      "phone",
      "address",
      "city",
      "state",
      "postalCode",
      "country",
    ];

    const missingField = requiredFields.some(
      (field) => !shipping[field].trim(),
    );

    if (missingField) {
      setError("Please complete all shipping details.");
      return;
    }

    // Validate products and stock.
    for (const item of checkoutItems) {
      console.log(item);
      
      const productId = item.product.productId

      if (!productId) {
        setError("A product is missing its ID.");
        return;
      }

      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        setError("Please enter a valid quantity.");
        return;
      }

      if (
        item.product.stock != null &&
        item.quantity > Number(item.product.stock)
      ) {
        setError(`${item.product.name} has insufficient stock.`);
        return;
      }
    }

    setSubmitting(true);

    try {
      const orderPayload = {
        items: checkoutItems.map((item) => ({
          product_id: item.product.productId,
          quantity: item.quantity,
        })),
        payment_method: "COD",
        shipping_address: {
          fullName: shipping.fullName,
          phone: shipping.phone,
          address: shipping.address,
          city: shipping.city,
          state: shipping.state,
          postalCode: shipping.postalCode,
          country: shipping.country,
        },
      };

      const response = await createOrder(orderPayload);

      const order = response.order ?? response;

      const orderId = order.id ?? order.order_id ?? order._id;

      if (!orderId) {
        throw new Error("Order response does not contain an order ID.");
      }

      // Only clear the cart after successful cart checkout.
      if (!isBuyNow) {
        await clearCart();
      }

      navigate(`/orders/${orderId}`, {
        state: { order },
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to place your order.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="checkout-page">
        <div className="checkout-loading">
          <div className="checkout-spinner" />
          <p>Loading checkout...</p>
        </div>
      </section>
    );
  }

  if (error && isBuyNow && !product) {
    return (
      <section className="checkout-page">
        <p className="checkout-error">{error}</p>
        <Link to="/store" className="checkout-back">
          ← Back to Store
        </Link>
      </section>
    );
  }

  if (!isBuyNow && cartItems.length === 0) {
    return (
      <section className="checkout-page">
        <div className="checkout-empty">
          <span>🛒</span>
          <h2>Your cart is empty</h2>
          <p>Add some products before checking out.</p>
          <Link to="/store" className="checkout-primary-link">
            Explore Store →
          </Link>
        </div>
      </section>
    );
  }

  if (isBuyNow && !product) return null;

  return (
    <section className="checkout-page">
      <Link to={isBuyNow ? "/store" : "/cart"} className="checkout-back">
        ← {isBuyNow ? "Continue Shopping" : "Back to Cart"}
      </Link>

      <div className="checkout-heading">
        <span className="checkout-eyebrow">SHOPIVO / SECURE CHECKOUT</span>
        <h1>Complete your order</h1>
        <p>Just a few details and your order will be on its way.</p>
      </div>

      <div className="checkout-steps">
        <div className="checkout-step active">
          <span>1</span>
          <strong>Shipping</strong>
        </div>
        <div className="checkout-step-line" />
        <div className="checkout-step active">
          <span>2</span>
          <strong>Payment</strong>
        </div>
        <div className="checkout-step-line" />
        <div className="checkout-step">
          <span>3</span>
          <strong>Confirmation</strong>
        </div>
      </div>

      <form className="checkout-layout" onSubmit={handlePlaceOrder}>
        <div className="checkout-main">
          {/* Shipping information */}
          <article className="checkout-card">
            <div className="checkout-card-heading">
              <div>
                <span className="checkout-card-icon">📍</span>
                <h2>Shipping Information</h2>
              </div>
              <p>Where should we deliver your order?</p>
            </div>

            <div className="checkout-form-grid">
              <div className="checkout-field full-width">
                <label htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  name="fullName"
                  value={shipping.fullName}
                  onChange={handleShippingChange}
                  placeholder="Enter your full name"
                  required
                  disabled={submitting}
                />
              </div>

              <div className="checkout-field full-width">
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={shipping.phone}
                  onChange={handleShippingChange}
                  placeholder="Enter your phone number"
                  required
                  disabled={submitting}
                />
              </div>

              <div className="checkout-field full-width">
                <label htmlFor="address">Street Address</label>
                <input
                  id="address"
                  name="address"
                  value={shipping.address}
                  onChange={handleShippingChange}
                  placeholder="House number and street name"
                  required
                  disabled={submitting}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  name="city"
                  value={shipping.city}
                  onChange={handleShippingChange}
                  placeholder="City"
                  required
                  disabled={submitting}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="state">State</label>
                <input
                  id="state"
                  name="state"
                  value={shipping.state}
                  onChange={handleShippingChange}
                  placeholder="State"
                  required
                  disabled={submitting}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="postalCode">Postal Code</label>
                <input
                  id="postalCode"
                  name="postalCode"
                  value={shipping.postalCode}
                  onChange={handleShippingChange}
                  placeholder="Postal code"
                  required
                  disabled={submitting}
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="country">Country</label>
                <input
                  id="country"
                  name="country"
                  value={shipping.country}
                  onChange={handleShippingChange}
                  placeholder="Country"
                  required
                  disabled={submitting}
                />
              </div>
            </div>
          </article>

          {/* Payment */}
          <article className="checkout-card">
            <div className="checkout-card-heading">
              <div>
                <span className="checkout-card-icon">💳</span>
                <h2>Payment Method</h2>
              </div>
              <p>Choose how you would like to pay.</p>
            </div>

            <label className="checkout-payment-option">
              <div className="checkout-payment-icon">💵</div>
              <div>
                <strong>Cash on Delivery</strong>
                <p>Pay when your order arrives.</p>
              </div>
              <input type="radio" name="payment" value="COD" defaultChecked />
            </label>
          </article>

          {error && (
            <div className="checkout-error" role="alert">
              {error}
            </div>
          )}
        </div>

        {/* Order summary */}
        <aside className="checkout-card checkout-summary">
          <h2>Order Summary</h2>

          <p className="checkout-summary-caption">
            {checkoutItems.length} product
            {checkoutItems.length !== 1 ? "s" : ""} in your order
          </p>

          <div className="checkout-summary-products">
            {checkoutItems.map((item, index) => {
              const p = item.product;
              const image = p.imageUrl || p.image;

              return (
                <div
                  className="checkout-summary-product"
                  key={p.id ?? p._id ?? index}
                >
                  {image ? (
                    <img src={image} alt={p.name} />
                  ) : (
                    <div className="checkout-summary-placeholder">📦</div>
                  )}

                  <div className="checkout-summary-product-info">
                    <strong>{p.name}</strong>
                    <span>Qty: {item.quantity}</span>
                  </div>

                  <strong>
                    {formatPrice(Number(p.price) * item.quantity)}
                  </strong>
                </div>
              );
            })}
          </div>

          <div className="checkout-summary-divider" />

          <div className="checkout-summary-row">
            <span>Subtotal</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <div className="checkout-summary-row">
            <span>Shipping</span>
            <span>Calculated by store</span>
          </div>

          <div className="checkout-summary-total">
            <span>Total</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <button
            type="submit"
            className="place-order-button"
            disabled={submitting || checkoutItems.length === 0}
          >
            {submitting ? "Placing Your Order..." : "Place Order →"}
          </button>

          <div className="checkout-secure-note">
            <span>🔒</span>
            Secure checkout. Your information is protected.
          </div>

          <Link to="/store" className="checkout-continue">
            Continue Shopping
          </Link>
        </aside>
      </form>
    </section>
  );
}
