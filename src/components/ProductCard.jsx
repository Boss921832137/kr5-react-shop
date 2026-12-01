import { Link } from "react-router-dom";
import { useShop } from "../context/ShopContext";
import { categoryNames, imageUrl, money } from "../utils/productUtils";

export default function ProductCard({ product }) {
  const { addToCart, favorites, toggleFavorite } = useShop();
  const selected = favorites.includes(product.id);
  return (
    <article className="product-card">
      <div className="card-image">
        <Link to={`/catalog/${product.id}`} tabIndex={-1} aria-hidden="true">
          <img
            src={imageUrl(product.image)}
            alt=""
            width="400"
            height="300"
            loading="lazy"
          />
        </Link>
        {product.badge && <span className="badge">{product.badge}</span>}
        <button
          className="favorite"
          aria-label={`${selected ? "Убрать из избранного" : "В избранное"}: ${product.title}`}
          aria-pressed={selected}
          onClick={() => toggleFavorite(product.id)}
        >
          {selected ? "♥" : "♡"}
        </button>
      </div>
      <div className="card-body">
        <span className="eyebrow">
          {categoryNames[product.category] || product.category}
        </span>
        <h2>
          <Link to={`/catalog/${product.id}`}>{product.title}</Link>
        </h2>
        <p className="description">{product.description}</p>
        <span className={product.isAvailable ? "availability" : "muted"}>
          {product.isAvailable ? "В наличии" : "Нет в наличии"}
        </span>
        <strong className="price">{money(product.price)}</strong>
        <div className="card-actions">
          <Link className="button secondary" to={`/catalog/${product.id}`}>
            Подробнее
          </Link>
          <button
            disabled={!product.isAvailable}
            onClick={() => addToCart(product)}
          >
            В корзину
          </button>
        </div>
      </div>
    </article>
  );
}
