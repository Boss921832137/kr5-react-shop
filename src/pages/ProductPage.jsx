import { Link, useParams } from "react-router-dom";
import useProducts from "../hooks/useProducts";
import LoadState from "../components/LoadState";
import { useShop } from "../context/ShopContext";
import { categoryNames, imageUrl, money } from "../utils/productUtils";

export default function ProductPage() {
  const { productId } = useParams();
  const state = useProducts(productId);
  const { addToCart, favorites, toggleFavorite } = useShop();
  if (state.loading || state.error) return <LoadState {...state} />;
  const product = state.data;
  if (!product)
    return (
      <section className="state-panel">
        <h1>Товар не найден</h1>
        <p>Возможно, он был удалён или ссылка указана неверно.</p>
        <Link className="button" to="/catalog">
          В каталог
        </Link>
      </section>
    );
  return (
    <>
      <Link className="back-link" to="/catalog">
        Каталог / {product.title}
      </Link>
      <article className="product-detail">
        <img
          src={imageUrl(product.image.replace("-400", "-800"))}
          alt={product.title}
          width="800"
          height="600"
        />
        <div>
          <span className="eyebrow">
            {categoryNames[product.category] || product.category}
          </span>
          <h1>{product.title}</h1>
          <p className="intro">{product.description}</p>
          <p>Рейтинг: {product.rating ?? "не указан"} / 5</p>
          <p className={product.isAvailable ? "availability" : "muted"}>
            {product.isAvailable ? "В наличии" : "Нет в наличии"}
          </p>
          <p className="detail-price">{money(product.price)}</p>
          <div className="detail-actions">
            <button
              disabled={!product.isAvailable}
              onClick={() => addToCart(product)}
            >
              В корзину
            </button>
            <button
              className="secondary"
              aria-pressed={favorites.includes(product.id)}
              onClick={() => toggleFavorite(product.id)}
            >
              {favorites.includes(product.id)
                ? "Убрать из избранного"
                : "В избранное"}
            </button>
          </div>
          {product.isAvailable && (
            <Link className="order-link" to={`/order?product=${product.id}`}>
              Оставить заявку на этот товар
            </Link>
          )}
        </div>
      </article>
    </>
  );
}
