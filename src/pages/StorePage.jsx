import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import { getProducts } from "../api/product.api.js";
import { useCart } from "../context/CartContext.jsx";
import "./StorePage.css";

export default function StorePage() {
  const navigate = useNavigate();
  const { addToCart, cartCount } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("default");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchProducts() {
      try {
        const data = await getProducts();

        if (active) {
          setProducts(Array.isArray(data) ? data : (data.products ?? []));
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load products.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProducts();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => setMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [message]);

  // Extract categories
  const categories = useMemo(() => {
    const values = products
      .map((product) =>
        typeof product.category === "object"
          ? product.category?.name
          : product.category,
      )
      .filter(Boolean);

    return ["All", ...new Set(values)];
  }, [products]);

  // Filter and sort
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((product) =>
        `${product.name ?? ""} ${product.description ?? ""}`
          .toLowerCase()
          .includes(query),
      );
    }

    if (category !== "All") {
      result = result.filter((product) => {
        const productCategory =
          typeof product.category === "object"
            ? product.category?.name
            : product.category;

        return productCategory === category;
      });
    }

    if (sort === "low-high") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "high-low") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sort === "name") {
      result.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    }

    return result;
  }, [products, search, category, sort]);

  // Add to cart
  const handleAddToCart = (product) => {
    if (product.stock != null && Number(product.stock) <= 0) {
      setMessage("This product is out of stock.");
      return;
    }

    addToCart(product);
    setMessage(`${product.name} added to your cart!`);
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("default");
  };

  if (loading) {
    return (
      <div className="shop-loading">
        <div className="shop-loader"></div>
        <p>Loading products...</p>
      </div>
    );
  }

  return (
    <main className="shop-store">

      {/* Shopping benefits */}
      <section className="shop-benefits">
        <div className="shop-benefit">
          <span>🚚</span>
          <div>
            <strong>Easy Shopping</strong>
            <small>Browse your favorite products</small>
          </div>
        </div>

        <div className="shop-benefit">
          <span>🔒</span>
          <div>
            <strong>Secure Shopping</strong>
            <small>Shop with confidence</small>
          </div>
        </div>

        <div className="shop-benefit">
          <span>♡</span>
          <div>
            <strong>Great Finds</strong>
            <small>Discover something wonderful</small>
          </div>
        </div>
      </section>

      {/* Catalog heading */}
      <section className="shop-catalog" id="shop-catalog">
        <div className="shop-catalog-heading">
          <div>
            <span className="shop-eyebrow">SHOPIVO COLLECTION</span>
            <h2>Shop all products</h2>
            <p>Find exactly what you're looking for.</p>
          </div>

          <Link to="/cart" className="shop-cart-link">
            <span>🛒</span>
            <span>My Cart</span>
            <strong>{cartCount ?? 0}</strong>
          </Link>
        </div>

        {/* Search */}
        <div className="shop-search-row">
          <div className="shop-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search for products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && <button onClick={() => setSearch("")}>✕</button>}
          </div>
        </div>

        {/* Notification */}
        {message && (
          <div className="shop-toast" role="status">
            <span>✓</span>
            {message}
          </div>
        )}

        {error && <div className="shop-error">{error}</div>}

        {/* Product catalog */}
        <div className="shop-catalog-layout">
          {/* Sidebar */}
          <aside className="shop-sidebar">
            <div className="shop-filter-heading">
              <h3>Categories</h3>
              <span>⌘</span>
            </div>

            <div className="shop-category-list">
              {categories.map((item) => {
                const count =
                  item === "All"
                    ? products.length
                    : products.filter((product) => {
                        const value =
                          typeof product.category === "object"
                            ? product.category?.name
                            : product.category;

                        return value === item;
                      }).length;

                return (
                  <button
                    key={item}
                    className={`shop-category ${
                      category === item ? "selected" : ""
                    }`}
                    onClick={() => setCategory(item)}
                  >
                    <span>{item === "All" ? "All Products" : item}</span>
                    <small>{count}</small>
                  </button>
                );
              })}
            </div>

            <div className="shop-sidebar-divider"></div>

            <div className="shop-filter-heading">
              <h3>Availability</h3>
            </div>

            <div className="shop-availability">
              <span>Available products</span>
              <strong>
                {
                  products.filter((p) => p.stock == null || Number(p.stock) > 0)
                    .length
                }
              </strong>
            </div>

            <button className="shop-reset-button" onClick={clearFilters}>
              Reset all filters
            </button>
          </aside>

          {/* Main products */}
          <div className="shop-product-area">
            <div className="shop-product-toolbar">
              <div>
                <strong>{filteredProducts.length} Products</strong>
                <span> in our collection</span>
              </div>

              <div className="shop-sort">
                <label htmlFor="shop-sort">Sort by</label>
                <select
                  id="shop-sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="default">Recommended</option>
                  <option value="low-high">Price: Low to High</option>
                  <option value="high-low">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {/* Active filters */}
            {(search || category !== "All") && (
              <div className="shop-active-filters">
                {search && (
                  <span>
                    Search: {search}
                    <button onClick={() => setSearch("")}>×</button>
                  </span>
                )}

                {category !== "All" && (
                  <span>
                    {category}
                    <button onClick={() => setCategory("All")}>×</button>
                  </span>
                )}

                <button className="shop-clear-link" onClick={clearFilters}>
                  Clear all
                </button>
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="shop-empty">
                <span>🔍</span>
                <h3>No products found</h3>
                <p>Try changing your search or filters.</p>
                <button onClick={clearFilters}>View all products</button>
              </div>
            ) : (
              <div className="shop-product-grid">
                {filteredProducts.map((product) => {
                  const outOfStock =
                    product.stock != null && Number(product.stock) <= 0;

                  return (
                    <article className="shop-product-item" key={product.id}>
                      <ProductCard p={product} />

                      <div className="shop-product-actions">
                        <button
                          className="shop-add-button"
                          onClick={() => handleAddToCart(product)}
                          disabled={outOfStock}
                        >
                          {outOfStock ? "Out of Stock" : "🛒 Add to Cart"}
                        </button>

                        <button
                          className="shop-view-button"
                          onClick={() => navigate(`/products/${product.id}`)}
                          aria-label={`View ${product.name}`}
                        >
                          <span>View Details</span>
                          <span>→</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
