import { useState, useEffect } from "react";

export default function ProductCard({ product, onAddToCart, isHighlighted }) {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isHighlighted) {
      setIsAnimating(true);
      const timeout = setTimeout(() => setIsAnimating(false), 600);
      return () => clearTimeout(timeout);
    }
    return undefined;
  }, [isHighlighted]);

  return (
    <article className={`product-card ${isAnimating ? "product-card--pulse" : ""}`}>
      <div className="product-card__media">
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="product-card__price">${product.price.toFixed(2)}</span>
      </div>
      <div className="product-card__body">
        <h3>{product.name}</h3>
        <p>{product.description}</p>
      </div>
      <button
        className="product-card__cta"
        type="button"
        onClick={() => onAddToCart(product.id)}
      >
        Add to Cart
        <span className="product-card__spark" aria-hidden="true" />
      </button>
    </article>
  );
}
