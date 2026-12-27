import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getProductById } from "../api/product.api.js";
import { useCart } from "../context/CartContext.jsx";
import "./ProductPage.css";

export default function ProductPage() {
  const { id } = useParams();
  const nav = useNavigate();
  const { addToCart } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [adding, setAdding] = useState(false);

  const [productResult, setProductResult] = useState({
    id: null,
    product: null,
    loading: true,
    error: "",
  });

  useEffect(() => {
    let active = true;

    getProductById(id)
      .then((data) => {
        if (!active) return;

        setProductResult({
          id,
          product: data.product ?? data,
          loading: false,
          error: "",
        });
      })
      .catch((err) => {
        if (!active) return;

        setProductResult({
          id,
          product: null,
          loading: false,
          error:
            err.response?.data?.message || "Failed to load product details.",
        });
      });

    return () => {
      active = false;
    };
  }, [id]);

  const currentResult = productResult.id === id ? productResult : null;

  const p = currentResult?.product ?? null;
  const loading = !currentResult || currentResult.loading;
  const error = currentResult?.error ?? "";

  const stock = Number(p?.stock ?? 0);
  const price = Number(p?.price ?? 0);
  const outOfStock = stock <= 0;
  const productId = p?.id ?? p?._id;

  const handleAddToCart = async () => {
    if (!p || outOfStock || quantity > stock) return;

    setAdding(true);
    setMessage("");

    try {
      await addToCart(p, quantity);
      setMessage("Product added to your cart successfully!");
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          err.message ||
          "Unable to add product to cart.",
      );
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = () => {
    if (!productId || outOfStock || quantity > stock) return;

    nav(
      `/checkout?productId=${encodeURIComponent(productId)}&quantity=${quantity}`,
    );
  };

  if (loading) {
    return (
      <section className="product-page">
        <div className="product-loading">
          <div className="product-spinner" />
          <p>Loading product...</p>
        </div>
      </section>
    );
  }

  if (error || !p) {
    return (
      <section className="product-page">
        <div className="product-error-card">
          <h2>Product unavailable</h2>
          <p>{error || "Product not found."}</p>
          <Link to="/store" className="product-back-button">
            ← Back to Store
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="product-page">
      <div className="product-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/store">Store</Link>
        <span>/</span>
        <strong>{p.name}</strong>
      </div>

      <div className="product-detail">
        {/* Product Image */}
        <div className="product-gallery">
          <div className="product-image-wrap">
            {p.imageUrl || p.image ? (
              <img
                src={p.imageUrl || p.image}
                alt={p.name}
                className="product-main-image"
              />
            ) : (
              <div className="product-image-placeholder">
                <span>📦</span>
                <p>No image available</p>
              </div>
            )}

            <span className="product-image-label">SHOPIVO COLLECTION</span>
          </div>
        </div>

        {/* Product Information */}
        <div className="product-info">
          <span className="product-eyebrow">✦ SHOPIVO STORE</span>

          <h1>{p.name}</h1>

          {p.category && (
            <span className="product-category">
              {typeof p.category === "object" ? p.category.name : p.category}
            </span>
          )}

          <p className="product-description">
            {p.description ||
              "Discover something wonderful with this product. Made for your everyday needs."}
          </p>

          <div className="product-price-section">
            <span className="product-price">${price.toFixed(2)}</span>
            <span className="product-price-caption">
              Inclusive of applicable taxes
            </span>
          </div>

          <div className="product-stock-info">
            <span className={outOfStock ? "stock-dot out" : "stock-dot"} />

            <span className={outOfStock ? "stock-out" : "stock-in"}>
              {outOfStock
                ? "Currently unavailable"
                : stock <= 5
                  ? `Only ${stock} left in stock`
                  : "In Stock · Ready to ship"}
            </span>
          </div>

          <div className="product-divider" />

          {!outOfStock && (
            <>
              {/* Quantity */}
              <div className="product-purchase-row">
                <div>
                  <label className="quantity-label">Quantity</label>

                  <div className="quantity-buttons">
                    <button
                      type="button"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    >
                      −
                    </button>

                    <span>{quantity}</span>

                    <button
                      type="button"
                      disabled={quantity >= stock}
                      onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="product-subtotal">
                  <span>Subtotal</span>
                  <strong>${(price * quantity).toFixed(2)}</strong>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="product-actions">
                <button
                  type="button"
                  className="product-add-cart"
                  onClick={handleAddToCart}
                  disabled={adding}
                >
                  {adding ? "Adding..." : "🛒 Add to Cart"}
                </button>

                <button
                  type="button"
                  className="product-buy-now"
                  onClick={handleBuyNow}
                  disabled={!productId}
                >
                  Buy Now →
                </button>
              </div>
            </>
          )}

          {message && (
            <div className="product-message" role="status">
              {message}
            </div>
          )}

          {outOfStock && (
            <div className="product-out-message">
              This product is currently out of stock.
            </div>
          )}

          {/* Trust Information */}
          <div className="product-benefits">
            <div>
              <span>🚚</span>
              <div>
                <strong>Reliable Delivery</strong>
                <small>Convenient order delivery</small>
              </div>
            </div>

            <div>
              <span>🔒</span>
              <div>
                <strong>Secure Checkout</strong>
                <small>Your orders are protected</small>
              </div>
            </div>

            <div>
              <span>♡</span>
              <div>
                <strong>Shop with Confidence</strong>
                <small>We're here to help</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
