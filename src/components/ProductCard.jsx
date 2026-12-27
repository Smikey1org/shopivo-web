export default function ProductCard({ p }) {
  const image = p.imageUrl || p.image;

  return (
    <article className="card">
      <div className="product-image-container">
        {image ? (
          <img src={image} alt={p.name} className="product-image" />
        ) : (
          <div className="product-image-placeholder">No image available</div>
        )}
      </div>

      <div className="product-card-content">
        <h3>{p.name}</h3>

        <p className="product-description">
          {p.description || "Discover this wonderful product."}
        </p>

        <div className="product-card-bottom">
          <strong className="product-price">
            ${Number(p.price ?? 0).toFixed(2)}
          </strong>

          <span
            className={`product-stock ${
              Number(p.stock) > 0 ? "in-stock" : "out-stock"
            }`}
          >
            {Number(p.stock) > 0 ? "In Stock" : "Out of Stock"}
          </span>
        </div>
      </div>
    </article>
  );
}
