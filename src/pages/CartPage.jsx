import { useState } from "react";
import { Link } from "react-router-dom";
import useProducts from "../hooks/useProducts";
import LoadState from "../components/LoadState";
import { useShop } from "../context/ShopContext";
import { cartTotals, imageUrl, money } from "../utils/productUtils";

export default function CartPage() {
  const state = useProducts();
  const { cart, changeCount, removeFromCart, clearCart } = useShop();
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState("");
  const [message, setMessage] = useState("");
  const items = cart.map((item) => ({
    ...item,
    product: state.data?.find((p) => p.id === item.id),
  }));
  const availableItems = items.filter((item) => item.product?.isAvailable);
  const { sum, discount, total } = cartTotals(availableItems, promo);
  function applyPromo(e) {
    e.preventDefault();
    const valid = code.trim().toUpperCase() === "ZERNO10";
    setPromo(valid ? "ZERNO10" : "");
    setMessage(valid ? "Скидка 10% применена." : "Промокод не найден.");
  }
  return (
    <>
      <span className="eyebrow">Ваш выбор</span>
      <h1>Корзина</h1>
      <LoadState {...state} />
      {!state.loading &&
        !state.error &&
        (cart.length === 0 ? (
          <div className="state-panel">
            <h2>Корзина пуста</h2>
            <p>Самое время выбрать кофе.</p>
            <Link className="button" to="/catalog">
              В каталог
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {items.map(({ id, count, product }) => (
                <article className="cart-item" key={id}>
                  {product && (
                    <img
                      src={imageUrl(product.image)}
                      alt={product.title}
                      width="120"
                      height="90"
                    />
                  )}
                  <div className="cart-item-info">
                    <h2>
                      {product ? (
                        <Link to={`/catalog/${id}`}>{product.title}</Link>
                      ) : (
                        "Товар удалён из каталога"
                      )}
                    </h2>
                    {product?.isAvailable ? (
                      <>
                        <p>{money(product.price)} за шт.</p>
                        <div className="quantity">
                          <button
                            className="secondary"
                            aria-label={`Уменьшить: ${product.title}`}
                            onClick={() => changeCount(id, -1)}
                          >
                            −
                          </button>
                          <span>{count}</span>
                          <button
                            className="secondary"
                            disabled={count >= 99}
                            aria-label={`Увеличить: ${product.title}`}
                            onClick={() => changeCount(id, 1)}
                          >
                            +
                          </button>
                        </div>
                      </>
                    ) : (
                      <p className="field-error">
                        Недоступен для заказа. Удалите его из корзины.
                      </p>
                    )}
                  </div>
                  <div className="cart-item-end">
                    {product?.isAvailable && (
                      <strong>{money(product.price * count)}</strong>
                    )}
                    <button
                      className="text-button"
                      onClick={() => removeFromCart(id)}
                    >
                      Удалить
                    </button>
                  </div>
                </article>
              ))}
              <button className="secondary" onClick={clearCart}>
                Очистить корзину
              </button>
            </div>
            <aside className="cart-summary">
              <h2>Ваш заказ</h2>
              <p className="summary-row">
                <span>Товары</span>
                <span>{money(sum)}</span>
              </p>
              <p className="summary-row">
                <span>Скидка</span>
                <span>{money(discount)}</span>
              </p>
              <p className="summary-total">
                <span>Итого</span>
                <strong>{money(total)}</strong>
              </p>
              <form className="promo-form" onSubmit={applyPromo}>
                <label htmlFor="promo">Промокод</label>
                <div>
                  <input
                    id="promo"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Введите код"
                  />
                  <button className="secondary">Применить</button>
                </div>
                <p role="status">{message}</p>
              </form>
              {availableItems.length === items.length ? (
                <Link
                  className="button checkout"
                  to={`/order?cart=1${promo ? "&promo=ZERNO10" : ""}`}
                >
                  Оформить заявку
                </Link>
              ) : (
                <p>Перед оформлением удалите недоступные товары.</p>
              )}
              <p className="muted">
                Учебный магазин. Онлайн-оплата не требуется.
              </p>
            </aside>
          </div>
        ))}
    </>
  );
}
