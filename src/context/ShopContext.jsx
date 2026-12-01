import { createContext, useContext, useEffect, useState } from "react";
import { readStorage, saveStorage } from "../utils/storage";

const ShopContext = createContext(null);
export const useShop = () => useContext(ShopContext);
function readCart() {
  const saved = readStorage("zerno-kr5-cart", []);
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (item, index) =>
      item &&
      Number.isInteger(item.id) &&
      Number.isInteger(item.count) &&
      item.count > 0 &&
      item.count <= 99 &&
      saved.findIndex((other) => other?.id === item.id) === index,
  );
}
export function ShopProvider({ children }) {
  const [cart, setCart] = useState(readCart);
  const [favorites, setFavorites] = useState(() => {
    const saved = readStorage("zerno-kr5-favorites", []);
    return Array.isArray(saved)
      ? [...new Set(saved.filter(Number.isInteger))]
      : [];
  });
  const [notice, setNotice] = useState("");
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    const cartSaved = saveStorage("zerno-kr5-cart", cart);
    const favoritesSaved = saveStorage("zerno-kr5-favorites", favorites);
    setStorageError(!cartSaved || !favoritesSaved);
  }, [cart, favorites]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2500);
    return () => clearTimeout(timer);
  }, [notice]);
  function addToCart(product) {
    if (!product.isAvailable) return;
    setCart((current) =>
      current.some((item) => item.id === product.id)
        ? current.map((item) =>
            item.id === product.id
              ? { ...item, count: Math.min(99, item.count + 1) }
              : item,
          )
        : [...current, { id: product.id, count: 1 }],
    );
    setNotice(`${product.title} — в корзине`);
  }
  function changeCount(id, delta) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, count: Math.min(99, item.count + delta) }
            : item,
        )
        .filter((item) => item.count > 0),
    );
  }
  function removeFromCart(id) {
    setCart((current) => current.filter((item) => item.id !== id));
  }
  function toggleFavorite(id) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id],
    );
  }
  return (
    <ShopContext.Provider
      value={{
        cart,
        favorites,
        addToCart,
        changeCount,
        removeFromCart,
        clearCart: () => setCart([]),
        toggleFavorite,
      }}
    >
      {children}
      {storageError && (
        <p className="storage-warning" role="status">
          Хранилище отключено: данные сохраняются только до перезагрузки.
        </p>
      )}
      <div className={`toast ${notice ? "visible" : ""}`} role="status">
        {notice}
      </div>
    </ShopContext.Provider>
  );
}
