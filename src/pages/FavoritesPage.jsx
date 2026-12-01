import { Link } from "react-router-dom";
import useProducts from "../hooks/useProducts";
import LoadState from "../components/LoadState";
import ProductList from "../components/ProductList";
import { useShop } from "../context/ShopContext";

export default function FavoritesPage() {
  const state = useProducts();
  const { favorites } = useShop();
  const products = (state.data || []).filter((p) => favorites.includes(p.id));
  return (
    <>
      <span className="eyebrow">Сохранено для вас</span>
      <h1>Избранное</h1>
      <LoadState {...state} />
      {!state.loading &&
        !state.error &&
        (products.length ? (
          <ProductList products={products} />
        ) : (
          <div className="state-panel">
            <h2>Здесь пока пусто</h2>
            <p>Нажмите сердечко на понравившемся товаре.</p>
            <Link className="button" to="/catalog">
              Выбрать товары
            </Link>
          </div>
        ))}
    </>
  );
}
