import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import "./CartPage.css";

export default function CartPage() {
  const navigate = useNavigate();

  const {
    cartItems,
    cartCount,
    cartTotal,
    removeFromCart,
    updateQuantity,
    clearCart,
  } = useCart();

  const formatPrice = (price) => `$${Number(price ?? 0).toFixed(2)}`;

  if (cartItems.length === 0) {
    return (
      <section className="cart-page">
        <div className="cart-empty">
          <div className="cart-empty-icon">🛍️</div>

          <span className="cart-eyebrow">YOUR SHOPPING BAG</span>

          <h1>Your cart is empty</h1>

          <p>
            Looks like you haven't added anything to your cart yet. Discover
            something wonderful!
          </p>

          <Link to="/store" className="cart-shop-button">
            Explore Products <span>→</span>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-page">
      {/* Header */}
      <div className="cart-header">
        <div>
          <span className="cart-eyebrow">SHOPPING BAG</span>
          <h1>Your Shopping Cart</h1>
          <p>
            You have {cartCount} {cartCount === 1 ? "item" : "items"} in your
            cart.
          </p>
        </div>

        <Link to="/store" className="cart-continue-top">
          ← Continue Shopping
        </Link>
      </div>

      {/* Cart Layout */}
      <div className="cart-layout">
        {/* Cart Products */}
        <div className="cart-main">
          <div className="cart-section-heading">
            <h2>Cart Items</h2>
            <span>{cartItems.length} Products</span>
          </div>

          <div className="cart-items">
            {cartItems.map((item) => (
              <article className="cart-item" key={item.productId}>
                {/* Product Image */}
                <div className="cart-item-image">
                  {item.imageUrl || item.image ? (
                    <img src={item.imageUrl || item.image} alt={item.name} />
                  ) : (
                    <div className="cart-no-image">📦</div>
                  )}
                </div>

                {/* Product Information */}
                <div className="cart-item-info">
                  <h3>{item.name}</h3>

                  <p className="cart-item-price">{formatPrice(item.price)}</p>

                  <span className="cart-item-stock">✓ Available</span>

                  <button
                    className="cart-remove"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>

                {/* Quantity */}
                <div className="cart-item-quantity">
                  <label>Quantity</label>

                  <div className="quantity-control">
                    <button
                      type="button"
                      disabled={item.quantity <= 1}
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      disabled={
                        item.stock != null &&
                        item.quantity >= Number(item.stock)
                      }
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Subtotal */}
                <div className="cart-item-subtotal">
                  <span>Subtotal</span>
                  <strong>
                    {formatPrice(Number(item.price) * Number(item.quantity))}
                  </strong>
                </div>
              </article>
            ))}
          </div>

          <div className="cart-bottom-actions">
            <Link to="/store" className="cart-back-link">
              ← Continue Shopping
            </Link>

            <button className="cart-clear-button" onClick={clearCart}>
              Clear Cart
            </button>
          </div>
        </div>

        {/* Order Summary */}
        <aside className="cart-summary">
          <h2>Order Summary</h2>

          <div className="cart-summary-info">
            <div className="cart-summary-row">
              <span>Items ({cartCount})</span>
              <strong>{formatPrice(cartTotal)}</strong>
            </div>

            <div className="cart-summary-row">
              <span>Shipping</span>
              <span className="cart-free">Calculated at checkout</span>
            </div>
          </div>

          <div className="cart-summary-total">
            <span>Subtotal</span>
            <strong>{formatPrice(cartTotal)}</strong>
          </div>

          <p className="cart-summary-note">
            Taxes and shipping will be calculated during checkout.
          </p>

          <button
            className="cart-checkout-button"
            onClick={() => navigate("/checkout")}
          >
            Proceed to Checkout <span>→</span>
          </button>

          <div className="cart-security">
            <span>🔒</span>
            <p>Secure checkout experience</p>
          </div>

          <div className="cart-payment-note">
            <span>♡</span>
            Thank you for shopping with Shopivo.
          </div>
        </aside>
      </div>
    </section>
  );
}
